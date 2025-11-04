import React, { useState, useEffect } from 'react'
import {
  Layout,
  Card,
  Row,
  Col,
  Statistic,
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Space,
  Typography,
  Divider,
  Tag,
  Progress,
  message,
  Spin,
  Dropdown,
  Avatar,
  Select
} from 'antd'
import {
  PlusOutlined,
  MedicineBoxOutlined,
  ShoppingCartOutlined,
  DollarOutlined,
  UserOutlined,
  BarChartOutlined,
  LineChartOutlined,
  PieChartOutlined,
  LogoutOutlined,
  DownOutlined,
  ShopOutlined
} from '@ant-design/icons'
import { apiService, Product, Supplier } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'

const { Header, Content, Sider } = Layout
const { Title, Text } = Typography

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [form] = Form.useForm()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [isSupplierModalVisible, setIsSupplierModalVisible] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loadingSuppliers, setLoadingSuppliers] = useState(false)
  const [submittingSupplier, setSubmittingSupplier] = useState(false)
  const [supplierForm] = Form.useForm()

  // Load products on component mount
  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    setLoading(true)
    try {
      const response = await apiService.getProducts()
      if (response.success && response.data) {
        setProducts(response.data)
      }
    } catch (error) {
      message.error('Ürünler yüklenirken hata oluştu')
      console.error('Error loading products:', error)
    } finally {
      setLoading(false)
    }
  }

  const getProductStatus = (product: Product): 'active' | 'low-stock' | 'expired' => {
    const miktar = Number(product.miktar)
    if (miktar === 0) return 'expired'
    if (miktar < 50) return 'low-stock'
    return 'active'
  }

  const columns = [
    {
      title: 'Ürün Adı',
      dataIndex: 'ad',
      key: 'ad',
      render: (text: string) => <Text strong>{text}</Text>
    },
    {
      title: 'Miktar',
      dataIndex: 'miktar',
      key: 'miktar',
      render: (miktar: number | string, record: Product) => {
        const status = getProductStatus(record)
        return (
          <Space>
            <Text>{miktar}</Text>
            {status === 'low-stock' && (
              <Tag color="orange">Düşük Stok</Tag>
            )}
            {status === 'expired' && (
              <Tag color="red">Tükendi</Tag>
            )}
          </Space>
        )
      }
    },
    {
      title: 'Fiyat',
      dataIndex: 'fiyat',
      key: 'fiyat',
      render: (fiyat: number | string) => `₺${Number(fiyat).toFixed(2)}`
    },
    {
      title: 'Oluşturma Tarihi',
      dataIndex: 'olusturma_tarihi',
      key: 'olusturma_tarihi',
      render: (date: string) => {
        if (!date) return '-'
        return new Date(date).toLocaleDateString('tr-TR')
      }
    },
    {
      title: 'İşlemler',
      key: 'actions',
      render: (record: Product) => (
        <Space>
          <Button 
            type="link" 
            size="small" 
            icon={<ShopOutlined />}
            onClick={() => handleManageSuppliers(record)}
          >
            Tedarikçiler
          </Button>
          <Button type="link" size="small" onClick={() => handleEditProduct(record)}>Düzenle</Button>
          <Button type="link" size="small" danger onClick={() => handleDeleteProduct(record.id!)}>Sil</Button>
        </Space>
      )
    }
  ]

  const handleAddProduct = async (values: any) => {
    setSubmitting(true)
    try {
      const response = await apiService.createProduct({
        ad: values.ad,
        miktar: values.miktar,
        fiyat: values.fiyat
      })
      
      if (response.success && response.data) {
        setProducts([response.data, ...products])
        handleCloseModal()
        message.success('Ürün başarıyla eklendi!')
      }
    } catch (error) {
      message.error('Ürün eklenirken hata oluştu')
      console.error('Error adding product:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleUpdateProduct = async (values: any) => {
    if (!editingProduct?.id) return
    
    setSubmitting(true)
    try {
      const response = await apiService.updateProduct(editingProduct.id, {
        ad: values.ad,
        miktar: values.miktar,
        fiyat: values.fiyat
      })
      
      if (response.success && response.data) {
        setProducts(products.map(p => p.id === editingProduct.id ? response.data! : p))
        handleCloseModal()
        message.success('Ürün başarıyla güncellendi!')
      }
    } catch (error) {
      message.error('Ürün güncellenirken hata oluştu')
      console.error('Error updating product:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleCloseModal = () => {
    setIsModalVisible(false)
    setIsEditMode(false)
    setEditingProduct(null)
    form.resetFields()
  }

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product)
    setIsEditMode(true)
    setIsModalVisible(true)
    form.setFieldsValue({
      ad: product.ad,
      miktar: product.miktar,
      fiyat: product.fiyat
    })
  }

  const handleManageSuppliers = async (product: Product) => {
    setSelectedProduct(product)
    setIsSupplierModalVisible(true)
    await loadSuppliers(product.id!)
  }

  const loadSuppliers = async (productId: number) => {
    setLoadingSuppliers(true)
    try {
      const response = await apiService.getSuppliersByProduct(productId)
      if (response.success && response.data) {
        setSuppliers(response.data)
      }
    } catch (error) {
      message.error('Tedarikçiler yüklenirken hata oluştu')
      console.error('Error loading suppliers:', error)
    } finally {
      setLoadingSuppliers(false)
    }
  }

  const handleAddSupplier = async (values: any) => {
    if (!selectedProduct?.id) return
    
    setSubmittingSupplier(true)
    try {
      const response = await apiService.createSupplier({
        name: values.name,
        quality: values.quality,
        lead_time: values.lead_time,
        urun: selectedProduct.id,
        cost: values.cost
      })
      
      if (response.success && response.data) {
        setSuppliers([...suppliers, response.data])
        supplierForm.resetFields()
        message.success('Tedarikçi başarıyla eklendi!')
      }
    } catch (error) {
      message.error('Tedarikçi eklenirken hata oluştu')
      console.error('Error adding supplier:', error)
    } finally {
      setSubmittingSupplier(false)
    }
  }

  const handleDeleteSupplier = async (id: number) => {
    try {
      const response = await apiService.deleteSupplier(id)
      if (response.success) {
        setSuppliers(suppliers.filter(s => s.id !== id))
        message.success('Tedarikçi başarıyla silindi!')
      }
    } catch (error) {
      message.error('Tedarikçi silinirken hata oluştu')
      console.error('Error deleting supplier:', error)
    }
  }

  const handleCloseSupplierModal = () => {
    setIsSupplierModalVisible(false)
    setSelectedProduct(null)
    setSuppliers([])
    supplierForm.resetFields()
  }

  const handleDeleteProduct = async (id: number) => {
    try {
      const response = await apiService.deleteProduct(id)
      if (response.success) {
        setProducts(products.filter(p => p.id !== id))
        message.success('Ürün başarıyla silindi!')
      }
    } catch (error) {
      message.error('Ürün silinirken hata oluştu')
      console.error('Error deleting product:', error)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
      message.success('Başarıyla çıkış yapıldı!')
      navigate('/login')
    } catch (error) {
      message.error('Çıkış yapılırken hata oluştu')
      console.error('Logout error:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#52c41a'
      case 'low-stock': return '#faad14'
      case 'expired': return '#ff4d4f'
      default: return '#d9d9d9'
    }
  }

  const totalProducts = products.length
  const activeProducts = products.filter(p => getProductStatus(p) === 'active').length
  const lowStockProducts = products.filter(p => getProductStatus(p) === 'low-stock').length
  const totalValue = products.reduce((sum, p) => sum + (Number(p.fiyat) * Number(p.miktar)), 0)

  const userMenuItems = [
    {
      key: 'profile',
      label: 'Profil',
      icon: <UserOutlined />
    },
    {
      key: 'logout',
      label: 'Çıkış Yap',
      icon: <LogoutOutlined />,
      onClick: handleLogout
    }
  ]

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#001529', padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ color: 'white', fontSize: '20px', fontWeight: 'bold' }}>
          <MedicineBoxOutlined style={{ marginRight: '12px' }} />
          Med-Jit Dashboard
        </div>
        <Dropdown
          menu={{ items: userMenuItems }}
          trigger={['click']}
          placement="bottomRight"
        >
          <Space style={{ color: 'white', cursor: 'pointer' }}>
            <Avatar icon={<UserOutlined />} />
            <span>{user?.email || 'Kullanıcı'}</span>
            <DownOutlined />
          </Space>
        </Dropdown>
      </Header>
      
      <Layout>
        <Sider width={250} style={{ background: '#fff' }}>
          <div style={{ padding: '24px' }}>
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              <Button 
                type="primary" 
                icon={<PlusOutlined />} 
                block
                onClick={() => setIsModalVisible(true)}
              >
                Yeni Ürün Ekle
              </Button>
              
              <Divider />
              
              <div>
                <Title level={5}>Hızlı Erişim</Title>
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Button type="text" icon={<BarChartOutlined />} block>
                    Raporlar
                  </Button>
                  <Button type="text" icon={<LineChartOutlined />} block>
                    Analizler
                  </Button>
                  <Button type="text" icon={<PieChartOutlined />} block>
                    Grafikler
                  </Button>
                </Space>
              </div>
            </Space>
          </div>
        </Sider>
        
        <Content style={{ padding: '24px', background: '#f0f2f5' }}>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            {/* İstatistik Kartları */}
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="Toplam Ürün"
                    value={totalProducts}
                    prefix={<MedicineBoxOutlined />}
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="Aktif Ürün"
                    value={activeProducts}
                    prefix={<ShoppingCartOutlined />}
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="Düşük Stok"
                    value={lowStockProducts}
                    prefix={<UserOutlined />}
                    valueStyle={{ color: '#faad14' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="Toplam Değer"
                    value={totalValue}
                    prefix={<DollarOutlined />}
                    precision={2}
                    valueStyle={{ color: '#722ed1' }}
                    suffix="₺"
                  />
                </Card>
              </Col>
            </Row>

            {/* Stok Durumu Grafiği */}
            <Row gutter={[16, 16]}>
              <Col xs={24} lg={12}>
                <Card title="Stok Durumu" extra={<Button type="link">Detay</Button>}>
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <div>
                      <Text>Aktif Ürünler</Text>
                      <Progress 
                        percent={totalProducts > 0 ? Math.round((activeProducts / totalProducts) * 100) : 0} 
                        strokeColor="#52c41a"
                        style={{ marginLeft: '12px' }}
                      />
                    </div>
                    <div>
                      <Text>Düşük Stok</Text>
                      <Progress 
                        percent={totalProducts > 0 ? Math.round((lowStockProducts / totalProducts) * 100) : 0} 
                        strokeColor="#faad14"
                        style={{ marginLeft: '12px' }}
                      />
                    </div>
                  </Space>
                </Card>
              </Col>
              <Col xs={24} lg={12}>
                <Card title="Son Eklenen Ürünler" extra={<Button type="link">Tümünü Gör</Button>}>
                  <Space direction="vertical" style={{ width: '100%' }}>
                    {products.slice(0, 3).map(product => {
                      const status = getProductStatus(product)
                      return (
                        <div key={product.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Text>{product.ad}</Text>
                          <Tag color={getStatusColor(status)}>
                            {status === 'active' ? 'Aktif' : 
                             status === 'low-stock' ? 'Düşük Stok' : 'Tükendi'}
                          </Tag>
                        </div>
                      )
                    })}
                  </Space>
                </Card>
              </Col>
            </Row>

            {/* Ürün Tablosu */}
            <Card 
              title="Ürün Listesi" 
              extra={
                <Space>
                  <Button>Excel İndir</Button>
                  <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalVisible(true)}>
                    Ürün Ekle
                  </Button>
                </Space>
              }
            >
              <Spin spinning={loading}>
                <Table
                  columns={columns}
                  dataSource={products}
                  rowKey="id"
                  pagination={{ pageSize: 10 }}
                  scroll={{ x: 800 }}
                />
              </Spin>
            </Card>
          </Space>
        </Content>
      </Layout>

      {/* Ürün Ekleme/Düzenleme Modal */}
      <Modal
        title={isEditMode ? "Ürün Düzenle" : "Yeni Ürün Ekle"}
        open={isModalVisible}
        onCancel={handleCloseModal}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={isEditMode ? handleUpdateProduct : handleAddProduct}
        >
          <Form.Item
            name="ad"
            label="Ürün Adı"
            rules={[{ required: true, message: 'Ürün adı gerekli!' }]}
          >
            <Input />
          </Form.Item>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="miktar"
                label="Miktar"
                rules={[{ required: true, message: 'Miktar gerekli!' }]}
              >
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="fiyat"
                label="Fiyat (₺)"
                rules={[{ required: true, message: 'Fiyat gerekli!' }]}
              >
                <InputNumber min={0} step={0.01} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={handleCloseModal}>
                İptal
              </Button>
              <Button type="primary" htmlType="submit" loading={submitting}>
                {isEditMode ? "Güncelle" : "Ürün Ekle"}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Tedarikçi Yönetimi Modal */}
      <Modal
        title={`${selectedProduct?.ad} - Tedarikçi Yönetimi`}
        open={isSupplierModalVisible}
        onCancel={handleCloseSupplierModal}
        footer={null}
        width={800}
      >
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          {/* Tedarikçi Ekleme Formu */}
          <Card title="Yeni Tedarikçi Ekle" size="small">
            <Form
              form={supplierForm}
              layout="vertical"
              onFinish={handleAddSupplier}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="name"
                    label="Tedarikçi Adı"
                    rules={[{ required: true, message: 'Tedarikçi adı gerekli!' }]}
                  >
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="quality"
                    label="Kalite"
                    rules={[{ required: true, message: 'Kalite gerekli!' }]}
                  >
                    <Select placeholder="Kalite seçin">
                      <Select.Option value="Yüksek">Yüksek</Select.Option>
                      <Select.Option value="Orta">Orta</Select.Option>
                      <Select.Option value="Düşük">Düşük</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="lead_time"
                    label="Teslimat Süresi (Gün)"
                    rules={[{ required: true, message: 'Teslimat süresi gerekli!' }]}
                  >
                    <InputNumber min={1} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="cost"
                    label="Maliyet (₺)"
                    rules={[{ required: true, message: 'Maliyet gerekli!' }]}
                  >
                    <InputNumber min={0} step={0.01} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>
              
              <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                <Button type="primary" htmlType="submit" loading={submittingSupplier}>
                  Tedarikçi Ekle
                </Button>
              </Form.Item>
            </Form>
          </Card>

          {/* Tedarikçi Listesi */}
          <Card title="Tedarikçiler" size="small">
            <Spin spinning={loadingSuppliers}>
              {suppliers.length === 0 ? (
                <Text type="secondary">Bu ürün için henüz tedarikçi eklenmemiş.</Text>
              ) : (
                <Table
                  dataSource={suppliers}
                  rowKey="id"
                  pagination={false}
                  size="small"
                  columns={[
                    {
                      title: 'Tedarikçi Adı',
                      dataIndex: 'name',
                      key: 'name'
                    },
                    {
                      title: 'Kalite',
                      dataIndex: 'quality',
                      key: 'quality',
                      render: (quality: string) => {
                        const color = quality === 'Yüksek' ? 'green' : quality === 'Orta' ? 'orange' : 'red'
                        return <Tag color={color}>{quality}</Tag>
                      }
                    },
                    {
                      title: 'Teslimat Süresi',
                      dataIndex: 'lead_time',
                      key: 'lead_time',
                      render: (leadTime: number | string) => `${leadTime} gün`
                    },
                    {
                      title: 'Maliyet',
                      dataIndex: 'cost',
                      key: 'cost',
                      render: (cost: number | string) => `₺${Number(cost).toFixed(2)}`
                    },
                    {
                      title: 'İşlemler',
                      key: 'actions',
                      render: (record: Supplier) => (
                        <Button 
                          type="link" 
                          size="small" 
                          danger 
                          onClick={() => handleDeleteSupplier(record.id!)}
                        >
                          Sil
                        </Button>
                      )
                    }
                  ]}
                />
              )}
            </Spin>
          </Card>
        </Space>
      </Modal>
    </Layout>
  )
}

export default Dashboard
