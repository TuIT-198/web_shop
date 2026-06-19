const ProductService = require('../services/ProductService')

const createProduct = async (req, res) => {
    try {
        const { name, image, type, countInStock, price, rating, description, discount } = req.body
        if (
            name === undefined || name === null || String(name).trim() === '' ||
            image === undefined || image === null || String(image).trim() === '' ||
            type === undefined || type === null || String(type).trim() === '' ||
            price === undefined || price === null || String(price).trim() === '' ||
            countInStock === undefined || countInStock === null || String(countInStock).trim() === ''
        ) {
            return res.status(200).json({
                status: 'ERR',
                message: 'Vui lòng điền đầy đủ các thông tin bắt buộc (Tên, Ảnh, Loại, Giá, Tồn kho)'
            })
        }

        // Validate and cast Price
        const numPrice = Number(price)
        if (isNaN(numPrice) || numPrice < 0) {
            return res.status(200).json({
                status: 'ERR',
                message: 'Giá sản phẩm phải là số không âm'
            })
        }

        // Validate and cast CountInStock
        const numCountInStock = Number(countInStock)
        if (isNaN(numCountInStock) || !Number.isInteger(numCountInStock) || numCountInStock < 0) {
            return res.status(200).json({
                status: 'ERR',
                message: 'Số lượng tồn kho phải là số nguyên không âm'
            })
        }

        // Validate and cast Rating
        let numRating = 5.0
        if (rating !== undefined && rating !== null && String(rating).trim() !== '') {
            numRating = Number(rating)
            if (isNaN(numRating) || numRating < 0 || numRating > 5) {
                return res.status(200).json({
                    status: 'ERR',
                    message: 'Đánh giá phải từ 0 đến 5'
                })
            }
        }

        // Validate and cast Discount
        let numDiscount = 0
        if (discount !== undefined && discount !== null && String(discount).trim() !== '') {
            numDiscount = Number(discount)
            if (isNaN(numDiscount) || !Number.isInteger(numDiscount) || numDiscount < 0) {
                return res.status(200).json({
                    status: 'ERR',
                    message: 'Giảm giá phải là số nguyên không âm'
                })
            }
        }

        const response = await ProductService.createProduct({
            name,
            image,
            type,
            countInStock: numCountInStock,
            price: numPrice,
            rating: numRating,
            description,
            discount: numDiscount
        })
        return res.status(200).json(response)
    } catch (e) {
        return res.status(500).json({
            message: e.message || e
        })
    }
}

const updateProduct = async (req, res) => {
    try {
        const productId = req.params.id
        const data = req.body
        if (!productId) {
            return res.status(200).json({
                status: 'ERR',
                message: 'The productId is required'
            })
        }

        const updateData = { ...data }

        if (data.price !== undefined && data.price !== null) {
            if (String(data.price).trim() === '') {
                return res.status(200).json({
                    status: 'ERR',
                    message: 'Giá sản phẩm không được để trống'
                })
            }
            const numPrice = Number(data.price)
            if (isNaN(numPrice) || numPrice < 0) {
                return res.status(200).json({
                    status: 'ERR',
                    message: 'Giá sản phẩm phải là số không âm'
                })
            }
            updateData.price = numPrice
        }

        if (data.countInStock !== undefined && data.countInStock !== null) {
            if (String(data.countInStock).trim() === '') {
                return res.status(200).json({
                    status: 'ERR',
                    message: 'Số lượng tồn kho không được để trống'
                })
            }
            const numCountInStock = Number(data.countInStock)
            if (isNaN(numCountInStock) || !Number.isInteger(numCountInStock) || numCountInStock < 0) {
                return res.status(200).json({
                    status: 'ERR',
                    message: 'Số lượng tồn kho phải là số nguyên không âm'
                })
            }
            updateData.countInStock = numCountInStock
        }

        if (data.rating !== undefined && data.rating !== null) {
            if (String(data.rating).trim() === '') {
                updateData.rating = 5.0
            } else {
                const numRating = Number(data.rating)
                if (isNaN(numRating) || numRating < 0 || numRating > 5) {
                    return res.status(200).json({
                        status: 'ERR',
                        message: 'Đánh giá phải từ 0 đến 5'
                    })
                }
                updateData.rating = numRating
            }
        }

        if (data.discount !== undefined && data.discount !== null) {
            if (String(data.discount).trim() === '') {
                updateData.discount = 0
            } else {
                const numDiscount = Number(data.discount)
                if (isNaN(numDiscount) || !Number.isInteger(numDiscount) || numDiscount < 0) {
                    return res.status(200).json({
                        status: 'ERR',
                        message: 'Giảm giá phải là số nguyên không âm'
                    })
                }
                updateData.discount = numDiscount
            }
        }

        if (data.name !== undefined && data.name !== null && String(data.name).trim() === '') {
            return res.status(200).json({
                status: 'ERR',
                message: 'Tên sản phẩm không được để trống'
            })
        }

        if (data.image !== undefined && data.image !== null && String(data.image).trim() === '') {
            return res.status(200).json({
                status: 'ERR',
                message: 'Ảnh sản phẩm không được để trống'
            })
        }

        if (data.type !== undefined && data.type !== null && String(data.type).trim() === '') {
            return res.status(200).json({
                status: 'ERR',
                message: 'Loại sản phẩm không được để trống'
            })
        }

        const response = await ProductService.updateProduct(productId, updateData)
        return res.status(200).json(response)
    } catch (e) {
        return res.status(500).json({
            message: e.message || e
        })
    }
}

const getDetailsProduct = async (req, res) => {
    try {
        const productId = req.params.id
        if (!productId) {
            return res.status(200).json({
                status: 'ERR',
                message: 'The productId is required'
            })
        }
        const response = await ProductService.getDetailsProduct(productId)
        return res.status(200).json(response)
    } catch (e) {
        return res.status(500).json({
            message: e.message || e
        })
    }
}

const deleteProduct = async (req, res) => {
    try {
        const productId = req.params.id
        if (!productId) {
            return res.status(200).json({
                status: 'ERR',
                message: 'The productId is required'
            })
        }
        const response = await ProductService.deleteProduct(productId)
        return res.status(200).json(response)
    } catch (e) {
        return res.status(500).json({
            message: e.message || e
        })
    }
}

const deleteMany = async (req, res) => {
    try {
        const ids = req.body.ids
        if (!ids) {
            return res.status(200).json({
                status: 'ERR',
                message: 'The ids is required'
            })
        }
        const response = await ProductService.deleteManyProduct(ids)
        return res.status(200).json(response)
    } catch (e) {
        return res.status(500).json({
            message: e.message || e
        })
    }
}

const getAllProduct = async (req, res) => {
    try {
        const { limit, page, sort, filter } = req.query
        const response = await ProductService.getAllProduct(Number(limit) || null, Number(page) || 0, sort, filter)
        return res.status(200).json(response)
    } catch (e) {
        return res.status(500).json({
            message: e.message || e
        })
    }
}

const getAllType = async (req, res) => {
    try {
        const response = await ProductService.getAllType()
        return res.status(200).json(response)
    } catch (e) {
        return res.status(500).json({
            message: e.message || e
        })
    }
}
const deleteType = async (req, res) => {
    try {
        const typeName = req.params.name
        if (!typeName) {
            return res.status(200).json({
                status: 'ERR',
                message: 'Tên loại sản phẩm là bắt buộc'
            })
        }
        const response = await ProductService.deleteType(typeName)
        return res.status(200).json(response)
    } catch (e) {
        return res.status(500).json({
            message: e.message || e
        })
    }
}

module.exports = {
    createProduct,
    updateProduct,
    getDetailsProduct,
    deleteProduct,
    getAllProduct,
    deleteMany,
    getAllType,
    deleteType
}
