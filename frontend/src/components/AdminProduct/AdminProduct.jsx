import { Button, Form, Select, Space, Modal } from 'antd'
import { PlusOutlined, DeleteOutlined, EditOutlined, SearchOutlined } from '@ant-design/icons'
import React, { useRef } from 'react'
import { WrapperHeader, WrapperUploadFile } from './style'
import TableComponent from '../TableComponent/TableComponent'
import { useState } from 'react'
import InputComponent from '../InputComponent/InputComponent'
import { getBase64, renderOptions } from '../../utils'
import * as ProductService from '../../services/ProductService'
import { useMutationHooks } from '../../hooks/useMutationHook'
import Loading from '../../components/LoadingComponent/Loading'
import { useEffect } from 'react'
import * as message from '../../components/Message/Message'
import { useQuery } from '@tanstack/react-query'
import DrawerComponent from '../DrawerComponent/DrawerComponent'
import { useSelector } from 'react-redux'
import ModalComponent from '../ModalComponent/ModalComponent'

const AdminProduct = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rowSelected, setRowSelected] = useState('')
  const [isOpenDrawer, setIsOpenDrawer] = useState(false)
  const [isLoadingUpdate, setIsLoadingUpdate] = useState(false)
  const [isModalOpenDelete, setIsModalOpenDelete] = useState(false)
  const [isModalOpenType, setIsModalOpenType] = useState(false)
  const [isLoadingDeleteType, setIsLoadingDeleteType] = useState(false)
  const user = useSelector((state) => state?.user)
  const searchInput = useRef(null);

  const handleDeleteType = (type) => {
    Modal.confirm({
      title: 'Xác nhận xóa loại sản phẩm',
      content: `Bạn có chắc chắn muốn xóa loại sản phẩm "${type}"? Tất cả sản phẩm thuộc loại này sẽ không còn phân loại.`,
      okText: 'Xóa',
      okType: 'danger',
      cancelText: 'Hủy',
      onOk: async () => {
        setIsLoadingDeleteType(true)
        try {
          const res = await ProductService.deleteTypeProduct(type, user?.access_token)
          if (res?.status === 'OK') {
            message.success('Xóa loại sản phẩm thành công')
            typeProduct.refetch()
            queryProduct.refetch()
          } else {
            message.error(res?.message || 'Có lỗi xảy ra')
          }
        } catch (err) {
          message.error('Không thể kết nối tới server')
        } finally {
          setIsLoadingDeleteType(false)
        }
      }
    })
  }
  const inittial = () => ({
    name: '',
    price: '',
    description: '',
    rating: '',
    image: '',
    type: '',
    countInStock: '',
    newType: '',
    discount: '',
  })
  const [stateProduct, setStateProduct] = useState(inittial())
  const [stateProductDetails, setStateProductDetails] = useState(inittial())

  const [form] = Form.useForm();

  const mutation = useMutationHooks(
    (data) => {
      const { name,
        price,
        description,
        rating,
        image,
        type,
        countInStock,discount, token } = data
      const res = ProductService.createProduct({
        name,
        price,
        description,
        rating,
        image,
        type,
        countInStock,
        discount
      }, token)
      return res
    }
  )
  const mutationUpdate = useMutationHooks(
    (data) => {
      const { id,
        token,
        ...rests } = data
      const res = ProductService.updateProduct(
        id,
        token,
        { ...rests })
      return res
    },
  )

  const mutationDeleted = useMutationHooks(
    (data) => {
      const { id,
        token,
      } = data
      const res = ProductService.deleteProduct(
        id,
        token)
      return res
    },
  )

  const mutationDeletedMany = useMutationHooks(
    (data) => {
      const { token, ...ids
      } = data
      const res = ProductService.deleteManyProduct(
        ids,
        token)
      return res
    },
  )

  const getAllProducts = async () => {
    const res = await ProductService.getAllProduct()
    return res
  }

  const fetchGetDetailsProduct = async (rowSelected) => {
    const res = await ProductService.getDetailsProduct(rowSelected)
    if (res?.data) {
      setStateProductDetails({
        name: res?.data?.name,
        price: res?.data?.price,
        description: res?.data?.description,
        rating: res?.data?.rating,
        image: res?.data?.image,
        type: res?.data?.type,
        countInStock: res?.data?.countInStock,
        discount: res?.data?.discount
      })
    }
    setIsLoadingUpdate(false)
  }

  useEffect(() => {
    if(!isModalOpen) {
      form.setFieldsValue(stateProductDetails)
    }else {
      form.setFieldsValue(inittial())
    }
  }, [form, stateProductDetails, isModalOpen])

  useEffect(() => {
    if (rowSelected && isOpenDrawer) {
      setIsLoadingUpdate(true)
      fetchGetDetailsProduct(rowSelected)
    }
  }, [rowSelected, isOpenDrawer])

  const handleDetailsProduct = () => {
    setIsOpenDrawer(true)
  }

  const handleDelteManyProducts = (ids) => {
    mutationDeletedMany.mutate({ ids: ids, token: user?.access_token }, {
      onSettled: () => {
        queryProduct.refetch()
      }
    })
  }

  const fetchAllTypeProduct = async () => {
    const res = await ProductService.getAllTypeProduct()
    return res
  }

  const { data, isLoading, isSuccess, isError } = mutation
  const { data: dataUpdated, isLoading: isLoadingUpdated, isSuccess: isSuccessUpdated, isError: isErrorUpdated } = mutationUpdate
  const { data: dataDeleted, isLoading: isLoadingDeleted, isSuccess: isSuccessDelected, isError: isErrorDeleted } = mutationDeleted
  const { data: dataDeletedMany, isLoading: isLoadingDeletedMany, isSuccess: isSuccessDelectedMany, isError: isErrorDeletedMany } = mutationDeletedMany


  const queryProduct = useQuery({ queryKey: ['products'], queryFn: getAllProducts })
  const typeProduct = useQuery({ queryKey: ['type-product'], queryFn: fetchAllTypeProduct })
  const { isLoading: isLoadingProducts, data: products } = queryProduct
  const renderAction = () => {
    return (
      <div>
        <DeleteOutlined style={{ color: 'red', fontSize: '30px', cursor: 'pointer' }} onClick={() => setIsModalOpenDelete(true)} />
        <EditOutlined style={{ color: 'orange', fontSize: '30px', cursor: 'pointer' }} onClick={handleDetailsProduct} />
      </div>
    )
  }


  const handleSearch = (selectedKeys, confirm, dataIndex) => {
    confirm();
    // setSearchText(selectedKeys[0]);
    // setSearchedColumn(dataIndex);
  };
  const handleReset = (clearFilters) => {
    clearFilters();
    // setSearchText('');
  };

  const getColumnSearchProps = (dataIndex) => ({
    filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
      <div
        style={{
          padding: 8,
        }}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <InputComponent
          ref={searchInput}
          placeholder={`Search ${dataIndex}`}
          value={selectedKeys[0]}
          onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
          onPressEnter={() => handleSearch(selectedKeys, confirm, dataIndex)}
          style={{
            marginBottom: 8,
            display: 'block',
          }}
        />
        <Space>
          <Button
            type="primary"
            onClick={() => handleSearch(selectedKeys, confirm, dataIndex)}
            icon={<SearchOutlined />}
            size="small"
            style={{
              width: 90,
            }}
          >
            Search
          </Button>
          <Button
            onClick={() => clearFilters && handleReset(clearFilters)}
            size="small"
            style={{
              width: 90,
            }}
          >
            Reset
          </Button>
        </Space>
      </div>
    ),
    filterIcon: (filtered) => (
      <SearchOutlined
        style={{
          color: filtered ? '#1890ff' : undefined,
        }}
      />
    ),
    onFilter: (value, record) =>
      record[dataIndex].toString().toLowerCase().includes(value.toLowerCase()),
    onFilterDropdownOpenChange: (visible) => {
      if (visible) {
        setTimeout(() => searchInput.current?.select(), 100);
      }
    },
    // render: (text) =>
    //   searchedColumn === dataIndex ? (
    //     // <Highlighter
    //     //   highlightStyle={{
    //     //     backgroundColor: '#ffc069',
    //     //     padding: 0,
    //     //   }}
    //     //   searchWords={[searchText]}
    //     //   autoEscape
    //     //   textToHighlight={text ? text.toString() : ''}
    //     // />
    //   ) : (
    //     text
    //   ),
  });


  const columns = [
    {
      title: 'Tên sản phẩm',
      dataIndex: 'name',
      sorter: (a, b) => a.name?.localeCompare(b.name),
      ...getColumnSearchProps('name')
    },
    {
      title: 'Giá (VND)',
      dataIndex: 'price',
      sorter: (a, b) => a.price - b.price,
      render: (price) => price?.toLocaleString('vi-VN') + ' đ'
    },
    {
      title: 'Đánh giá',
      dataIndex: 'rating',
      sorter: (a, b) => a.rating - b.rating,
    },
    {
      title: 'Loại',
      dataIndex: 'type',
    },
    {
      title: 'Thao tác',
      dataIndex: 'action',
      render: renderAction
    },
  ];
  const dataTable = products?.data?.length && products?.data?.map((product) => {
    return { ...product, key: product._id }
  })

  useEffect(() => {
    if (isSuccess) {
      if (data?.status === 'OK') {
        message.success('Tạo sản phẩm thành công')
        handleCancel()
      } else {
        message.error(data?.message || 'Có lỗi xảy ra khi tạo sản phẩm')
      }
    } else if (isError) {
      message.error('Lỗi hệ thống khi tạo sản phẩm')
    }
  }, [isSuccess, isError, data])

  useEffect(() => {
    if (isSuccessDelectedMany) {
      if (dataDeletedMany?.status === 'OK') {
        message.success('Xóa danh sách sản phẩm thành công')
      } else {
        message.error(dataDeletedMany?.message || 'Có lỗi xảy ra khi xóa danh sách sản phẩm')
      }
    } else if (isErrorDeletedMany) {
      message.error('Lỗi hệ thống khi xóa danh sách sản phẩm')
    }
  }, [isSuccessDelectedMany, isErrorDeletedMany, dataDeletedMany])

  useEffect(() => {
    if (isSuccessDelected) {
      if (dataDeleted?.status === 'OK') {
        message.success('Xóa sản phẩm thành công')
        handleCancelDelete()
      } else {
        message.error(dataDeleted?.message || 'Có lỗi xảy ra khi xóa sản phẩm')
      }
    } else if (isErrorDeleted) {
      message.error('Lỗi hệ thống khi xóa sản phẩm')
    }
  }, [isSuccessDelected, isErrorDeleted, dataDeleted])

  const handleCloseDrawer = () => {
    setIsOpenDrawer(false);
    setStateProductDetails({
      name: '',
      price: '',
      description: '',
      rating: '',
      image: '',
      type: '',
      countInStock: '',
      discount: ''
    })
    form.resetFields()
  };

  useEffect(() => {
    if (isSuccessUpdated) {
      if (dataUpdated?.status === 'OK') {
        message.success('Cập nhật sản phẩm thành công')
        handleCloseDrawer()
      } else {
        message.error(dataUpdated?.message || 'Có lỗi xảy ra khi cập nhật sản phẩm')
      }
    } else if (isErrorUpdated) {
      message.error('Lỗi hệ thống khi cập nhật sản phẩm')
    }
  }, [isSuccessUpdated, isErrorUpdated, dataUpdated])

  const handleCancelDelete = () => {
    setIsModalOpenDelete(false)
  }


  const handleDeleteProduct = () => {
    mutationDeleted.mutate({ id: rowSelected, token: user?.access_token }, {
      onSettled: () => {
        queryProduct.refetch()
      }
    })
  }

  const handleCancel = () => {
    setIsModalOpen(false);
    setStateProduct({
      name: '',
      price: '',
      description: '',
      rating: '',
      image: '',
      type: '',
      countInStock: '',
      discount: '',
    })
    form.resetFields()
  };

  const onFinish = (values) => {
    const params = {
      name: values.name,
      price: values.price,
      description: values.description,
      rating: values.rating,
      image: values.image,
      type: values.type === 'add_type' ? values.newType : values.type,
      countInStock: values.countInStock,
      discount: values.discount,
      token: user?.access_token
    }
    mutation.mutate(params, {
      onSettled: () => {
        queryProduct.refetch()
      }
    })
  }

  const numericFields = ['price', 'countInStock', 'rating', 'discount']
  const fieldLabels = {
    price: 'Giá',
    countInStock: 'Tồn kho',
    rating: 'Đánh giá',
    discount: 'Giảm giá'
  }

  const handleOnchange = (e) => {
    const { name, value } = e.target
    let newValue = value
    if (numericFields.includes(name)) {
      if (name === 'rating' || name === 'discount') {
        newValue = value.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1')
      } else {
        newValue = value.replace(/[^0-9]/g, '')
      }
      if (newValue !== value) {
        message.error(`${fieldLabels[name]} chỉ được nhập số`)
      }
    }
    setStateProduct({
      ...stateProduct,
      [name]: newValue
    })
  }

  const handleOnchangeDetails = (e) => {
    const { name, value } = e.target
    let newValue = value
    if (numericFields.includes(name)) {
      if (name === 'rating' || name === 'discount') {
        newValue = value.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1')
      } else {
        newValue = value.replace(/[^0-9]/g, '')
      }
      if (newValue !== value) {
        message.error(`${fieldLabels[name]} chỉ được nhập số`)
      }
    }
    setStateProductDetails({
      ...stateProductDetails,
      [name]: newValue
    })
  }

  const handleOnchangeAvatar = async ({ fileList }) => {
    const file = fileList[0]
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj);
    }
    setStateProduct({
      ...stateProduct,
      image: file.preview
    })
    form.setFieldsValue({ image: file.preview })
  }

  const handleOnchangeAvatarDetails = async ({ fileList }) => {
    const file = fileList[0]
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj);
    }
    setStateProductDetails({
      ...stateProductDetails,
      image: file.preview
    })
    form.setFieldsValue({ image: file.preview })
  }
  const onUpdateProduct = (values) => {
    mutationUpdate.mutate({ id: rowSelected, token: user?.access_token, ...values }, {
      onSettled: () => {
        queryProduct.refetch()
      }
    })
  }

  const handleChangeSelect = (value) => {
      setStateProduct({
        ...stateProduct,
        type: value
      })
  }

  return (
    <div>
      <WrapperHeader>Quản lý sản phẩm</WrapperHeader>
      <div style={{ marginTop: '10px', display: 'flex', gap: '20px' }}>
        <Button style={{ height: '150px', width: '150px', borderRadius: '6px', borderStyle: 'dashed', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onClick={() => setIsModalOpen(true)}>
          <PlusOutlined style={{ fontSize: '40px' }} />
          <div style={{ marginTop: '10px', fontWeight: 600 }}>Tạo sản phẩm</div>
        </Button>
        <Button style={{ height: '150px', width: '150px', borderRadius: '6px', borderStyle: 'dashed', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onClick={() => setIsModalOpenType(true)}>
          <DeleteOutlined style={{ fontSize: '40px', color: 'red' }} />
          <div style={{ marginTop: '10px', fontWeight: 600, color: 'red' }}>Xóa loại sản phẩm</div>
        </Button>
      </div>
      <div style={{ marginTop: '20px' }}>
        <TableComponent handleDelteMany={handleDelteManyProducts} columns={columns} isLoading={isLoadingProducts} data={dataTable} onRow={(record, rowIndex) => {
          return {
            onClick: event => {
              setRowSelected(record._id)
            }
          };
        }} />
      </div>
      <ModalComponent forceRender title="Tạo sản phẩm" open={isModalOpen} onCancel={handleCancel} footer={null}>
        <Loading isLoading={isLoading}>

          <Form
            name="basic"
            labelCol={{ span: 8 }}
            wrapperCol={{ span: 16 }}
            onFinish={onFinish}
            autoComplete="on"
            form={form}
          >
            <Form.Item
              label="Tên SP"
              name="name"
              rules={[{ required: true, message: 'Vui lòng nhập tên sản phẩm!' }]}
            >
              <InputComponent value={stateProduct['name']} onChange={handleOnchange} name="name" />
            </Form.Item>

            <Form.Item
              label="Loại"
              name="type"
              rules={[{ required: true, message: 'Vui lòng chọn loại sản phẩm!' }]}
            >
              <Select
                name="type"
                value={stateProduct.type}
                onChange={handleChangeSelect}
                options={renderOptions(typeProduct?.data?.data)}
              />
            </Form.Item>
            {stateProduct.type === 'add_type' && (
              <Form.Item
                label='Loại mới'
                name="newType"
                rules={[{ required: true, message: 'Vui lòng nhập loại mới!' }]}
              >
                <InputComponent value={stateProduct.newType} onChange={handleOnchange} name="newType" />
              </Form.Item>
            )}
            <Form.Item
              label="Tồn kho"
              name="countInStock"
              rules={[
                { required: true, message: 'Vui lòng nhập số lượng tồn kho!' },
                { pattern: /^[0-9]+$/, message: 'Số lượng tồn kho phải là số nguyên không âm!' }
              ]}
            >
              <InputComponent value={stateProduct.countInStock} onChange={handleOnchange} name="countInStock" />
            </Form.Item>
            <Form.Item
              label="Giá"
              name="price"
              rules={[
                { required: true, message: 'Vui lòng nhập giá!' },
                { pattern: /^[0-9]+$/, message: 'Giá sản phẩm phải là số nguyên không âm!' }
              ]}
            >
              <InputComponent value={stateProduct.price} onChange={handleOnchange} name="price" />
            </Form.Item>
            <Form.Item
              label="Mô tả"
              name="description"
              rules={[{ required: true, message: 'Vui lòng nhập mô tả!' }]}
            >
              <InputComponent value={stateProduct.description} onChange={handleOnchange} name="description" />
            </Form.Item>
            <Form.Item
              label="Đánh giá"
              name="rating"
              rules={[
                { required: true, message: 'Vui lòng nhập đánh giá!' },
                { pattern: /^(?:[0-5](?:\.\d+)?|5)$/, message: 'Đánh giá phải là số từ 0 đến 5!' }
              ]}
            >
              <InputComponent value={stateProduct.rating} onChange={handleOnchange} name="rating" />
            </Form.Item>
            <Form.Item
              label="Giảm giá (%)"
              name="discount"
              rules={[
                { required: true, message: 'Vui lòng nhập % giảm giá!' },
                { pattern: /^[0-9]+$/, message: 'Giảm giá phải là số nguyên không âm!' }
              ]}
            >
              <InputComponent value={stateProduct.discount} onChange={handleOnchange} name="discount" />
            </Form.Item>
            <Form.Item
              label="Link ảnh (URL)"
              name="image"
              rules={[{ required: true, message: 'Vui lòng nhập link ảnh hoặc chọn file tải lên!' }]}
            >
              <InputComponent value={stateProduct.image} onChange={handleOnchange} name="image" placeholder="Dán link ảnh từ Google/Internet tại đây" />
            </Form.Item>
            <Form.Item
              label="Tải ảnh từ máy"
            >
              <WrapperUploadFile onChange={handleOnchangeAvatar} maxCount={1}>
                <Button >Chọn file</Button>
                {stateProduct?.image && (
                  <img src={stateProduct?.image} style={{
                    height: '50px', width: '50px',
                    borderRadius: '4px', objectFit: 'cover', marginLeft: '10px'
                  }} alt="preview" />
                )}
              </WrapperUploadFile>
            </Form.Item>
            <Form.Item wrapperCol={{ offset: 20, span: 16 }}>
              <Button type="primary" htmlType="submit">
                Tạo sản phẩm
              </Button>
            </Form.Item>
          </Form>
        </Loading>
      </ModalComponent>
      <DrawerComponent title='Chi tiết sản phẩm' isOpen={isOpenDrawer} onClose={() => setIsOpenDrawer(false)} width="90%">
        <Loading isLoading={isLoadingUpdate || isLoadingUpdated}>

          <Form
            name="basic"
            labelCol={{ span: 4 }}
            wrapperCol={{ span: 20 }}
            onFinish={onUpdateProduct}
            autoComplete="on"
            form={form}
          >
            <Form.Item
              label="Tên SP"
              name="name"
              rules={[{ required: true, message: 'Vui lòng nhập tên sản phẩm!' }]}
            >
              <InputComponent value={stateProductDetails['name']} onChange={handleOnchangeDetails} name="name" />
            </Form.Item>

            <Form.Item
              label="Loại"
              name="type"
              rules={[{ required: true, message: 'Vui lòng nhập loại!' }]}
            >
              <InputComponent value={stateProductDetails['type']} onChange={handleOnchangeDetails} name="type" />
            </Form.Item>
            <Form.Item
              label="Tồn kho"
              name="countInStock"
              rules={[
                { required: true, message: 'Vui lòng nhập số lượng!' },
                { pattern: /^[0-9]+$/, message: 'Số lượng tồn kho phải là số nguyên không âm!' }
              ]}
            >
              <InputComponent value={stateProductDetails.countInStock} onChange={handleOnchangeDetails} name="countInStock" />
            </Form.Item>
            <Form.Item
              label="Giá"
              name="price"
              rules={[
                { required: true, message: 'Vui lòng nhập giá!' },
                { pattern: /^[0-9]+$/, message: 'Giá sản phẩm phải là số nguyên không âm!' }
              ]}
            >
              <InputComponent value={stateProductDetails.price} onChange={handleOnchangeDetails} name="price" />
            </Form.Item>
            <Form.Item
              label="Mô tả"
              name="description"
              rules={[{ required: true, message: 'Vui lòng nhập mô tả!' }]}
            >
              <InputComponent value={stateProductDetails.description} onChange={handleOnchangeDetails} name="description" />
            </Form.Item>
            <Form.Item
              label="Đánh giá"
              name="rating"
              rules={[
                { required: true, message: 'Vui lòng nhập đánh giá!' },
                { pattern: /^(?:[0-5](?:\.\d+)?|5)$/, message: 'Đánh giá phải là số từ 0 đến 5!' }
              ]}
            >
              <InputComponent value={stateProductDetails.rating} onChange={handleOnchangeDetails} name="rating" />
            </Form.Item>
            <Form.Item
              label="Giảm giá"
              name="discount"
              rules={[
                { required: true, message: 'Vui lòng nhập % giảm giá!' },
                { pattern: /^[0-9]+$/, message: 'Giảm giá phải là số nguyên không âm!' }
              ]}
            >
              <InputComponent value={stateProductDetails.discount} onChange={handleOnchangeDetails} name="discount" />
            </Form.Item>
            <Form.Item
              label="Link ảnh (URL)"
              name="image"
              rules={[{ required: true, message: 'Vui lòng nhập link ảnh hoặc chọn file tải lên!' }]}
            >
              <InputComponent value={stateProductDetails.image} onChange={handleOnchangeDetails} name="image" placeholder="Dán link ảnh từ Google/Internet tại đây" />
            </Form.Item>
            <Form.Item
              label="Tải ảnh từ máy"
            >
              <WrapperUploadFile onChange={handleOnchangeAvatarDetails} maxCount={1}>
                <Button >Chọn file</Button>
                {stateProductDetails?.image && (
                  <img src={stateProductDetails?.image} style={{
                    height: '50px', width: '50px',
                    borderRadius: '4px', objectFit: 'cover', marginLeft: '10px'
                  }} alt="preview" />
                )}
              </WrapperUploadFile>
            </Form.Item>
            <Form.Item wrapperCol={{ offset: 20, span: 16 }}>
              <Button type="primary" htmlType="submit">
                Lưu thay đổi
              </Button>
            </Form.Item>
          </Form>
        </Loading>
      </DrawerComponent>
      <ModalComponent title="Xóa sản phẩm" open={isModalOpenDelete} onCancel={handleCancelDelete} onOk={handleDeleteProduct}>
        <Loading isLoading={isLoadingDeleted}>
          <div>Bạn có chắc xóa sản phẩm này không?</div>
        </Loading>
      </ModalComponent>
      <ModalComponent title="Quản lý & Xóa loại sản phẩm" open={isModalOpenType} onCancel={() => setIsModalOpenType(false)} footer={null}>
        <Loading isLoading={isLoadingDeleteType}>
          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            {typeProduct?.data?.data?.map((type) => (
              <div key={type} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
                <span style={{ fontSize: '15px', fontWeight: 500 }}>{type}</span>
                <Button 
                  type="text" 
                  danger 
                  icon={<DeleteOutlined />} 
                  onClick={() => handleDeleteType(type)}
                >
                  Xóa
                </Button>
              </div>
            ))}
            {(!typeProduct?.data?.data || typeProduct.data.data.length === 0) && (
              <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>Không có loại sản phẩm nào</div>
            )}
          </div>
        </Loading>
      </ModalComponent>
    </div>
  )
}

export default AdminProduct