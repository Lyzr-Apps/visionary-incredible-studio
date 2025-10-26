'use client'

import { useState, useRef, useEffect } from 'react'
import { MessageCircle, Send, X, Menu } from 'lucide-react'

interface Message {
  id: string
  type: 'user' | 'bot'
  content: string
  timestamp: Date
  confidence?: number
  sources?: string[]
  metadata?: Record<string, unknown>
}

interface AgentResponse {
  response: string
  confidence: number
  sources: string[]
  metadata: {
    query_type?: string
    response_time?: string
    knowledge_base_used?: boolean
    [key: string]: unknown
  }
}

export default function HomePage() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!input.trim()) return

    // Add user message
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      type: 'user',
      content: input,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setError(null)
    setIsLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          agent_id: '68fdde6371c6b27d6c8ebb50',
          session_id: `shreyas-chatbot-${Date.now()}`,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to get response from agent')
      }

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error || 'Agent returned an error')
      }

      // Parse the agent response
      const agentResponse: AgentResponse = data.response
      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        type: 'bot',
        content: agentResponse.response || 'Unable to process your question',
        timestamp: new Date(),
        confidence: agentResponse.confidence,
        sources: agentResponse.sources,
        metadata: agentResponse.metadata,
      }

      setMessages((prev) => [...prev, botMessage])
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'An error occurred'
      setError(errorMessage)

      // Add error message to chat
      const errorBotMessage: Message = {
        id: `error-${Date.now()}`,
        type: 'bot',
        content: `I encountered an error: ${errorMessage}. Please try again.`,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, errorBotMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage(e as any)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4">
      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-8 right-8 w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center text-white z-40"
          aria-label="Open chat"
        >
          <MessageCircle size={28} />
        </button>
      )}

      {/* Chat Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end md:items-center justify-end md:justify-center p-4 z-50">
          {/* Modal Container */}
          <div
            className="w-full md:w-96 h-[600px] md:h-[500px] rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-white/20 dark:border-slate-700/30 shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300"
            role="dialog"
            aria-modal="true"
            aria-label="Shreyas Chatbot"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 dark:border-slate-700/20 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 dark:from-slate-800/50 dark:to-slate-800/30">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Shreyas Assistant
                </h2>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/20 dark:hover:bg-slate-700/50 rounded-lg transition-colors"
                aria-label="Close chat"
              >
                <X size={20} className="text-slate-600 dark:text-slate-400" />
              </button>
            </div>

            {/* Messages Container */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto space-y-4 p-4 scroll-smooth"
            >
              {messages.length === 0 && (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <MessageCircle
                      size={40}
                      className="text-slate-300 dark:text-slate-600 mx-auto mb-3"
                    />
                    <p className="text-slate-600 dark:text-slate-400 text-sm">
                      Ask me about Shreyas or his work
                    </p>
                  </div>
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.type === 'user' ? 'justify-end' : 'justify-start'
                  } animate-in fade-in slide-in-from-bottom-2 duration-300`}
                >
                  <div
                    className={`max-w-xs lg:max-w-sm px-4 py-2 rounded-2xl text-sm leading-relaxed ${
                      msg.type === 'user'
                        ? 'bg-blue-500 text-white rounded-br-none'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-none'
                    }`}
                  >
                    {msg.content}
                    {msg.confidence && msg.type === 'bot' && (
                      <div className="text-xs mt-1 opacity-70">
                        Confidence: {Math.round(msg.confidence * 100)}%
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl rounded-bl-none px-4 py-3">
                    <div className="flex gap-2 items-center">
                      <div className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce" />
                      <div className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce delay-100" />
                      <div className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce delay-200" />
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="flex justify-start">
                  <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-2xl rounded-bl-none px-4 py-3 text-xs max-w-xs">
                    {error}
                  </div>
                </div>
              )}
            </div>

            {/* Input Form */}
            <form
              onSubmit={handleSendMessage}
              className="px-4 py-4 border-t border-white/10 dark:border-slate-700/20 bg-gradient-to-t from-blue-50/50 to-transparent dark:from-slate-800/30 dark:to-transparent"
            >
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask me anything..."
                  disabled={isLoading}
                  className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-all disabled:opacity-50 text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl px-4 py-2 transition-all duration-300 flex items-center justify-center"
                  aria-label="Send message"
                >
                  <Send size={18} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
