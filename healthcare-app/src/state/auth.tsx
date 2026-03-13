import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { mockPatient } from '../data/mock'
import { createId } from '../lib/id'
import { readStorage, removeStorage, writeStorage } from '../lib/storage'
import type { PatientProfile } from '../types/models'

const AUTH_KEY = 'hc_auth_v1'

type AuthState = { patient: PatientProfile | null }

type LoginInput = { email: string; password: string }
type RegisterInput = { name: string; email: string; password: string }

interface AuthContextValue {
  patient: PatientProfile | null
  isAuthenticated: boolean
  login: (input: LoginInput) => Promise<void>
  register: (input: RegisterInput) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function loadInitialState(): AuthState {
  const stored = readStorage<AuthState>(AUTH_KEY)
  if (stored?.patient) return stored
  return { patient: null }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>(() => loadInitialState())

  const persist = useCallback((next: AuthState) => {
    setState(next)
    writeStorage<AuthState>(AUTH_KEY, next)
  }, [])

  const login = useCallback(async ({ email }: LoginInput) => {
    await new Promise((r) => setTimeout(r, 700))
    persist({
      patient: {
        ...mockPatient,
        email,
      },
    })
  }, [persist])

  const register = useCallback(
    async ({ name, email }: RegisterInput) => {
      await new Promise((r) => setTimeout(r, 900))
      persist({
        patient: {
          ...mockPatient,
          id: createId('pat'),
          name,
          email,
        },
      })
    },
    [persist],
  )

  const logout = useCallback(() => {
    removeStorage(AUTH_KEY)
    setState({ patient: null })
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      patient: state.patient,
      isAuthenticated: Boolean(state.patient),
      login,
      register,
      logout,
    }),
    [state.patient, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

