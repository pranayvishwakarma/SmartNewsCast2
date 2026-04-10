import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Radio, LogOut, User, MessageSquare, Zap, TrendingUp,
  ArrowRight, RefreshCw, Clock, ExternalLink, Sparkles
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'

const CATEGORY_META = {
  Politics:      { emoji: '🏛️', color: 'text-amber-300',  bg: 'bg-amber-500/10 border-amber-500/20' },
  Technology:    { emoji: '💻', color: 'text-sky-300',    bg: 'bg-sky-500/10 border-sky-500/20' },
  Sports:        { emoji: '🏏', color: 'text-emerald-300',bg: 'bg-emerald-500/10 border-emerald-500/20' },
  Business:      { emoji: '📈', color: 'text-violet-300', bg: 'bg-violet-500/10 border-violet-500/20' },
  Science:       { emoji: '🔬', color: 'text-cyan-300',   bg: 'bg-cyan-500/10 border-cyan-500/20' },
  Entertainment: { emoji: '🎬', color: 'text-pink-300',   bg: 'bg-pink-500/10 border-pink-500/20' },
  Health:        { emoji: '🩺', color: 'text-green-300',  bg: 'bg-green-500/10 border-green-500/20' },
  Education:     { emoji: '🎓', color: 'text-blue-300',   bg: 'bg-blue-500/10 border-blue-500/20' },
  International: { emoji: '🌍', color: 'text-orange-300', bg: 'bg-orange-500/10 border-orange-500/20' },
  General:       { emoji: '📰', color: 'text-gray-300',   bg: 'bg-gray-500/10 border-gray-500/20' },
}
const getMeta = (cat) => CATEGORY_META[cat] || { emoji: '📌', color: 'text-saffron-300', bg: 'bg-saffron-500/10 border-saffron-500/20' }

function timeAgo(dateStr) {
  if (!dateStr) return ''
  try {
    const d = new Date(dateStr)
    const diffMin = Math.floor((Date.now() - d) / 60000)
    if (diffMin < 1) return 'just now'
    if (diffMin < 60) return `${diffMin}m ago`
    if (diffMin < 1440) return `${Math.floor(diffMin / 60)}h ago`
    return `${Math.floor(diffMin / 1440)}d ago`
  } catch { return '' }
}

function GreetingTime() {
  const hour = new Date().getHours()
  if (hour < 12) return '🌅 Good morning'
  if (hour < 17) return '☀️ Good afternoon'
  if (hour < 21) return '🌆 Good evening'
  return '🌙 Good night'
}

export default function HomePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [breaking, setBreaking]     = useState([])
  const [categories, setCategories] = useState([])
  const [loadingBreaking, setLoadingBreaking] = useState(true)
  const [loadingCats, setLoadingCats]         = useState(true)
  const [refreshing, setRefreshing]           = useState(false)

  const fetchData = async () => {
    setRefreshing(true)
    try {
      const [bRes, cRes] = await Promise.allSettled([
        api.get('/get-breaking-news?limit=6'),
        api.get('/get-categories'),
      ])
      if (bRes.status === 'fulfilled') setBreaking(bRes.value.data?.articles || [])
      if (cRes.status === 'fulfilled') setCategories(cRes.value.data?.categories || [])
    } catch {}
    setLoadingBreaking(false)
    setLoadingCats(false)
    setRefreshing(false)
  }

  useEffect(() => { fetchData() }, [])

  // Navigate to chat with an optional auto-send message
  const goToChat = (initialMessage = null) => {
    if (initialMessage) {
      navigate('/chat', { state: { initialMessage } })
    } else {
      navigate('/chat')
    }
  }

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="min-h-screen flex flex-col bg-ink-950">

      {/* ── TOP NAV ── */}
      <header className="glass border-b border-white/5 px-4 sm:px-6 py-4 flex items-center gap-3 sticky top-0 z-20">
        <div className="w-9 h-9 rounded-xl bg-saffron-500/15 border border-saffron-500/25 flex items-center justify-center flex-shrink-0 animate-glow-pulse">
          <Radio size={15} className="text-saffron-400" />
        </div>
        <div className="flex-1 min-w-0">
          <span className="font-display font-bold text-white text-sm">Smart News Cast</span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="live-dot" />
            <span className="text-xs text-gray-600 font-mono">India · Live</span>
          </div>
        </div>

        {/* User */}
        <div className="hidden sm:flex items-center gap-2 glass-light px-3 py-1.5 rounded-xl">
          <User size={12} className="text-gray-500" />
          <span className="text-xs text-gray-300 font-medium font-display">{user?.username}</span>
        </div>

        <button onClick={fetchData} title="Refresh" disabled={refreshing}
          className="w-8 h-8 rounded-lg glass-light hover:bg-white/5 flex items-center justify-center transition-all">
          <RefreshCw size={13} className={`text-gray-500 ${refreshing ? 'animate-spin' : 'hover:text-gray-300'} transition-colors`} />
        </button>
        <button onClick={handleLogout} title="Sign out"
          className="w-8 h-8 rounded-lg glass-light hover:bg-ruby-500/10 flex items-center justify-center transition-all">
          <LogOut size={13} className="text-gray-500 hover:text-ruby-400 transition-colors" />
        </button>
      </header>

      {/* ── MAIN CONTENT ── */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-10">

        {/* ── GREETING ── */}
        <div className="animate-fade-up">
          <p className="text-sm text-gray-500 font-display mb-1"><GreetingTime />, {user?.username}</p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white leading-tight">
            What's happening<br />
            <span className="text-gradient">in India today?</span>
          </h1>
        </div>

        {/* ── CHATBOT CTA ── */}
        <section className="animate-fade-up" style={{ animationDelay: '0.05s' }}>
          <button
            onClick={() => goToChat()}
            className="group w-full glass-saffron rounded-3xl p-7 sm:p-8 text-left
                       hover:border-saffron-500/40 transition-all duration-300
                       hover:shadow-[0_8px_48px_rgba(255,149,0,0.15)] hover:-translate-y-0.5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-11 h-11 rounded-2xl bg-saffron-500/20 border border-saffron-500/30 flex items-center justify-center">
                    <MessageSquare size={20} className="text-saffron-400" />
                  </div>
                  <div>
                    <p className="text-xs font-mono text-saffron-400/70 uppercase tracking-widest">AI News Assistant</p>
                    <h2 className="font-display font-bold text-white text-lg leading-tight">Open News Chatbot</h2>
                  </div>
                </div>
                <p className="text-sm text-gray-400 leading-relaxed max-w-md">
                  Chat with your AI news companion — pick categories, get live summaries, and listen to audio briefings in Indian English.
                </p>
              </div>
              <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-saffron-500 group-hover:bg-saffron-400
                              flex items-center justify-center transition-all group-hover:scale-110 self-center">
                <ArrowRight size={18} className="text-ink-950 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>

            {/* Category pills preview */}
            {categories.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-5 pt-5 border-t border-saffron-500/15">
                {categories.slice(0, 6).map(cat => {
                  const m = getMeta(cat)
                  return (
                    <span key={cat} onClick={e => { e.stopPropagation(); goToChat(cat.toLowerCase()) }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium border
                                  ${m.bg} ${m.color} cursor-pointer hover:scale-105 transition-transform`}>
                      {m.emoji} {cat}
                    </span>
                  )
                })}
                {categories.length > 6 && (
                  <span className="inline-flex items-center px-3 py-1 rounded-xl text-xs text-gray-500 glass-light border border-white/8">
                    +{categories.length - 6} more
                  </span>
                )}
              </div>
            )}
          </button>
        </section>

        {/* ── BREAKING NEWS ── */}
        <section className="animate-fade-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <Zap size={16} className="text-ruby-400" />
              <h2 className="font-display font-bold text-white text-lg">Breaking News</h2>
              <span className="live-dot" />
            </div>
            <button onClick={() => goToChat('breaking')}
              className="text-xs text-ruby-400 hover:text-ruby-300 font-medium font-display flex items-center gap-1 transition-colors">
              Full briefing <ArrowRight size={11} />
            </button>
          </div>

          {loadingBreaking ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="skeleton h-20 rounded-2xl" />
              ))}
            </div>
          ) : breaking.length === 0 ? (
            <div className="glass p-8 rounded-2xl text-center text-gray-600 text-sm">
              No breaking news right now — check back soon.
            </div>
          ) : (
            <div className="space-y-3">
              {breaking.map((item, i) => (
                <BreakingCard
                  key={i}
                  item={item}
                  index={i}
                  onChatClick={() => goToChat(`breaking`)}
                />
              ))}
            </div>
          )}
        </section>

        {/* ── QUICK CATEGORY LAUNCHERS ── */}
        {categories.length > 0 && (
          <section className="animate-fade-up" style={{ animationDelay: '0.15s' }}>
            <div className="flex items-center gap-2.5 mb-4">
              <Sparkles size={16} className="text-saffron-400" />
              <h2 className="font-display font-bold text-white text-lg">Browse by Category</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {categories.map((cat, i) => {
                const m = getMeta(cat)
                return (
                  <button key={cat} onClick={() => goToChat(cat.toLowerCase())}
                    style={{ animationDelay: `${0.15 + i * 0.04}s` }}
                    className={`group glass-light border rounded-2xl p-4 text-left hover:-translate-y-0.5
                               transition-all duration-200 animate-fade-in ${m.bg}`}>
                    <span className="text-2xl mb-2 block">{m.emoji}</span>
                    <span className={`text-sm font-semibold font-display ${m.color}`}>{cat}</span>
                    <ArrowRight size={12} className="text-gray-600 group-hover:text-gray-400 group-hover:translate-x-1 transition-all mt-1" />
                  </button>
                )
              })}
            </div>
          </section>
        )}

        {/* Footer spacer */}
        <div className="h-6" />
      </main>
    </div>
  )
}

function BreakingCard({ item, index, onChatClick }) {
  return (
    <div
      className="news-card p-4 cursor-pointer group animate-fade-up"
      style={{ animationDelay: `${index * 0.07}s` }}
      onClick={onChatClick}
      title="Click to open audio briefing in chatbot"
    >
      <div className="flex gap-3 items-start">
        {/* Priority indicator */}
        <div className="flex-shrink-0 mt-1">
          <div className="w-2 h-2 rounded-full bg-ruby-400" style={{ animation: 'livePulse 1.5s ease infinite' }} />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white leading-snug group-hover:text-saffron-300 transition-colors line-clamp-2 mb-1.5">
            {item.title}
          </p>
          {item.brief && (
            <p className="text-xs text-gray-500 leading-relaxed line-clamp-1 mb-2">{item.brief}</p>
          )}
          <div className="flex items-center gap-3">
            {item.source && (
              <span className="text-xs text-gray-600 font-mono">{item.source}</span>
            )}
            {item.published && (
              <span className="text-xs text-gray-700 flex items-center gap-1">
                <Clock size={9} />{timeAgo(item.published)}
              </span>
            )}
            <span className="ml-auto text-xs text-saffron-500/60 group-hover:text-saffron-400 transition-colors flex items-center gap-1 font-medium">
              <Radio size={10} /> Hear this
            </span>
          </div>
        </div>

        {/* Thumbnail */}
        {item.image_url && (
          <div className="flex-shrink-0 w-14 h-12 rounded-xl overflow-hidden bg-ink-700">
            <img src={item.image_url} alt="" className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity"
              onError={e => { e.target.style.display = 'none' }} />
          </div>
        )}
      </div>
    </div>
  )
}
