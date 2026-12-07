import { defineStore } from 'pinia'
import type { AuthUser, UserRole } from '#shared/domain/types'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as AuthUser | null,
    checked: false,
    loading: false
  }),

  getters: {
    isAuthenticated: (state): boolean => Boolean(state.user),
    role: (state): UserRole | null => state.user?.role ?? null
  },

  actions: {
    hasRole(roles: UserRole[]): boolean {
      return Boolean(this.user && roles.includes(this.user.role))
    },

    async fetchMe() {
      this.loading = true
      try {
        const res = await $fetch<{ user: AuthUser | null }>('/api/auth/me')
        this.user = res.user
      } catch {
        this.user = null
      } finally {
        this.checked = true
        this.loading = false
      }
      return this.user
    },

    async login(email: string, password: string) {
      this.loading = true
      try {
        const res = await $fetch<{ user: AuthUser }>('/api/auth/session', {
          method: 'POST',
          body: { email, password }
        })
        this.user = res.user
        this.checked = true
        return res.user
      } finally {
        this.loading = false
      }
    },

    async logout() {
      try {
        await $fetch('/api/auth/logout', { method: 'POST' })
      } finally {
        this.user = null
        this.checked = true
      }
    }
  }
})
