import { useState, useEffect } from 'react'
import type { Task, FilterType } from './types'

function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('tasks')
    return saved ? JSON.parse(saved) : []
  })
  const [inputValue, setInputValue] = useState('')
  const [currentFilter, setCurrentFilter] = useState<FilterType>('all')

  // 保存任务到本地存储
  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks))
  }, [tasks])

  // 显示日期
  const formatDate = () => {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    }
    return new Date().toLocaleDateString('zh-CN', options)
  }

  // 转义 HTML 防止 XSS
  const escapeHtml = (text: string) => {
    const div = document.createElement('div')
    div.textContent = text
    return div.innerHTML
  }

  // 添加任务
  const addTask = () => {
    const text = inputValue.trim()
    if (text) {
      const newTask: Task = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
      }
      setTasks([newTask, ...tasks])
      setInputValue('')
    }
  }

  // 处理回车添加任务
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      addTask()
    }
  }

  // 切换任务状态
  const toggleTask = (id: number) => {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ))
  }

  // 删除任务
  const deleteTask = (id: number) => {
    setTasks(tasks.filter(task => task.id !== id))
  }

  // 清除已完成任务
  const clearCompleted = () => {
    setTasks(tasks.filter(task => !task.completed))
  }

  // 过滤任务
  const filteredTasks = tasks.filter(task => {
    if (currentFilter === 'active') return !task.completed
    if (currentFilter === 'completed') return task.completed
    return true
  })

  // 更新任务计数
  const activeCount = tasks.filter(t => !t.completed).length
  const totalCount = tasks.length

  return (
    <div className="container">
      <div className="header">
        <h1>📝 待办事项</h1>
        <p>{formatDate()}</p>
      </div>

      <div className="input-section">
        <div className="input-group">
          <input
            type="text"
            id="taskInput"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="添加新任务..."
            autoFocus
          />
          <button id="addBtn" onClick={addTask}>添加</button>
        </div>
      </div>

      <div className="filters">
        <button
          className={`filter-btn ${currentFilter === 'all' ? 'active' : ''}`}
          onClick={() => setCurrentFilter('all')}
        >
          全部
        </button>
        <button
          className={`filter-btn ${currentFilter === 'active' ? 'active' : ''}`}
          onClick={() => setCurrentFilter('active')}
        >
          进行中
        </button>
        <button
          className={`filter-btn ${currentFilter === 'completed' ? 'active' : ''}`}
          onClick={() => setCurrentFilter('completed')}
        >
          已完成
        </button>
      </div>

      <ul className="task-list">
        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
            </svg>
            <p>暂无任务</p>
          </div>
        ) : (
          filteredTasks.map(task => (
            <li
              key={task.id}
              className={`task-item ${task.completed ? 'completed' : ''}`}
            >
              <div
                className="checkbox"
                onClick={() => toggleTask(task.id)}
              />
              <span
                className="task-text"
                dangerouslySetInnerHTML={{ __html: escapeHtml(task.text) }}
              />
              <button
                className="delete-btn"
                onClick={() => deleteTask(task.id)}
              >
                ×
              </button>
            </li>
          ))
        )}
      </ul>

      <div className="footer">
        <span>{activeCount} 个进行中，{totalCount} 个总计</span>
        <button className="clear-btn" onClick={clearCompleted}>
          清除已完成
        </button>
      </div>
    </div>
  )
}

export default App
