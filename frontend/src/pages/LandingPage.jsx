import { useNavigate } from 'react-router-dom'
import { Radio, Zap, Globe, Mic, ArrowRight, TrendingUp, Shield, Sparkles } from 'lucide-react'

const FEATURES = [
  { icon: Zap,        title: 'Live AI Classification', desc: 'DistilBERT classifies every story into dynamic categories in real time.' },
  { icon: Globe,      title: 'India-First Intelligence', desc: 'NER + source filtering surfaces Indian news. Global stories in a dedicated section.' },
  { icon: Mic,        title: 'Neural Audio Summaries', desc: 'Microsoft Edge TTS reads your briefing in a natural Indian English voice.' },
  { icon: TrendingUp, title: 'Importance Ranking',     desc: 'Stories scored by recency, source authority, and breaking-news signals.' },
  { icon: Shield,     title: 'Zero Duplicates',        desc: 'MD5 title fingerprinting removes identical stories across feeds.' },
  { icon: Sparkles,   title: 'Dynamic Categories',     desc: 'No hardcoded buckets — categories emerge from what\'s actually in the news today.' },
]

const SOURCES = ['NDTV', 'Times of India', 'The Hindu', 'Hindustan Times', 'Economic Times', 'LiveMint', 'Indian Express', 'MoneyControl', 'BBC', 'Reuters']

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* ── NAV ── */}
      <nav className="fixed top-0 inset-x-0 z-50 glass border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-saffron-500/20 border border-saffron-500/30 flex items-center justify-center animate-glow-pulse">
              <Radio size={16} className="text-saffron-400" />
            </div>
            <span className="font-display font-bold text-white text-lg tracking-tight">Smart News Cast</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/login')}
              className="px-5 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors">
              Sign In
            </button>
            <button onClick={() => navigate('/signup')}
              className="px-5 py-2 rounded-xl bg-saffron-500 hover:bg-saffron-400 text-ink-950 text-sm font-semibold transition-all hover:scale-105 active:scale-95">
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative pt-36 pb-28 px-6 text-center overflow-hidden">
        {/* Background orbs */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-saffron-500/5 blur-[80px] pointer-events-none" />
        <div className="absolute top-40 left-1/4 w-[300px] h-[300px] rounded-full bg-emerald-500/5 blur-[60px] pointer-events-none" />

        {/* Breaking badge */}
        <div className="inline-flex items-center gap-2 glass-saffron px-4 py-2 rounded-full mb-8 animate-fade-in">
          <span className="live-dot" />
          <span className="text-xs font-mono font-medium text-saffron-300 uppercase tracking-widest">Live · 17 Indian RSS Sources</span>
        </div>

        <h1 className="font-display font-extrabold text-5xl md:text-7xl leading-tight mb-6 animate-fade-up max-w-4xl mx-auto">
          India's News,{' '}
          <span className="text-gradient">Intelligently</span>{' '}
          Delivered
        </h1>

        <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-10 animate-fade-up" style={{animationDelay:'0.1s'}}>
          AI-powered news platform with dynamic categories, importance ranking, and neural audio summaries — focused on India, aware of the world.
        </p>

        <div className="flex items-center justify-center gap-4 flex-wrap animate-fade-up" style={{animationDelay:'0.2s'}}>
          <button
            onClick={() => navigate('/signup')}
            className="group flex items-center gap-2 px-8 py-4 rounded-2xl bg-saffron-500 hover:bg-saffron-400 text-ink-950 font-semibold font-display text-base transition-all hover:scale-105 active:scale-95 shadow-lg shadow-saffron-500/25">
            Start Reading
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </button>
          <button
            onClick={() => navigate('/login')}
            className="px-8 py-4 rounded-2xl glass hover:border-saffron-500/30 text-white font-medium text-base transition-all">
            Sign In
          </button>
        </div>

        {/* Source ticker */}
        <div className="mt-16 glass border-y border-white/5 py-3 -mx-6 overflow-hidden">
          <div className="ticker-wrapper">
            <span className="ticker-content text-xs text-gray-500 font-mono tracking-widest uppercase">
              {SOURCES.map((s, i) => (
                <span key={i}>
                  <span className="text-saffron-500/60 mx-3">✦</span>
                  <span>{s}</span>
                </span>
              ))}
              {SOURCES.map((s, i) => (
                <span key={`b${i}`}>
                  <span className="text-saffron-500/60 mx-3">✦</span>
                  <span>{s}</span>
                </span>
              ))}
            </span>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs font-mono text-saffron-400 tracking-widest uppercase mb-3">What's Under the Hood</p>
            <h2 className="font-display font-bold text-3xl md:text-4xl text-white">Built Different</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(({ icon: Icon, title, desc }, i) => (
              <div key={i} className="news-card p-6 group" style={{animationDelay:`${i*0.07}s`}}>
                <div className="w-10 h-10 rounded-xl bg-saffron-500/15 border border-saffron-500/20 flex items-center justify-center mb-4 group-hover:bg-saffron-500/25 transition-colors">
                  <Icon size={18} className="text-saffron-400" />
                </div>
                <h3 className="font-display font-semibold text-white mb-2">{title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs font-mono text-emerald-400 tracking-widest uppercase mb-3">Simple as breathing</p>
            <h2 className="font-display font-bold text-3xl md:text-4xl text-white">Three steps to informed</h2>
          </div>
          <div className="space-y-4">
            {[
              { n: '01', t: 'Sign up free', d: 'Create an account in seconds. No credit card, no nonsense.' },
              { n: '02', t: 'Type "news" or "start"', d: 'The AI fetches live feeds, classifies them, and surfaces the categories relevant today.' },
              { n: '03', t: 'Pick a category & listen', d: 'Get a card-based news briefing plus an audio summary you can play inline.' },
            ].map(({ n, t, d }) => (
              <div key={n} className="flex gap-6 glass p-6 rounded-2xl">
                <span className="font-mono font-bold text-2xl text-saffron-500/50 flex-shrink-0 w-12">{n}</span>
                <div>
                  <h3 className="font-display font-semibold text-white mb-1">{t}</h3>
                  <p className="text-sm text-gray-400">{d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-6 text-center">
        <div className="max-w-2xl mx-auto glass-saffron p-12 rounded-3xl">
          <h2 className="font-display font-extrabold text-3xl md:text-4xl text-white mb-4">
            Stay informed.<br />Stay ahead.
          </h2>
          <p className="text-gray-400 mb-8">Join thousands of Indians who start their morning with Smart News Cast.</p>
          <button
            onClick={() => navigate('/signup')}
            className="group inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-saffron-500 hover:bg-saffron-400 text-ink-950 font-semibold font-display transition-all hover:scale-105 active:scale-95">
            Start for Free
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="py-8 px-6 border-t border-white/5 text-center">
        <p className="text-xs text-gray-600">© 2025 Smart News Cast · Built with FastAPI, React & Edge TTS</p>
      </footer>
    </div>
  )
}
