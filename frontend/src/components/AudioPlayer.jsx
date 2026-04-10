import { useState, useRef, useEffect } from 'react'
import { Play, Pause, Volume2, VolumeX, RotateCcw } from 'lucide-react'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function AudioPlayer({ audioUrl, category }) {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState(false)

  const fullUrl = audioUrl?.startsWith('http') ? audioUrl : `${BASE_URL}${audioUrl}`

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const onMeta = () => { setDuration(audio.duration); setLoaded(true) }
    const onTime  = () => setProgress(audio.currentTime / (audio.duration || 1))
    const onEnd   = () => { setPlaying(false); setProgress(0) }
    const onErr   = () => { setError(true); setLoaded(false) }
    audio.addEventListener('loadedmetadata', onMeta)
    audio.addEventListener('timeupdate', onTime)
    audio.addEventListener('ended', onEnd)
    audio.addEventListener('error', onErr)
    return () => {
      audio.removeEventListener('loadedmetadata', onMeta)
      audio.removeEventListener('timeupdate', onTime)
      audio.removeEventListener('ended', onEnd)
      audio.removeEventListener('error', onErr)
    }
  }, [audioUrl])

  const togglePlay = () => {
    const audio = audioRef.current
    if (!audio) return
    if (playing) { audio.pause(); setPlaying(false) }
    else { audio.play().then(() => setPlaying(true)).catch(() => setError(true)) }
  }

  const handleSeek = (e) => {
    const audio = audioRef.current
    if (!audio || !duration) return
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    audio.currentTime = ratio * duration
    setProgress(ratio)
  }

  const handleRestart = () => {
    const audio = audioRef.current
    if (!audio) return
    audio.currentTime = 0
    setProgress(0)
    audio.play().then(() => setPlaying(true)).catch(() => {})
  }

  const toggleMute = () => {
    if (audioRef.current) audioRef.current.muted = !muted
    setMuted(p => !p)
  }

  const fmt = (s) => {
    if (!s || isNaN(s)) return '0:00'
    const m = Math.floor(s / 60), sec = Math.floor(s % 60)
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  if (error) return null

  return (
    <div className="mt-3 glass-saffron rounded-2xl p-4 flex items-center gap-4">
      <audio ref={audioRef} src={fullUrl} preload="metadata" />

      {/* Play/Pause */}
      <button onClick={togglePlay}
        className="flex-shrink-0 w-10 h-10 rounded-xl bg-saffron-500 hover:bg-saffron-400 active:scale-95
                   flex items-center justify-center transition-all shadow-lg shadow-saffron-500/25">
        {playing
          ? <Pause size={16} fill="currentColor" className="text-ink-950" />
          : <Play  size={16} fill="currentColor" className="text-ink-950 ml-0.5" />}
      </button>

      {/* Waveform / progress */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-2">
          {/* Animated bars when playing */}
          <div className={`flex items-end gap-0.5 h-5 ${playing ? '' : 'opacity-30'}`}>
            {[...Array(5)].map((_, i) => (
              <div key={i} className={`wave-bar ${playing ? '' : '!h-1.5'}`}
                style={{ animationDelay: `${i * 0.12}s`, animationPlayState: playing ? 'running' : 'paused' }} />
            ))}
          </div>
          <span className="text-xs font-mono text-saffron-400/80 flex-1 truncate">
            {category ? `${category} Briefing` : 'Audio Briefing'}
          </span>
          <span className="text-xs font-mono text-gray-500 flex-shrink-0">
            {fmt(progress * duration)} / {fmt(duration)}
          </span>
        </div>

        {/* Seek bar */}
        <div className="h-1.5 bg-white/10 rounded-full cursor-pointer overflow-hidden" onClick={handleSeek}>
          <div className="h-full bg-saffron-500 rounded-full transition-all duration-100"
            style={{ width: `${progress * 100}%` }} />
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-1 flex-shrink-0">
        <button onClick={handleRestart}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-500 hover:text-saffron-400 hover:bg-white/5 transition-all">
          <RotateCcw size={13} />
        </button>
        <button onClick={toggleMute}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-500 hover:text-saffron-400 hover:bg-white/5 transition-all">
          {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
        </button>
      </div>
    </div>
  )
}
