const { User } = require("../models")
const bcrypt = require("bcryptjs")
const { generalAccessToken, generalRefreshToken } = require("./JwtService")
const EmailService = require('./EmailService')
const crypto = require('crypto')
const { Op } = require('sequelize')

// Bộ nhớ tạm lưu thông tin đăng ký chờ xác thực OTP
const pendingSignups = new Map()

// Tự động xóa các signup hết hạn mỗi 5 phút
setInterval(() => {
    const now = Date.now()
    for (const [key, value] of pendingSignups) {
        if (now > value.otpExpiry) {
            pendingSignups.delete(key)
        }
    }
}, 5 * 60 * 1000)

const createUser = async (newUser) => {
    const { name, email, password, confirmPassword, phone, username } = newUser
    try {
        if (!username || !email || !password || !confirmPassword) {
            return { status: 'ERR', message: 'Vui lòng điền đầy đủ thông tin' }
        }
        if (password !== confirmPassword) {
            return { status: 'ERR', message: 'Mật khẩu xác nhận không khớp' }
        }

        const checkEmail = await User.findOne({ where: { email } })
        if (checkEmail) {
            return { status: 'ERR', message: 'Email đã được sử dụng' }
        }

        const checkUsername = await User.findOne({ where: { username } })
        if (checkUsername) {
            return { status: 'ERR', message: 'Tên đăng nhập đã tồn tại' }
        }

        // Tạo OTP 6 số
        const otp = Math.floor(100000 + Math.random() * 900000).toString()
        const otpExpiry = Date.now() + 10 * 60 * 1000 // 10 phút

        // Lưu tạm thông tin đăng ký
        pendingSignups.set(email, {
            name: name || username,
            username,
            email,
            password,
            phone,
            otp,
            otpExpiry
        })

        // Gửi email OTP
        await EmailService.sendEmailSignupOTP(email, username, otp)

        return { status: 'OK', message: 'Mã OTP đã được gửi đến email của bạn', email }
    } catch (e) {
        throw e
    }
}

const verifySignupOtp = async ({ email, otp }) => {
    try {
        if (!email || !otp) {
            return { status: 'ERR', message: 'Vui lòng cung cấp email và mã OTP' }
        }

        const pendingData = pendingSignups.get(email)
        if (!pendingData) {
            return { status: 'ERR', message: 'OTP sai hoặc hết hạn' }
        }

        if (pendingData.otp !== otp) {
            return { status: 'ERR', message: 'OTP sai hoặc hết hạn' }
        }

        if (Date.now() > pendingData.otpExpiry) {
            pendingSignups.delete(email)
            return { status: 'ERR', message: 'OTP sai hoặc hết hạn' }
        }

        // Kiểm tra lại trước khi tạo (tránh race condition)
        const checkEmail = await User.findOne({ where: { email } })
        if (checkEmail) {
            pendingSignups.delete(email)
            return { status: 'ERR', message: 'Email đã được sử dụng' }
        }

        const checkUsername = await User.findOne({ where: { username: pendingData.username } })
        if (checkUsername) {
            pendingSignups.delete(email)
            return { status: 'ERR', message: 'Tên đăng nhập đã tồn tại' }
        }

        // Tạo user thực sự
        const hash = bcrypt.hashSync(pendingData.password, 10)
        const createdUser = await User.create({
            name: pendingData.name,
            username: pendingData.username,
            email: pendingData.email,
            password: hash,
            phone: pendingData.phone
        })

        // Xóa dữ liệu tạm
        pendingSignups.delete(email)

        if (createdUser) {
            return { status: 'OK', message: 'Xác thực thành công! Tài khoản đã được tạo' }
        }
    } catch (e) {
        throw e
    }
}

const loginUser = async (userLogin) => {
    const { username, password } = userLogin
    try {
        if (!username || !password) {
            return { status: 'ERR', message: 'Vui lòng nhập tên đăng nhập và mật khẩu' }
        }

        // Cho phép đăng nhập bằng username hoặc email
        const checkUser = await User.findOne({
            where: {
                [Op.or]: [
                    { username: username },
                    { email: username }
                ]
            }
        })

        if (checkUser === null) {
            return { status: 'ERR', message: 'Tên đăng nhập hoặc email không tồn tại' }
        }

        const comparePassword = bcrypt.compareSync(password, checkUser.dataValues.password)
        if (!comparePassword) {
            return { status: 'ERR', message: 'Mật khẩu không đúng' }
        }

        const access_token = await generalAccessToken({
            id: checkUser._id,
            isAdmin: checkUser.isAdmin
        })
        const refresh_token = await generalRefreshToken({
            id: checkUser._id,
            isAdmin: checkUser.isAdmin
        })

        return { status: 'OK', message: 'SUCCESS', access_token, refresh_token }
    } catch (e) {
        throw e
    }
}

const forgotPassword = async ({ email }) => {
    try {
        if (!email) {
            return { status: 'ERR', message: 'Vui lòng nhập email' }
        }

        const user = await User.findOne({ where: { email } })
        if (!user) {
            return { status: 'ERR', message: 'Email không tồn tại trong hệ thống' }
        }

        // Tạo OTP 6 số
        const otp = Math.floor(100000 + Math.random() * 900000).toString()
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000) // 10 phút

        await User.update(
            { otpCode: otp, otpExpiry },
            { where: { email } }
        )

        // Gửi email OTP
        await EmailService.sendEmailOTP(email, user.name || user.username, otp);

        return { status: 'OK', message: 'Mã OTP đã được gửi đến email của bạn' }
    } catch (e) {
        throw e
    }
}

const verifyOtp = async ({ email, otp }) => {
    try {
        if (!email || !otp) {
            return { status: 'ERR', message: 'Vui lòng cung cấp email và mã OTP' }
        }

        const user = await User.findOne({ where: { email } })
        if (!user) {
            return { status: 'ERR', message: 'Email không tồn tại' }
        }

        if (!user.otpCode || user.otpCode !== otp) {
            return { status: 'ERR', message: 'Mã OTP không đúng' }
        }

        if (new Date() > new Date(user.otpExpiry)) {
            return { status: 'ERR', message: 'Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới' }
        }

        // Tạo reset token tạm thời
        const resetToken = crypto.randomBytes(32).toString('hex')
        const resetTokenExpiry = new Date(Date.now() + 15 * 60 * 1000) // 15 phút

        await User.update(
            { otpCode: resetToken, otpExpiry: resetTokenExpiry },
            { where: { email } }
        )

        return { status: 'OK', message: 'Xác thực OTP thành công', resetToken }
    } catch (e) {
        throw e
    }
}

const resetPassword = async ({ email, resetToken, newPassword }) => {
    try {
        if (!email || !resetToken || !newPassword) {
            return { status: 'ERR', message: 'Thiếu thông tin cần thiết' }
        }

        const user = await User.findOne({ where: { email } })
        if (!user) {
            return { status: 'ERR', message: 'Email không tồn tại' }
        }

        if (!user.otpCode || user.otpCode !== resetToken) {
            return { status: 'ERR', message: 'Token không hợp lệ. Vui lòng thực hiện lại từ đầu' }
        }

        if (new Date() > new Date(user.otpExpiry)) {
            return { status: 'ERR', message: 'Token đã hết hạn. Vui lòng thực hiện lại từ đầu' }
        }

        const hash = bcrypt.hashSync(newPassword, 10)
        await User.update(
            { password: hash, otpCode: null, otpExpiry: null },
            { where: { email } }
        )

        return { status: 'OK', message: 'Đặt lại mật khẩu thành công' }
    } catch (e) {
        throw e
    }
}

const updateUser = async (id, data) => {
    try {
        const checkUser = await User.findByPk(id)
        if (checkUser === null) {
            return { status: 'ERR', message: 'Người dùng không tồn tại' }
        }

        await User.update(data, { where: { _id: id } })
        const updatedUser = await User.findByPk(id, {
            attributes: { exclude: ['password'] }
        })
        return { status: 'OK', message: 'SUCCESS', data: updatedUser }
    } catch (e) {
        throw e
    }
}

const deleteUser = async (id) => {
    try {
        const checkUser = await User.findByPk(id)
        if (checkUser === null) {
            return { status: 'ERR', message: 'Người dùng không tồn tại' }
        }

        await User.destroy({ where: { _id: id } })
        return { status: 'OK', message: 'Xóa người dùng thành công' }
    } catch (e) {
        throw e
    }
}

const deleteManyUser = async (ids) => {
    try {
        await User.destroy({ where: { _id: ids } })
        return { status: 'OK', message: 'Xóa người dùng thành công' }
    } catch (e) {
        throw e
    }
}

const getAllUser = async () => {
    try {
        const allUser = await User.findAll({
            attributes: { exclude: ['password'] },
            order: [['createdAt', 'DESC'], ['updatedAt', 'DESC']]
        })
        return { status: 'OK', message: 'SUCCESS', data: allUser }
    } catch (e) {
        throw e
    }
}

const getDetailsUser = async (id) => {
    try {
        const user = await User.findByPk(id, {
            attributes: { exclude: ['password'] }
        })
        if (user === null) {
            return { status: 'ERR', message: 'Người dùng không tồn tại' }
        }
        return { status: 'OK', message: 'SUCCESS', data: user }
    } catch (e) {
        throw e
    }
}

module.exports = {
    createUser,
    verifySignupOtp,
    loginUser,
    forgotPassword,
    verifyOtp,
    resetPassword,
    updateUser,
    deleteUser,
    getAllUser,
    getDetailsUser,
    deleteManyUser
}