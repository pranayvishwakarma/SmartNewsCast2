import { ExternalLink, Radio, User, TrendingUp } from 'lucide-react'
import AudioPlayer from './AudioPlayer'
import CategoryButtons from './CategoryButtons'

const CATEGORY_META = {
  politics:      { label: 'Politics',      emoji: '🏛️', color: 'bg-amber-500/15 text-amber-300 border-amber-500/25' },
  technology:    { label: 'Technology',    emoji: '💻', color: 'bg-sky-500/15 text-sky-300 border-sky-500/25' },
  sports:        { label: 'Sports',        emoji: '🏏', color: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25' },
  business:      { label: 'Business',      emoji: '📈', color: 'bg-violet-500/15 text-violet-300 border-violet-500/25' },
  science:       { label: 'Science',       emoji: '🔬', color: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/25' },
  entertainment: { label: 'Entertainment', emoji: '🎬', color: 'bg-pink-500/15 text-pink-300 border-pink-500/25' },
  health:        { label: 'Health',        emoji: '🩺', color: 'bg-green-500/15 text-green-300 border-green-500/25' },
  education:     { label: 'Education',     emoji: '🎓', color: 'bg-blue-500/15 text-blue-300 border-blue-500/25' },
  international: { label: 'International', emoji: '🌍', color: 'bg-orange-500/15 text-orange-300 border-orange-500/25' },
  general:       { label: 'General',       emoji: '📰', color: 'bg-gray-500/15 text-gray-300 border-gray-500/25' },
  breaking:      { label: 'Breaking',      emoji: '⚡', color: 'bg-ruby-500/15 text-ruby-400 border-ruby-500/25' },
}

const getCatMeta = (cat) => cat
  ? (CATEGORY_META[cat.toLowerCase()] || { label: cat, emoji: '📌', color: 'bg-saffron-500/15 text-saffron-300 border-saffron-500/25' })
  : null

function formatText(text) {
  if (!text) return null
  return text.split('\n').map((line, i) => {
    if (!line.trim()) return <br key={i} />
    const parts = line.split(/(\*\*[^*]+\*\*)|(_[^_]+_)/)
    return (
      <p key={i} className="leading-relaxed">
        {parts.map((part, j) => {
          if (!part) return null
          if (part.startsWith('**') && part.endsWith('**'))
            return <strong key={j} className="font-semibold text-white">{part.slice(2, -2)}</strong>
          if (part.startsWith('_') && part.endsWith('_'))
            return <span key={j} className="text-gray-500 text-xs italic">{part.slice(1, -1)}</span>
          return part
        })}
      </p>
    )
  })
}

function ImportanceDots({ score = 5 }) {
  const filled = Math.round((score / 10) * 5)
  return (
    <div className="flex items-center gap-0.5" title={`Importance: ${score.toFixed(1)}/10`}>
      {[...Array(5)].map((_, i) => (
        <div key={i} className={`w-1 h-1 rounded-full ${i < filled ? 'bg-saffron-400' : 'bg-white/10'}`} />
      ))}
    </div>
  )
}

function NewsCard({ item, index }) {
  return (
    <a
      href={item.url || '#'}
      target="_blank"
      rel="noopener noreferrer"
      className="news-card group block p-4 animate-fade-up"
      style={{ animationDelay: `${index * 0.06}s` }}
    >
      <div className="flex gap-3">
        {/* Number badge */}
        <span className="flex-shrink-0 w-6 h-6 rounded-lg bg-saffron-500/15 border border-saffron-500/20
                         text-saffron-400 text-xs font-bold font-mono flex items-center justify-center mt-0.5">
          {index + 1}
        </span>

        <div className="flex-1 min-w-0">
          {/* Title */}
          <p className="text-sm font-semibold text-white leading-snug group-hover:text-saffron-300 transition-colors mb-1.5">
            {item.title}
          </p>

          {/* Brief */}
          {item.brief && (
            <p className="text-xs text-gray-400 leading-relaxed line-clamp-2 mb-2">
              {item.brief}
            </p>
          )}

          {/* Meta row */}
          <div className="flex items-center gap-3 flex-wrap">
            {item.source && (
              <span className="text-xs text-gray-600 flex items-center gap-1">
                {item.source}
                <ExternalLink size={9} className="opacity-0 group-hover:opacity-60 transition-opacity" />
              </span>
            )}
            {item.importance != null && <ImportanceDots score={item.importance} />}
            {item.published && (
              <span className="text-xs text-gray-700 font-mono">{item.published.slice(0, 16)}</span>
            )}
          </div>
        </div>

        {/* Image thumbnail */}
        {item.image_url && (
          <div className="flex-shrink-0 w-16 h-14 rounded-xl overflow-hidden bg-ink-700">
            <img src={item.image_url} alt="" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
              onError={e => { e.target.style.display = 'none' }} />
          </div>
        )}
      </div>
    </a>
  )
}

export default function ChatMessage({ msg, onCategorySelect, onExit, loading }) {
  // Typing indicator
  if (msg.type === 'typing') {
    return (
      <div className="flex items-end gap-3 animate-fade-up">
        <BotAvatar />
        <div className="glass px-5 py-4 rounded-2xl rounded-bl-sm">
          <div className="flex items-center gap-1.5">
            <div className="dot-flashing" />
            <div className="dot-flashing" />
            <div className="dot-flashing" />
          </div>
        </div>
      </div>
    )
  }

  // User message
  if (msg.role === 'user') {
    return (
      <div className="flex justify-end animate-fade-up">
        <div className="flex items-end gap-2.5 max-w-[78%]">
          <div className="bg-saffron-500/90 text-ink-950 px-4 py-3 rounded-2xl rounded-br-sm text-sm leading-relaxed font-medium max-w-full">
            {msg.text}
          </div>
          <div className="w-8 h-8 rounded-full bg-ink-600 border border-ink-500 flex items-center justify-center flex-shrink-0">
            <User size={14} className="text-gray-400" />
          </div>
        </div>
      </div>
    )
  }

  // Bot message
  const catMeta = getCatMeta(msg.category)

  return (
    <div className="flex items-start gap-3 animate-fade-up">
      <BotAvatar />

      <div className="flex flex-col min-w-0 flex-1 max-w-[88%]">
        {/* Category badge */}
        {catMeta && (
          <div className={`inline-flex items-center gap-1.5 self-start mb-2.5 px-3 py-1 rounded-xl border text-xs font-semibold font-display ${catMeta.color}`}>
            <span>{catMeta.emoji}</span> {catMeta.label} News
          </div>
        )}

        {/* Message bubble */}
        <div className="glass px-4 py-3.5 rounded-2xl rounded-tl-sm text-sm text-gray-300 space-y-1 leading-relaxed">
          {formatText(msg.text)}
        </div>

        {/* Audio player */}
        {msg.audioUrl && (
          <AudioPlayer audioUrl={msg.audioUrl} category={msg.category} />
        )}

        {/* News cards */}
        {msg.newsItems?.length > 0 && (
          <div className="mt-3 space-y-2">
            <p className="text-xs text-gray-600 font-mono uppercase tracking-wider ml-1">
              {msg.newsItems.length} stories
            </p>
            {msg.newsItems.map((item, i) => (
              <NewsCard key={i} item={item} index={i} />
            ))}
          </div>
        )}

        {/* Category selector */}
        {msg.showCategories && (
          <CategoryButtons
            categories={msg.categories || []}
            onSelect={onCategorySelect}
            onExit={onExit}
            showExit={msg.showExit}
            loading={loading}
          />
        )}

        {/* Timestamp */}
        {msg.time && (
          <p className="text-xs text-gray-700 mt-2 ml-1 font-mono">{msg.time}</p>
        )}
      </div>
    </div>
  )
}

function BotAvatar() {
  return (
    <div className="w-8 h-8 rounded-full bg-saffron-500/15 border border-saffron-500/25 flex items-center justify-center flex-shrink-0 mt-0.5 animate-glow-pulse">
      <Radio size={14} className="text-saffron-400" />
    </div>
  )
}
