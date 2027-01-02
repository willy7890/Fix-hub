import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Mic, MicOff } from 'lucide-react'
import { useI18n } from '@/context/I18nContext'
import { getSpeechRecognition } from '@/services/voiceRecognition'
import type { SpeechRecognitionInstance } from '@/services/voiceRecognition'

export function FloatingVoiceMic() {
  const { t, language } = useI18n()
  const navigate = useNavigate()
  const location = useLocation()
  const [listening, setListening] = useState(false)
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)

  const stop = useCallback(() => {
    recognitionRef.current?.stop()
    recognitionRef.current = null
    setListening(false)
  }, [])

  useEffect(() => () => stop(), [stop])

  useEffect(() => {
    stop()
  }, [location.pathname, stop])

  if (location.pathname === '/voice' || location.pathname === '/checkout') return null

  const handleClick = () => {
    const Recognition = getSpeechRecognition()
    if (!Recognition) {
      navigate('/voice')
      return
    }
    if (listening) {
      stop()
      return
    }
    try {
      const recognition = new Recognition()
      recognition.lang = language === 'sw' ? 'sw-TZ' : 'en-US'
      recognition.interimResults = false
      recognition.continuous = false
      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript ?? ''
        setListening(false)
        navigate(transcript ? `/voice?transcript=${encodeURIComponent(transcript)}` : '/voice')
      }
      recognition.onerror = () => {
        setListening(false)
        navigate('/voice')
      }
      recognition.onend = () => setListening(false)
      recognitionRef.current = recognition
      setListening(true)
      recognition.start()
    } catch {
      navigate('/voice')
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={listening ? t('voice.stopListening') : t('voice.tapToSpeak')}
      title={listening ? t('voice.stopListening') : t('voice.tapToSpeak')}
      className={`fixed right-5 bottom-20 z-40 flex h-14 w-14 items-center justify-center rounded-full border border-white/25 text-white shadow-glow transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan focus-visible:ring-offset-2 sm:right-6 sm:bottom-6 ${
        listening ? 'bg-rose-500/90' : 'bg-brand-gradient'
      }`}
    >
      {listening ? <MicOff className="h-6 w-6" aria-hidden="true" /> : <Mic className="h-6 w-6" aria-hidden="true" />}
      {listening ? <span className="absolute inset-0 animate-ping rounded-full border border-rose-400/60" aria-hidden="true" /> : null}
    </button>
  )
}
