import { useEffect, useState } from 'react'
import { Zap, ExternalLink } from 'lucide-react'
import api from '../utils/api'

export default function BreakingNewsBanner() {
  const [headlines, setHeadlines] = useState([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    api.get('/get-breaking-news?limit=8')
      .then(res => {
        const items = res.data?.articles || []
        setHeadlines(items.slice(0, 8))
        setLoaded(true)
      })
      .catch(() => setLoaded(true))
  }, [])

  if (!loaded || headlines.length === 0) return null

  const tickerText = headlines.map(h => `${h.title}  ·  `).join('')

  return (
    <div className="glass border-b border-ruby-500/15 bg-ruby-500/5 flex items-center gap-0 overflow-hidden">
      {/* Label */}
      <div className="flex items-center gap-2 px-4 py-2.5 flex-shrink-0 border-r border-ruby-500/20">
        <Zap size={12} className="text-ruby-400" />
        <span className="text-xs font-mono font-bold text-ruby-400 uppercase tracking-widest whitespace-nowrap">Breaking</span>
        <span className="live-dot" />
      </div>

      {/* Scrolling ticker */}
      <div className="ticker-wrapper flex-1 py-2.5 px-3">
        <span className="ticker-content text-xs text-gray-300 font-medium">
          {tickerText}{tickerText}
        </span>
      </div>
    </div>
  )
}
