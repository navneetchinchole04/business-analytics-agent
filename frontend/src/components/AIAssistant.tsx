
import { useState, type FormEvent } from 'react'
import { Bot, Send, User, LoaderCircle } from 'lucide-react'
import api from '../services/api'

interface AgentResponse {
  question: string
  answer: string
  key_findings: string[]
  recommendations: string[]
  data: unknown
  business_health?: unknown
}

interface Message {
  role: 'user' | 'assistant'
  content: string
  findings?: string[]
  recommendations?: string[]
}

function AIAssistant() {
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const userQuestion = question.trim()

    if (!userQuestion || loading) return

    setMessages((previous) => [
      ...previous,
      { role: 'user', content: userQuestion },
    ])

    setQuestion('')
    setLoading(true)
    setError('')

    try {
      const response = await api.post<AgentResponse>('/agent/ask', {
        question: userQuestion,
      })

      const result = response.data

      setMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          content: result.answer,
          findings: result.key_findings,
          recommendations: result.recommendations,
        },
      ])
    } catch (err) {
      console.error('AI assistant error:', err)
      setError('Unable to get an answer. Please check the backend and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800">
          AI Business Assistant
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Ask questions about your business and get data-driven insights.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm">
        <div className="p-5 border-b border-slate-200 flex items-center gap-3">
          <div className="bg-blue-100 p-3 rounded-lg">
            <Bot className="text-blue-600" size={24} />
          </div>

          <div>
            <h3 className="font-semibold text-slate-800">
              Business Analytics Agent
            </h3>
            <p className="text-xs text-green-600 mt-1">
              Powered by FastAPI and Ollama
            </p>
          </div>
        </div>

        <div className="p-5 space-y-5 min-h-72 max-h-[600px] overflow-y-auto">
          {messages.length === 0 && (
            <div className="text-center py-12">
              <Bot size={42} className="mx-auto text-blue-500 mb-4" />

              <h3 className="font-semibold text-slate-800">
                How can I help your business?
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                Ask me about revenue, customers, products, inventory, or data quality.
              </p>

              <div className="flex flex-wrap justify-center gap-2 mt-5">
                {[
                  'Give me an overall business summary.',
                  'Which products need restocking?',
                  'Which customers spend the most?',
                  'Are there any data quality issues?',
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => setQuestion(suggestion)}
                    className="text-xs border border-slate-200 rounded-full px-3 py-2 text-slate-600 hover:bg-blue-50 hover:border-blue-200"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex gap-3 ${
                message.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {message.role === 'assistant' && (
                <div className="bg-blue-100 rounded-full p-2 h-fit">
                  <Bot size={18} className="text-blue-600" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-xl p-4 ${
                  message.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-50 border border-slate-200 text-slate-800'
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">
                  {message.content}
                </p>

                {message.findings && message.findings.length > 0 && (
                  <div className="mt-4">
                    <p className="font-semibold text-sm mb-2">
                      Key Findings
                    </p>
                    <ul className="list-disc pl-5 space-y-1 text-sm">
                      {message.findings.map((finding, i) => (
                        <li key={i}>{finding}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {message.recommendations &&
                  message.recommendations.length > 0 && (
                    <div className="mt-4">
                      <p className="font-semibold text-sm mb-2">
                        Recommendations
                      </p>
                      <ul className="list-disc pl-5 space-y-1 text-sm">
                        {message.recommendations.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
              </div>

              {message.role === 'user' && (
                <div className="bg-blue-600 rounded-full p-2 h-fit">
                  <User size={18} className="text-white" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3 text-slate-500 text-sm">
              <LoaderCircle size={20} className="animate-spin" />
              Analyzing your business data...
            </div>
          )}

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-slate-200 flex gap-3"
        >
          <input
            type="text"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Ask a question about your business..."
            disabled={loading}
            className="flex-1 min-w-0 border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  )
}

export default AIAssistant
