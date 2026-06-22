import { useState, useEffect, useMemo } from 'react'
import TodoItem from './components/TodoItem'
import './App.css'

const API = 'https://jsonplaceholder.typicode.com/todos'

function getItemsPerPage() {
  const w = window.innerWidth
  if (w >= 1024) return 3
  if (w >= 768) return 2
  return 1
}

export default function App() {
  const [todos, setTodos] = useState([])
  const [newTitle, setNewTitle] = useState('')
  const [search, setSearch] = useState('')
  const [itemsPerPage, setItemsPerPage] = useState(getItemsPerPage)
  const [fetchError, setFetchError] = useState(false)

  useEffect(() => {
    fetch(API)
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch')
        return res.json()
      })
      .then(data => setTodos(data.slice(0, 20)))
      .catch(() => setFetchError(true))
  }, [])

  useEffect(() => {
    function handleResize() {
      setItemsPerPage(getItemsPerPage())
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const filtered = useMemo(() => {
    if (!search.trim()) return todos
    return todos.filter(todo =>
      todo.title.toLowerCase().includes(search.toLowerCase())
    )
  }, [todos, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage))
  const [page, setPage] = useState(1)

  const safePage = Math.min(page, totalPages)

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [totalPages])

  function goToPage(p) {
    setPage(Math.max(1, Math.min(p, totalPages)))
  }

  const paginated = filtered.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage
  )

  const nextId = useMemo(() => {
    return todos.length > 0 ? Math.max(...todos.map(t => t.id)) + 1 : 1
  }, [todos])

  function handleAdd() {
    if (!newTitle.trim()) return
    setTodos(prev => [
      { id: nextId, title: newTitle.trim(), completed: false, userId: 1 },
      ...prev,
    ])
    setNewTitle('')
    goToPage(1)
  }

  function handleToggle(id) {
    setTodos(prev =>
      prev.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    )
  }

  function handleUpdate(id, title) {
    setTodos(prev =>
      prev.map(todo =>
        todo.id === id ? { ...todo, title } : todo
      )
    )
  }

  function handleDelete(id) {
    setTodos(prev => prev.filter(todo => todo.id !== id))
  }

  if (fetchError) {
    return <div className="app"><p className="error-msg">Failed to load todos. Check your connection.</p></div>
  }

  return (
    <div className="app">
      <div className="container">
        <h1 className="title">Todo List</h1>

        <div className="add-form">
          <input
            className="input"
            placeholder="Add a new todo..."
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleAdd() }}
          />
          <button className="btn primary" onClick={handleAdd}>Add</button>
        </div>

        <input
          className="input search"
          placeholder="Search by title..."
          value={search}
          onChange={e => { setSearch(e.target.value); goToPage(1) }}
        />

        <div className="todo-grid">
          {paginated.length > 0 ? (
            paginated.map(todo => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={handleToggle}
                onUpdate={handleUpdate}
                onDelete={handleDelete}
              />
            ))
          ) : (
            <p className="empty-state">
              {search ? 'No todos match your search.' : 'No todos yet. Add one above!'}
            </p>
          )}
        </div>

        <div className="pagination">
          <button
            className="btn page"
            disabled={safePage <= 1}
            onClick={() => goToPage(safePage - 1)}
          >
            Prev
          </button>
          <span className="page-info">
            Page {safePage} of {totalPages} ({filtered.length} items)
          </span>
          <button
            className="btn page"
            disabled={safePage >= totalPages}
            onClick={() => goToPage(safePage + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}
