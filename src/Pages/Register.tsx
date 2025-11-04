import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Form, Input, Button, Card, Typography, Space, message } from 'antd'
import { UserOutlined, LockOutlined, MailOutlined, MedicineBoxOutlined } from '@ant-design/icons'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase'

const { Title, Text } = Typography

interface RegisterFormData {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
}

const Register: React.FC = () => {
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  const onFinish = async (values: RegisterFormData) => {
    if (values.password !== values.confirmPassword) {
      message.error('Şifreler eşleşmiyor!')
      return
    }

    setLoading(true)
    try {
      await createUserWithEmailAndPassword(auth, values.email, values.password)
      message.success('Hesap başarıyla oluşturuldu!')
      navigate('/dashboard')
    } catch (error: any) {
      console.error('Registration error:', error)
      let errorMessage = 'Kayıt sırasında bir hata oluştu!'
      
      switch (error.code) {
        case 'auth/email-already-in-use':
          errorMessage = 'Bu e-posta adresi zaten kullanılıyor!'
          break
        case 'auth/weak-password':
          errorMessage = 'Şifre çok zayıf! En az 6 karakter olmalıdır.'
          break
        case 'auth/invalid-email':
          errorMessage = 'Geçersiz e-posta adresi!'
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
    message.error('Lütfen tüm alanları doğru şekilde doldurunuz')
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
          maxWidth: 450,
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
              Hesap Oluştur
            </Text>
          </div>

          <Form
            form={form}
            name="register"
            onFinish={onFinish}
            onFinishFailed={onFinishFailed}
            layout="vertical"
            size="large"
          >
            <div style={{ display: 'flex', gap: '12px' }}>
              <Form.Item
                name="firstName"
                label="Ad"
                rules={[
                  { required: true, message: 'Lütfen adınızı giriniz!' },
                  { min: 2, message: 'Ad en az 2 karakter olmalıdır!' }
                ]}
                style={{ flex: 1 }}
              >
                <Input
                  prefix={<UserOutlined style={{ color: '#bfbfbf' }} />}
                  placeholder="Adınız"
                />
              </Form.Item>

              <Form.Item
                name="lastName"
                label="Soyad"
                rules={[
                  { required: true, message: 'Lütfen soyadınızı giriniz!' },
                  { min: 2, message: 'Soyad en az 2 karakter olmalıdır!' }
                ]}
                style={{ flex: 1 }}
              >
                <Input
                  prefix={<UserOutlined style={{ color: '#bfbfbf' }} />}
                  placeholder="Soyadınız"
                />
              </Form.Item>
            </div>

            <Form.Item
              name="email"
              label="E-posta Adresi"
              rules={[
                { required: true, message: 'Lütfen e-posta adresinizi giriniz!' },
                { type: 'email', message: 'Geçerli bir e-posta adresi giriniz!' }
              ]}
            >
              <Input
                prefix={<MailOutlined style={{ color: '#bfbfbf' }} />}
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

            <Form.Item
              name="confirmPassword"
              label="Şifre Tekrar"
              rules={[
                { required: true, message: 'Lütfen şifrenizi tekrar giriniz!' },
                { min: 6, message: 'Şifre en az 6 karakter olmalıdır!' }
              ]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: '#bfbfbf' }} />}
                placeholder="Şifrenizi tekrar giriniz"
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
                Hesap Oluştur
              </Button>
            </Form.Item>
          </Form>

          <div style={{ textAlign: 'center' }}>
            <Text type="secondary" style={{ fontSize: '14px' }}>
              Zaten hesabınız var mı?{' '}
              <Link to="/login" style={{ color: '#1890ff', fontWeight: '500' }}>
                Giriş Yap
              </Link>
            </Text>
          </div>
        </Space>
      </Card>
    </div>
  )
}

export default Register
