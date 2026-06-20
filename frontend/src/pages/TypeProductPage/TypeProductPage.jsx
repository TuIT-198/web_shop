import React, { Fragment } from 'react'
import CardComponent from '../../components/CardComponent/CardComponent'
import { Col, Pagination, Row, Select } from 'antd'
import { WrapperProducts } from './style'
import { useLocation } from 'react-router-dom'
import * as ProductService from '../../services/ProductService'
import { useEffect } from 'react'
import { useState } from 'react'
import Loading from '../../components/LoadingComponent/Loading'
import { useSelector } from 'react-redux'
import { useDebounce } from '../../hooks/useDebounce'
import TypeProduct from '../../components/TypeProduct/TypeProduct'
import { WrapperTypeProduct } from '../HomePage/style'

const TypeProductPage = () => {
    const searchProduct = useSelector((state) => state?.product?.search)
    const searchDebounce = useDebounce(searchProduct, 500)

    const [typeProducts, setTypeProducts] = useState([])
    const fetchAllTypeProduct = async () => {
        const res = await ProductService.getAllTypeProduct()
        if (res?.status === 'OK') {
            setTypeProducts(res?.data)
        }
    }

    useEffect(() => {
        fetchAllTypeProduct()
    }, [])

    const { state}  = useLocation()
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(false)
    const [panigate, setPanigate] = useState({
        page: 0,
        limit: 10,
        total: 1,
    })
    const [sortType, setSortType] = useState('')

    const fetchProductType = async (type, page, limit, sort) => {
        setLoading(true)
        const res = await ProductService.getProductType(type, page, limit, sort)
        if(res?.status == 'OK') {
            setLoading(false)
            setProducts(res?.data)
            setPanigate({...panigate, total: res?.totalPage})
        }else {
            setLoading(false)
        }
    }

    useEffect(() => {
        if(state){
            fetchProductType(state, panigate.page, panigate.limit, sortType)
        }
    }, [state,panigate.page, panigate.limit, sortType])

    const handleSortChange = (value) => {
        setSortType(value)
    }


    const onChange = (current, pageSize) => {
        setPanigate({...panigate, page: current - 1, limit: pageSize})    
    }
    return (
        <Loading isLoading={loading}>
            <div style={{ width: '100%', background: '#fff', borderBottom: '1px solid #e5e5e5' }}>
                <div style={{ width: '1270px', margin: '0 auto', padding: '0 15px' }}>
                    <WrapperTypeProduct>
                        {typeProducts.map((item) => {
                            return (
                                <TypeProduct name={item} key={item}/>
                            )
                        })}
                    </WrapperTypeProduct>
                </div>
            </div>
            <div style={{ width: '100%', background: '#efefef', minHeight: 'calc(100vh - 108px)', paddingBottom: '30px' }}>
                <div style={{ width: '1270px', margin: '0 auto' }}>
                    <Row style={{ paddingTop: '10px' }}>
                        <Col span={24} style={{display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
                                <h3 style={{ margin: 0, fontWeight: 'bold' }}>
                                    Danh mục: {state}
                                </h3>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <span style={{ fontSize: '14px', color: '#555' }}>Sắp xếp:</span>
                                    <Select
                                        defaultValue=""
                                        style={{ width: 180 }}
                                        onChange={handleSortChange}
                                        options={[
                                            { value: '', label: 'Mặc định' },
                                            { value: 'price-asc', label: 'Giá tăng dần' },
                                            { value: 'price-desc', label: 'Giá giảm dần' },
                                            { value: 'rating-desc', label: 'Đánh giá cao nhất' },
                                            { value: 'createdAt-desc', label: 'Mới nhất' },
                                        ]}
                                    />
                                </div>
                            </div>
                            <WrapperProducts >
                                {products?.filter((pro) => {
                                    if(searchDebounce === '') {
                                        return pro
                                    }else if(pro?.name?.toLowerCase()?.includes(searchDebounce?.toLowerCase())) {
                                        return pro
                                    }
                                })?.map((product) => {
                                    return (
                                        <CardComponent
                                            key={product._id}
                                            countInStock={product.countInStock}
                                            description={product.description}
                                            image={product.image}
                                            name={product.name}
                                            price={product.price}
                                            rating={product.rating}
                                            type={product.type}
                                            selled={product.selled}
                                            discount={product.discount}
                                            id={product._id}
                                        />
                                    )
                                })}
                            </WrapperProducts>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                                <Pagination defaultCurrent={panigate.page + 1} total={panigate?.total} onChange={onChange} />
                            </div>
                        </Col>
                    </Row>
                </div>
            </div>
        </Loading>
    )
}

export default TypeProductPage