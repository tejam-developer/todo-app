'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../../../lib/supabase'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleAuth(mode: 'login' | 'signup') {
    setLoading(true)
    setMessage('')

    const { error } =
      mode === 'login'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password })

    setLoading(false)
    if (error) setMessage(error.message)
    else router.push('/')
  }

  return (
    <main className="mx-auto mt-20 flex max-w-sm flex-col gap-3 p-4">
      <h1 className="text-2xl font-bold">Todo App</h1>
      <input
        className="rounded border p-2"
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        className="rounded border p-2"
        type="password"
        placeholder="Password (min 6 characters)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button
        className="rounded bg-blue-600 p-2 text-white disabled:opacity-50"
        disabled={loading}
        onClick={() => handleAuth('login')}
      >
        Log in
      </button>
      <button
        className="rounded border p-2 disabled:opacity-50"
        disabled={loading}
        onClick={() => handleAuth('signup')}
      >
        Sign up
      </button>
      {message && <p className="text-red-600">{message}</p>}
    </main>
  )
}