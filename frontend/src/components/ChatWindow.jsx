import { useEffect, useRef } from 'react'
import ChatMessage from './ChatMessage'
import ChatInput from './ChatInput'

export default function ChatWindow({ messages, loading, ended, onSend, onCategorySelect, onExit }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-5">
        <div className="max-w-3xl mx-auto space-y-5">
          {messages.map(msg => (
            <ChatMessage
              key={msg.id}
              msg={msg}
              onCategorySelect={onCategorySelect}
              onExit={onExit}
              loading={loading}
            />
          ))}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <ChatInput onSend={onSend} loading={loading} disabled={ended} />
    </div>
  )
}
