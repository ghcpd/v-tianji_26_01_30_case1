import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import { fetchUser } from '@/api/users'
import type { User } from '@/api/users'

type UserState = { user: User | null; loading: boolean; error: string | null }

const defaultState: UserState = { user: null, loading: false, error: null }

const UserContext = createContext<{
  user: User | null
  loading: boolean
  error: string | null
  loadUser: (id: number) => void
}>({ ...defaultState, loadUser: () => {} })

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadUser = useCallback((id: number) => {
    setLoading(true)
    setError(null)
    fetchUser(id)
      .then((arr) => setUser(arr[0] ?? null))
      .catch((e) => setError(e?.message ?? 'Failed'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <UserContext.Provider value={{ user, loading, error, loadUser }}>
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  return useContext(UserContext)
}
