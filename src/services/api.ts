// Use environment variable for API base URL, fallback to localhost for development
const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:3000/api/v1'

class ApiService {
  private baseURL: string
  private token: string | null = null

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL
    this.token = localStorage.getItem('anihan_token')
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseURL}${endpoint}`
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...options.headers,
      },
      ...options,
    }

    try {
      const response = await fetch(url, config)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Request failed')
      }

      return data
    } catch (error) {
      console.error('API Request failed:', error)
      throw error
    }
  }

  // Authentication methods
  async login(email: string, password: string) {
    const response = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })

    if (response.success && response.data.token) {
      this.token = response.data.token
      localStorage.setItem('anihan_token', this.token!)
      localStorage.setItem('anihan_user', JSON.stringify(response.data.user))
    }

    return response
  }

  async register(userData: any, file?: File) {
    const formData = new FormData()
    
    // Add all user data to FormData
    Object.keys(userData).forEach(key => {
      formData.append(key, userData[key])
    })
    
    // Add file if provided
    if (file) {
      formData.append('business_license', file)
    }

    const response = await fetch(`${this.baseURL}/auth/register`, {
      method: 'POST',
      headers: {
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
      body: formData,
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Request failed')
    }

    if (data.success && data.data.token) {
      this.token = data.data.token
      localStorage.setItem('anihan_token', this.token!)
      localStorage.setItem('anihan_user', JSON.stringify(data.data.user))
    }

    return data
  }

  async logout() {
    try {
      await this.request('/auth/logout', {
        method: 'POST',
      })
    } catch (error) {
      console.error('Logout API call failed:', error)
    } finally {
      this.token = null
      localStorage.removeItem('anihan_token')
      localStorage.removeItem('anihan_user')
    }
  }

  async getCurrentUser() {
    return await this.request('/auth/me')
  }

  async updateProfile(updates: any) {
    const response = await this.request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    })

    if (response.success && response.data.user) {
      localStorage.setItem('anihan_user', JSON.stringify(response.data.user))
    }

    return response
  }

  // Admin methods
  async getAllUsers() {
    return await this.request('/auth/users')
  }

  async updateUserStatus(userId: string, statusData: any) {
    return await this.request(`/auth/users/${userId}/status`, {
      method: 'PUT',
      body: JSON.stringify(statusData),
    })
  }

  async updateUser(userId: string, userData: any, profilePhoto?: File) {
    const formData = new FormData()
    
    // Add all user data to FormData
    Object.keys(userData).forEach(key => {
      formData.append(key, userData[key])
    })
    
    // Add profile photo if provided
    if (profilePhoto) {
      formData.append('profile_photo', profilePhoto)
    }

    const response = await fetch(`${this.baseURL}/auth/users/${userId}`, {
      method: 'PUT',
      headers: {
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
      body: formData,
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Request failed')
    }

    return data
  }

  async deleteUser(userId: string) {
    return await this.request(`/auth/users/${userId}`, {
      method: 'DELETE',
    })
  }

  // Health check
  async healthCheck() {
    return await this.request('/health')
  }

  // Token management
  setToken(token: string) {
    this.token = token
    localStorage.setItem('anihan_token', token)
  }

  getToken() {
    return this.token
  }

  clearToken() {
    this.token = null
    localStorage.removeItem('anihan_token')
  }
}

export const apiService = new ApiService()
export default apiService
