'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../../lib/supabase'

type Todo = { id: number; title: string; is_complete: boolean }

export default function HomePage() {
  const router = useRouter()
  const [todos, setTodos] = useState<Todo[]>([])
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all')

  async function loadTodos() {
    const { data, error } = await supabase
      .from('todos')
      .select('id, title, is_complete')
      .order('created_at', { ascending: false })

    if (error) setMessage(error.message)
    else setTodos(data)
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) router.push('/login')
      else loadTodos()
    })
  }, [router])

  // Shows any error, otherwise refreshes the list
  async function refresh(error: { message: string } | null) {
    setMessage(error?.message ?? '')
    if (!error) await loadTodos()
  }

  async function addTodo() {
    if (!title.trim()) return
    const { error } = await supabase.from('todos').insert({ title: title.trim() })
    if (!error) setTitle('')
    await refresh(error)
  }

  async function toggleTodo(todo: Todo) {
    const { error } = await supabase
      .from('todos')
      .update({ is_complete: !todo.is_complete })
      .eq('id', todo.id)
    await refresh(error)
  }

    async function editTodo(todo: Todo) {
    const newTitle = window.prompt('Edit todo', todo.title)?.trim()
    if (!newTitle) return
    const { error } = await supabase
      .from('todos')
      .update({ title: newTitle })
      .eq('id', todo.id)
    await refresh(error)
  }

  async function deleteTodo(id: number) {
    const { error } = await supabase.from('todos').delete().eq('id', id)
    await refresh(error)
  }

  async function logout() {
    await supabase.auth.signOut()
    router.push('/login')
  }
  const visibleTodos = todos.filter((todo) => {
    if (filter === 'active') return !todo.is_complete
    if (filter === 'completed') return todo.is_complete
    return true
  })

  return (
    <main className="mx-auto mt-10 flex max-w-md flex-col gap-4 p-4">
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">My Todos</h1>
        <button className="rounded border px-3" onClick={logout}>Log out</button>
      </div>

      <div className="flex gap-2">
        <input
          className="flex-1 rounded border p-2"
          placeholder="New todo"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTodo()}
        />
        <button className="rounded bg-blue-600 px-4 text-white" onClick={addTodo}>Add</button>
      </div>

      {message && <p className="text-red-600">{message}</p>}

      <div className="flex gap-2">
        {(['all', 'active', 'completed'] as const).map((f) => (
          <button
            key={f}
            className={`rounded border px-3 py-1 capitalize ${filter === f ? 'bg-blue-600 text-white' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <ul className="flex flex-col gap-2">
        {visibleTodos.map((todo) => (
          <li key={todo.id} className="flex items-center gap-2 rounded border p-2">
            <input type="checkbox" checked={todo.is_complete} onChange={() => toggleTodo(todo)} />
            <span className={`flex-1 ${todo.is_complete ? 'line-through opacity-50' : ''}`}>
              {todo.title}
            </span>
            <button className="text-blue-600" onClick={() => editTodo(todo)}>Edit</button>
            <button className="text-red-600" onClick={() => deleteTodo(todo.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  )
}