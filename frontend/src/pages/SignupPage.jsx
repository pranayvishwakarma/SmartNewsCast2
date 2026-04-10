import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Radio, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'

export default function SignupPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/signup', form)
      login({ username: res.data.username, email: res.data.email }, res.data.access_token)
      navigate('/home')
    } catch (err) {
      setError(err.response?.data?.detail || 'Signup failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-saffron-500/5 blur-[100px]" />
      </div>

      <div className="w-full max-w-md relative">
        <div className="text-center mb-10">
          <div className="inline-flex w-14 h-14 rounded-2xl bg-saffron-500/15 border border-saffron-500/25 items-center justify-center mb-5 animate-glow-pulse">
            <Radio size={22} className="text-saffron-400" />
          </div>
          <h1 className="font-display font-bold text-2xl text-white mb-1">Create your account</h1>
          <p className="text-sm text-gray-500">Join Smart News Cast — free forever</p>
        </div>

        <div className="glass p-8 rounded-3xl">
          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-ruby-500/10 border border-ruby-500/20 text-ruby-400 text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-2 font-display tracking-wide uppercase">Username</label>
              <input
                type="text"
                required
                minLength={3}
                value={form.username}
                onChange={e => setForm(p => ({ ...p, username: e.target.value }))}
                placeholder="yourname"
                className="input-glow w-full glass-light px-4 py-3 rounded-xl text-white placeholder-gray-600 text-sm border border-white/8 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-2 font-display tracking-wide uppercase">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                placeholder="you@example.com"
                className="input-glow w-full glass-light px-4 py-3 rounded-xl text-white placeholder-gray-600 text-sm border border-white/8 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-2 font-display tracking-wide uppercase">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="min. 6 characters"
                  className="input-glow w-full glass-light px-4 py-3 pr-11 rounded-xl text-white placeholder-gray-600 text-sm border border-white/8 transition-all"
                />
                <button type="button" onClick={() => setShowPw(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-saffron-500 hover:bg-saffron-400 disabled:opacity-50 text-ink-950 font-semibold font-display transition-all hover:scale-[1.01] active:scale-[0.99] mt-2">
              {loading ? (
                <div className="w-5 h-5 rounded-full border-2 border-ink-950/40 border-t-ink-950 animate-spin" />
              ) : (
                <>Create Account <ArrowRight size={15} /></>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-saffron-400 hover:text-saffron-300 font-medium transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
