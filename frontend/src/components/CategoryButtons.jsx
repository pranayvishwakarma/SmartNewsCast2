import { Zap } from 'lucide-react'

const CATEGORY_META = {
  Politics:      { emoji: '🏛️', color: 'hover:bg-amber-500/15 hover:border-amber-500/40 hover:text-amber-300' },
  Technology:    { emoji: '💻', color: 'hover:bg-sky-500/15 hover:border-sky-500/40 hover:text-sky-300' },
  Sports:        { emoji: '🏏', color: 'hover:bg-emerald-500/15 hover:border-emerald-500/40 hover:text-emerald-300' },
  Business:      { emoji: '📈', color: 'hover:bg-violet-500/15 hover:border-violet-500/40 hover:text-violet-300' },
  Science:       { emoji: '🔬', color: 'hover:bg-cyan-500/15 hover:border-cyan-500/40 hover:text-cyan-300' },
  Entertainment: { emoji: '🎬', color: 'hover:bg-pink-500/15 hover:border-pink-500/40 hover:text-pink-300' },
  Health:        { emoji: '🩺', color: 'hover:bg-green-500/15 hover:border-green-500/40 hover:text-green-300' },
  Education:     { emoji: '🎓', color: 'hover:bg-blue-500/15 hover:border-blue-500/40 hover:text-blue-300' },
  International: { emoji: '🌍', color: 'hover:bg-orange-500/15 hover:border-orange-500/40 hover:text-orange-300' },
  General:       { emoji: '📰', color: 'hover:bg-gray-500/15 hover:border-gray-500/40 hover:text-gray-300' },
  Breaking:      { emoji: '⚡', color: 'hover:bg-ruby-500/15 hover:border-ruby-500/40 hover:text-ruby-300' },
}

const getMeta = (cat) => CATEGORY_META[cat] || { emoji: '📌', color: 'hover:bg-saffron-500/15 hover:border-saffron-500/40 hover:text-saffron-300' }

export default function CategoryButtons({ categories = [], onSelect, onExit, showExit = true, loading = false }) {
  const displayCats = categories.length > 0 ? categories : Object.keys(CATEGORY_META).filter(c => c !== 'Breaking' && c !== 'General')

  return (
    <div className="mt-4 space-y-3 animate-fade-up">
      {/* Breaking News shortcut */}
      <button
        onClick={() => onSelect('breaking')}
        disabled={loading}
        className="flex items-center gap-2 w-full px-4 py-2.5 rounded-xl
                   bg-ruby-500/10 border border-ruby-500/25 text-ruby-400
                   hover:bg-ruby-500/20 hover:border-ruby-500/40
                   transition-all text-sm font-medium disabled:opacity-40">
        <Zap size={13} className="flex-shrink-0" />
        🔥 Breaking News
        <span className="ml-auto">
          <span className="live-dot inline-block" />
        </span>
      </button>

      {/* Category grid */}
      <div className="flex flex-wrap gap-2">
        {displayCats.map((cat, i) => {
          const meta = getMeta(cat)
          return (
            <button
              key={cat}
              onClick={() => onSelect(cat.toLowerCase())}
              disabled={loading}
              style={{ animationDelay: `${i * 0.04}s` }}
              className={`cat-chip glass-light border border-white/8 text-gray-300
                         ${meta.color} disabled:opacity-40 animate-fade-in`}>
              <span className="mr-1.5">{meta.emoji}</span>
              {cat}
            </button>
          )
        })}
      </div>

      {/* Exit */}
      {showExit && (
        <button
          onClick={onExit}
          disabled={loading}
          className="text-xs text-gray-600 hover:text-gray-400 transition-colors disabled:opacity-40 pl-1">
          ✕ Exit session
        </button>
      )}
    </div>
  )
}
