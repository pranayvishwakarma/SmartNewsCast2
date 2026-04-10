import { useState, useCallback, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Radio, LogOut, RotateCcw, User, Home } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import ChatWindow from '../components/ChatWindow'
import BreakingNewsBanner from '../components/BreakingNewsBanner'

let msgId = 0
const nextId = () => ++msgId
const getTime = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

const WELCOME_MSG = () => ({
  id: nextId(),
  role: 'bot',
  type: 'welcome',
  text: '👋 **Welcome to Smart News Cast!**\n\nYour AI-powered Indian news companion — live, categorised, and read aloud.\n\nType **start** or **news** to begin, or select a category.',
  showCategories: false,
  showExit: false,
  time: getTime(),
})

export default function ChatPage() {
  const { user, logout } = useAuth()
  const navigate  = useNavigate()
  const location  = useLocation()

  const [messages,  setMessages]  = useState(() => [WELCOME_MSG()])
  const [sessionId, setSessionId] = useState(null)
  const [loading,   setLoading]   = useState(false)
  const [ended,     setEnded]     = useState(false)
  const [online,    setOnline]    = useState(true)

  const didAutoSend = useRef(false)
  useEffect(() => {
    const initial = location.state?.initialMessage
    if (initial && !didAutoSend.current) {
      didAutoSend.current = true
      setTimeout(() => handleSendRef.current(initial), 350)
    }
  }, []) // eslint-disable-line

  // Use a ref so the effect above can call the latest handleSend
  const handleSendRef = useRef(null)

  const handleSend = useCallback(async (text) => {
    if (loading || ended) return

    if (['exit', 'quit', 'bye', 'goodbye', 'back'].includes(text.trim().toLowerCase())) {
      navigate('/home')
      return
    }

    setMessages(prev => [...prev, { id: nextId(), role: 'user', type: 'user', text, time: getTime() }])
    const typingId = nextId()
    setMessages(prev => [...prev, { id: typingId, role: 'bot', type: 'typing' }])
    setLoading(true)

    try {
      const res = await api.post('/chat', { message: text, session_id: sessionId })
      const d = res.data
      setSessionId(d.session_id)
      setOnline(true)

      setMessages(prev => {
        const filtered = prev.filter(m => m.id !== typingId)
        return [...filtered, {
          id: nextId(),
          role: 'bot',
          type: d.type,
          text: d.message,
          category: d.category || null,
          newsItems: d.news_items || [],
          audioUrl: d.audio_url || null,
          showCategories: d.show_categories,
          showExit: d.show_exit,
          categories: d.categories || [],
          time: getTime(),
        }]
      })

      if (d.type === 'goodbye') {
        setEnded(true)
        setTimeout(() => navigate('/home'), 1800)
      }
    } catch {
      setOnline(false)
      setMessages(prev => {
        const filtered = prev.filter(m => m.id !== typingId)
        return [...filtered, {
          id: nextId(),
          role: 'bot',
          type: 'error',
          text: '⚠️ Connection error. Check your internet and try again.',
          showCategories: false,
          showExit: false,
          time: getTime(),
        }]
      })
    } finally {
      setLoading(false)
    }
  }, [loading, ended, sessionId, navigate])

  handleSendRef.current = handleSend

  const handleReset = () => {
    setMessages([WELCOME_MSG()])
    setSessionId(null)
    setEnded(false)
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex flex-col bg-ink-950">
      <BreakingNewsBanner />

      <header className="glass border-b border-white/5 px-4 py-3 flex items-center gap-3 z-10 flex-shrink-0">
        <div className="w-9 h-9 rounded-xl bg-saffron-500/15 border border-saffron-500/25 flex items-center justify-center flex-shrink-0">
          <Radio size={15} className="text-saffron-400" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="font-display font-bold text-white text-sm">Smart News Cast</h1>
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${online ? 'bg-emerald-400' : 'bg-ruby-400'}`}
              style={{ animation: 'livePulse 1.5s ease infinite' }} />
          </div>
          <p className="text-xs text-gray-600 truncate font-mono">
            {online ? 'India · Live feeds · Neural audio' : 'Reconnecting…'}
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-2 glass-light px-3 py-1.5 rounded-xl">
          <User size={12} className="text-gray-500" />
          <span className="text-xs text-gray-300 font-medium font-display">{user?.username}</span>
        </div>

        <button onClick={() => navigate('/home')} title="Back to Home"
          className="w-8 h-8 rounded-lg glass-light hover:bg-saffron-500/10 flex items-center justify-center transition-colors">
          <Home size={14} className="text-gray-500 hover:text-saffron-400 transition-colors" />
        </button>
        <button onClick={handleReset} title="New session"
          className="w-8 h-8 rounded-lg glass-light hover:bg-white/5 flex items-center justify-center transition-colors">
          <RotateCcw size={14} className="text-gray-500 hover:text-gray-300 transition-colors" />
        </button>
        <button onClick={() => { logout(); navigate('/login') }} title="Sign out"
          className="w-8 h-8 rounded-lg glass-light hover:bg-ruby-500/10 flex items-center justify-center transition-colors">
          <LogOut size={14} className="text-gray-500 hover:text-ruby-400 transition-colors" />
        </button>
      </header>

      <main className="flex-1 flex flex-col overflow-hidden max-w-4xl w-full mx-auto">
        <ChatWindow
          messages={messages}
          loading={loading}
          ended={ended}
          onSend={handleSend}
          onCategorySelect={(cat) => handleSend(cat)}
          onExit={() => navigate('/home')}
        />
      </main>
    </div>
  )
}
