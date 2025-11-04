import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Form, Input, Button, Card, Typography, Space, message } from 'antd'
import { UserOutlined, LockOutlined, MedicineBoxOutlined } from '@ant-design/icons'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase'

const { Title, Text } = Typography

interface LoginFormData {
  email: string
  password: string
}

const Login: React.FC = () => {
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  const onFinish = async (values: LoginFormData) => {
    setLoading(true)
    try {
      await signInWithEmailAndPassword(auth, values.email, values.password)
      message.success('Giriş başarılı!')
      navigate('/dashboard')
    } catch (error: any) {
      console.error('Login error:', error)
      let errorMessage = 'Giriş sırasında bir hata oluştu!'
      
      switch (error.code) {
        case 'auth/user-not-found':
          errorMessage = 'Bu e-posta adresi ile kayıtlı kullanıcı bulunamadı!'
          break
        case 'auth/wrong-password':
          errorMessage = 'Yanlış şifre!'
          break
        case 'auth/invalid-email':
          errorMessage = 'Geçersiz e-posta adresi!'
          break
        case 'auth/too-many-requests':
          errorMessage = 'Çok fazla başarısız giriş denemesi. Lütfen daha sonra tekrar deneyin!'
          break
        default:
          errorMessage = error.message || errorMessage
      }
      
      message.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const onFinishFailed = (errorInfo: any) => {
    console.log('Failed:', errorInfo)
    message.error('Lütfen tüm alanları doldurunuz')
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '20px'
    }}>
      <Card
        style={{
          width: '100%',
          maxWidth: 400,
          boxShadow: '0 15px 35px rgba(0, 0, 0, 0.1)',
          borderRadius: '12px'
        }}
        bodyStyle={{ padding: '40px' }}
      >
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ textAlign: 'center' }}>
            <MedicineBoxOutlined style={{ fontSize: '48px', color: '#1890ff', marginBottom: '16px' }} />
            <Title level={2} style={{ margin: 0, color: '#262626' }}>
              Med-Jit
            </Title>
            <Text type="secondary" style={{ fontSize: '16px' }}>
              Tıbbi Envanter Yönetim Sistemi
            </Text>
          </div>

          <Form
            form={form}
            name="login"
            onFinish={onFinish}
            onFinishFailed={onFinishFailed}
            layout="vertical"
            size="large"
          >
            <Form.Item
              name="email"
              label="E-posta Adresi"
              rules={[
                { required: true, message: 'Lütfen e-posta adresinizi giriniz!' },
                { type: 'email', message: 'Geçerli bir e-posta adresi giriniz!' }
              ]}
            >
              <Input
                prefix={<UserOutlined style={{ color: '#bfbfbf' }} />}
                placeholder="ornek@email.com"
              />
            </Form.Item>

            <Form.Item
              name="password"
              label="Şifre"
              rules={[
                { required: true, message: 'Lütfen şifrenizi giriniz!' },
                { min: 6, message: 'Şifre en az 6 karakter olmalıdır!' }
              ]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: '#bfbfbf' }} />}
                placeholder="Şifrenizi giriniz"
              />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0 }}>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={loading}
                style={{
                  height: '48px',
                  fontSize: '16px',
                  fontWeight: '600',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  border: 'none',
                  borderRadius: '8px'
                }}
              >
                Giriş Yap
              </Button>
            </Form.Item>
          </Form>

          <div style={{ textAlign: 'center' }}>
            <Text type="secondary" style={{ fontSize: '14px' }}>
              Hesabınız yok mu?{' '}
              <Link to="/register" style={{ color: '#1890ff', fontWeight: '500' }}>
                Kayıt Ol
              </Link>
            </Text>
          </div>
        </Space>
      </Card>
    </div>
  )
}

export default Login
