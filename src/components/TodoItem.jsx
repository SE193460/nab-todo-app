import { useState } from 'react'
import './TodoItem.css'

export default function TodoItem({ todo, onToggle, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [editText, setEditText] = useState(todo.title)

  function handleSave() {
    if (!editText.trim()) return
    onUpdate(todo.id, editText.trim())
    setEditing(false)
  }

  function handleCancel() {
    setEditText(todo.title)
    setEditing(false)
  }

  return (
    <div className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      <input
        type="checkbox"
        className="todo-checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
      />
      <div className="todo-content">
        {editing ? (
          <input
            className="todo-edit-input"
            value={editText}
            onChange={e => setEditText(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') handleSave()
              if (e.key === 'Escape') handleCancel()
            }}
            autoFocus
          />
        ) : (
          <span className="todo-title">{todo.title}</span>
        )}
      </div>
      <div className="todo-actions">
        {editing ? (
          <>
            <button className="todo-btn save" onClick={handleSave}>Save</button>
            <button className="todo-btn cancel" onClick={handleCancel}>Cancel</button>
          </>
        ) : (
          <>
            <button className="todo-btn edit" onClick={() => setEditing(true)}>Edit</button>
            <button className="todo-btn delete" onClick={() => onDelete(todo.id)}>Delete</button>
          </>
        )}
      </div>
    </div>
  )
}
