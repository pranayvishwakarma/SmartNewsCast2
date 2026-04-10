import { useState, useRef } from 'react'
import { Send, Mic } from 'lucide-react'

export default function ChatInput({ onSend, loading, disabled }) {
  const [text, setText] = useState('')
  const inputRef = useRef(null)

  const submit = () => {
    const trimmed = text.trim()
    if (!trimmed || loading || disabled) return
    onSend(trimmed)
    setText('')
    inputRef.current?.focus()
  }

  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit() }
  }

  return (
    <div className="glass border-t border-white/5 px-4 py-4">
      <div className="flex items-center gap-3 max-w-3xl mx-auto">
        <div className="flex-1 glass-light rounded-2xl border border-white/8 flex items-center gap-3 px-4 py-2.5 focus-within:border-saffron-500/40 focus-within:shadow-[0_0_0_2px_rgba(255,149,0,0.15)] transition-all">
          <input
            ref={inputRef}
            type="text"
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={onKey}
            disabled={disabled || loading}
            placeholder={disabled ? 'Session ended — refresh to start again' : 'Type "news" or a category name…'}
            className="flex-1 bg-transparent text-white text-sm placeholder-gray-600 outline-none disabled:opacity-40"
          />
          {/* Quick hints */}
          {!text && !disabled && (
            <div className="hidden sm:flex items-center gap-1">
              {['start', 'breaking'].map(hint => (
                <button key={hint} onClick={() => onSend(hint)}
                  className="text-xs font-mono px-2 py-0.5 rounded-md bg-white/5 text-gray-600 hover:text-saffron-400 hover:bg-saffron-500/10 transition-all">
                  {hint}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={submit}
          disabled={!text.trim() || loading || disabled}
          className="w-11 h-11 rounded-xl bg-saffron-500 hover:bg-saffron-400 disabled:opacity-30 disabled:cursor-not-allowed
                     flex items-center justify-center transition-all hover:scale-105 active:scale-95 flex-shrink-0
                     shadow-lg shadow-saffron-500/20">
          {loading
            ? <div className="w-4 h-4 rounded-full border-2 border-ink-950/40 border-t-ink-950 animate-spin" />
            : <Send size={15} className="text-ink-950 ml-0.5" />
          }
        </button>
      </div>
    </div>
  )
}
