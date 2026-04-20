import { useState, useEffect } from 'react'
import './App.css'

// Mock data
const mockCompanies = [
  { id: 1, name: 'TechCorp' },
  { id: 2, name: 'DataSys' },
  { id: 3, name: 'CloudNet' },
  { id: 4, name: 'InfoTech' },
]

const mockComputers = {
  1: [{ id: 1, name: 'PC-001', status: 'online' }, { id: 2, name: 'PC-002', status: 'offline' }],
  2: [{ id: 3, name: 'SRV-001', status: 'online' }, { id: 4, name: 'SRV-002', status: 'online' }],
  3: [{ id: 5, name: 'CLD-001', status: 'online' }],
  4: [{ id: 6, name: 'INF-001', status: 'offline' }, { id: 7, name: 'INF-002', status: 'online' }],
}

const mockMessages = {
  1: [
    { id: 1, text: 'Hello, need help with network setup', sender: 'computer', time: '10:00' },
    { id: 2, text: 'Sure, what seems to be the issue?', sender: 'user', time: '10:05' },
  ],
  2: [
    { id: 1, text: 'Server maintenance scheduled', sender: 'computer', time: '09:00' },
  ],
}

function LoginPage({ onLogin }) {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (login === 'admin' && password === 'admin') {
      onLogin()
    } else {
      setError('Неверный логин или пароль')
    }
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>Авторизация</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="login">Логин</label>
            <input
              type="text"
              id="login"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              placeholder="Введите логин"
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Пароль</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите пароль"
            />
          </div>
          {error && <p className="error">{error}</p>}
          <button type="submit" className="btn-primary">Войти</button>
        </form>
        <p className="hint">Тестовые данные: admin / admin</p>
      </div>
    </div>
  )
}

function Header({ theme, toggleTheme, activeMenu, setActiveMenu }) {
  const menuItems = ['Чат', 'Заявки', 'База знаний', 'Настройки']

  return (
    <header className="header">
      <nav className="nav">
        {menuItems.map((item) => (
          <button
            key={item}
            className={`nav-item ${activeMenu === item ? 'active' : ''}`}
            onClick={() => setActiveMenu(item)}
          >
            {item}
          </button>
        ))}
      </nav>
      <button className="theme-toggle" onClick={toggleTheme} title="Переключить тему">
        {theme === 'light' ? '🌙' : '☀️'}
      </button>
    </header>
  )
}

function CompaniesPanel({ companies, selectedCompany, onSelectCompany }) {
  return (
    <div className="panel companies-panel">
      <h2>Компании</h2>
      <ul className="list">
        {companies.map((company) => (
          <li
            key={company.id}
            className={`list-item ${selectedCompany?.id === company.id ? 'selected' : ''}`}
            onClick={() => onSelectCompany(company)}
          >
            {company.name}
          </li>
        ))}
      </ul>
    </div>
  )
}

function ComputersPanel({ computers, selectedComputer, onSelectComputer }) {
  if (!computers || computers.length === 0) {
    return (
      <div className="panel computers-panel">
        <h2>Компьютеры</h2>
        <p className="empty-message">Выберите компанию</p>
      </div>
    )
  }

  return (
    <div className="panel computers-panel">
      <h2>Компьютеры</h2>
      <ul className="list">
        {computers.map((computer) => (
          <li
            key={computer.id}
            className={`list-item ${selectedComputer?.id === computer.id ? 'selected' : ''}`}
            onClick={() => onSelectComputer(computer)}
          >
            <span className="computer-name">{computer.name}</span>
            <span className={`status ${computer.status}`}>{computer.status === 'online' ? '●' : '○'}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ChatPanel({ selectedComputer, messages, onSendMessage }) {
  const [newMessage, setNewMessage] = useState('')
  const [localMessages, setLocalMessages] = useState(messages || [])

  useEffect(() => {
    setLocalMessages(messages || [])
  }, [messages])

  const handleSend = (e) => {
    e.preventDefault()
    if (newMessage.trim()) {
      const message = {
        id: Date.now(),
        text: newMessage,
        sender: 'user',
        time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
      }
      setLocalMessages([...localMessages, message])
      onSendMessage(selectedComputer.id, message)
      setNewMessage('')
    }
  }

  if (!selectedComputer) {
    return (
      <div className="panel chat-panel">
        <h2>Чат</h2>
        <p className="empty-message">Выберите компьютер для начала переписки</p>
      </div>
    )
  }

  return (
    <div className="panel chat-panel">
      <h2>Чат с {selectedComputer.name}</h2>
      <div className="messages-container">
        <div className="messages">
          {localMessages.map((msg) => (
            <div key={msg.id} className={`message ${msg.sender}`}>
              <div className="message-bubble">{msg.text}</div>
              <span className="message-time">{msg.time}</span>
            </div>
          ))}
        </div>
      </div>
      <form className="message-form" onSubmit={handleSend}>
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Введите сообщение..."
        />
        <button type="submit" className="btn-primary">Отправить</button>
      </form>
    </div>
  )
}

function MainContent({ activeMenu }) {
  const [selectedCompany, setSelectedCompany] = useState(null)
  const [selectedComputer, setSelectedComputer] = useState(null)
  const [messagesByComputer, setMessagesByComputer] = useState(mockMessages)

  const handleSelectCompany = (company) => {
    setSelectedCompany(company)
    setSelectedComputer(null)
  }

  const handleSelectComputer = (computer) => {
    setSelectedComputer(computer)
  }

  const handleSendMessage = (computerId, message) => {
    setMessagesByComputer((prev) => ({
      ...prev,
      [computerId]: [...(prev[computerId] || []), message],
    }))
  }

  if (activeMenu !== 'Чат') {
    return (
      <div className="placeholder-content">
        <h2>{activeMenu}</h2>
        <p>Раздел в разработке</p>
      </div>
    )
  }

  return (
    <div className="main-content">
      <CompaniesPanel
        companies={mockCompanies}
        selectedCompany={selectedCompany}
        onSelectCompany={handleSelectCompany}
      />
      <ComputersPanel
        computers={selectedCompany ? mockComputers[selectedCompany.id] : []}
        selectedComputer={selectedComputer}
        onSelectComputer={handleSelectComputer}
      />
      <ChatPanel
        selectedComputer={selectedComputer}
        messages={selectedComputer ? messagesByComputer[selectedComputer.id] : []}
        onSendMessage={handleSendMessage}
      />
    </div>
  )
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [theme, setTheme] = useState('light')
  const [activeMenu, setActiveMenu] = useState('Чат')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light')
  }

  if (!isLoggedIn) {
    return <LoginPage onLogin={() => setIsLoggedIn(true)} />
  }

  return (
    <div className="app">
      <Header
        theme={theme}
        toggleTheme={toggleTheme}
        activeMenu={activeMenu}
        setActiveMenu={setActiveMenu}
      />
      <MainContent activeMenu={activeMenu} />
    </div>
  )
}

export default App
