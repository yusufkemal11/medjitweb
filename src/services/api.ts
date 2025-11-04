const API_BASE_URL = 'http://localhost:8000'

export interface Product {
  id?: number
  ad: string
  miktar: number | string
  fiyat: number | string
  tedarikci: string
  olusturma_tarihi?: string
  guncelleme_tarihi?: string
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data?: T
  errors?: any
}

class ApiService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint}`
    
    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
      },
    }

    const config = { ...defaultOptions, ...options }

    try {
      const response = await fetch(url, config)
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.message || 'API request failed')
      }
      
      return data
    } catch (error) {
      console.error('API Error:', error)
      throw error
    }
  }

  // Get all products
  async getProducts(): Promise<ApiResponse<Product[]>> {
    return this.request<Product[]>('/api/urunler/')
  }

  // Create new product
  async createProduct(product: Omit<Product, 'id' | 'olusturma_tarihi' | 'guncelleme_tarihi'>): Promise<ApiResponse<Product>> {
    return this.request<Product>('/api/urunler/', {
      method: 'POST',
      body: JSON.stringify(product),
    })
  }

  // Update product
  async updateProduct(id: number, product: Partial<Product>): Promise<ApiResponse<Product>> {
    return this.request<Product>(`/api/urunler/${id}/`, {
      method: 'PUT',
      body: JSON.stringify(product),
    })
  }

  // Delete product
  async deleteProduct(id: number): Promise<ApiResponse<void>> {
    return this.request<void>(`/api/urunler/${id}/`, {
      method: 'DELETE',
    })
  }
}

export const apiService = new ApiService()
