import api from './api'

export interface Session {
  id: string
  createdAt: Date
  updatedAt: Date
  userId: string
  expiresAt: Date
  token: string
  ipAddress?: string | null | undefined
  userAgent?: string | null | undefined
}

export interface User {
  id: string
  createdAt: Date
  updatedAt: Date
  email: string
  emailVerified: boolean
  name: string
  image?: string | null | undefined
  country: string
}

export const authService = {
  async signUpEmail(input: {
    email: string
    password: string
    name: string
    country: string
  }) {
    const { data } = await api.post<{ token: string | null; user: User }>(
      '/auth/sign-up/email',
      input
    )
    return data
  },
  async signInEmail(input: { email: string; password: string }) {
    const { data } = await api.post<{
      redirect: boolean
      token: string
      url?: string | undefined
      user: User
    }>('/auth/sign-in/email', input)
    return data
  },
  async updateUser(name: string, image?: string) {
    const { data } = await api.post<{ status: boolean }>('/auth/update-user', {
      name,
      image
    })
    return data
  },
  async getSession() {
    const { data } = await api.get<{ session: Session; user: User }>(
      '/auth/get-session'
    )
    return data
  },
  async signOut() {
    const { data } = await api.post<{ success: boolean }>('/auth/sign-out')
    return data
  },
  async listSessions() {
    const { data } = await api.get<Session[]>('/auth/list-sessions')
    return data
  },
  async revokeOtherSessions() {
    const { data } = await api.post<{ success: boolean }>(
      '/auth/revoke-other-sessions'
    )
    return data
  },
  async deleteUser() {
    const { data } = await api.post<{
      success: boolean
      message: string
    }>('/auth/delete-user')
    return data
  }
}
