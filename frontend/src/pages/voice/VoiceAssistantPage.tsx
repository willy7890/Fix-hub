import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { AlertTriangle, CheckCircle2, Mic, MicOff, Send, Sparkles, Volume2 } from 'lucide-react'
import { Badge, Button, Modal, useToast } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useI18n } from '@/context/I18nContext'
import { classifyVoiceIntent } from '@/services/voiceIntents'
import { getSpeechRecognition } from '@/services/voiceRecognition'
import type { SpeechRecognitionInstance } from '@/services/voiceRecognition'
import type { VoiceIntentResult, VoiceState } from '@/types/domain'

export function VoiceAssistantPage() {
  const { t, language } = useI18n()
  const { token } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialTranscript = searchParams.get('transcript') ?? ''
  const processedInitialRef = useRef(false)
  const toast = useToast()
  const shouldReduceMotion = useReducedMotion()

  const [state, setState] = useState<VoiceState>('IDLE')
  const [transcript, setTranscript] = useState('')
  const [response, setResponse] = useState('')
  const [pendingIntent, setPendingIntent] = useState<VoiceIntentResult | null>(null)
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)
  const timersRef = useRef<number[]>([])

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop()
      timersRef.current.forEach((timer) => window.clearTimeout(timer))
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
    }
  }, [])

  const queue = (fn: () => void, delay: number) => {
    const timer = window.setTimeout(fn, delay)
    timersRef.current.push(timer)
  }

  const speak = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = language === 'sw' ? 'sw-TZ' : 'en-US'
    utterance.onend = () => setState('IDLE')
    utterance.onerror = () => setState('IDLE')
    setState('SPEAKING')
    window.speechSynthesis.speak(utterance)
  }

  const processTranscript = (text: string) => {
    const clean = text.trim()
    if (!clean) return
    setTranscript(clean)
    const result = classifyVoiceIntent(clean)
    setState('THINKING')

    queue(() => {
      if (result.critical) {
        setPendingIntent(result)
        setResponse(t('voice.response.critical', { transcript: clean }))
        setState('IDLE')
        return
      }
      if (result.intent === 'GET_STATUS') {
        const textResponse = t('voice.response.status')
        setResponse(textResponse)
        speak(textResponse)
        return
      }
      if (result.intent === 'SEARCH_SERVICES') {
        const textResponse = t('voice.response.search')
        setResponse(textResponse)
        speak(textResponse)
        return
      }
      const textResponse = t('voice.response.unknown')
      setResponse(textResponse)
      speak(textResponse)
    }, shouldReduceMotion ? 0 : 600)
  }

  useEffect(() => {
    if (!initialTranscript || processedInitialRef.current) return
    processedInitialRef.current = true
    processTranscript(initialTranscript)
    setSearchParams({}, { replace: true })
  }, [initialTranscript, processTranscript, setSearchParams])

  const startListening = () => {
    const Recognition = getSpeechRecognition()
    if (!Recognition) {
      setState('ERROR')
      return
    }
    try {
      const recognition = new Recognition()
      recognition.lang = language === 'sw' ? 'sw-TZ' : 'en-US'
      recognition.interimResults = false
      recognition.continuous = false
      recognition.onresult = (event) => {
        const spoken = event.results[0]?.[0]?.transcript ?? ''
        setState('TRANSCRIBING')
        processTranscript(spoken)
      }
      recognition.onerror = () => setState('ERROR')
      recognition.onend = () => {
        if (state === 'LISTENING' || state === 'REQUESTING_PERMISSION') setState('IDLE')
      }
      recognitionRef.current = recognition
      setState('REQUESTING_PERMISSION')
      queue(() => {
        setState('LISTENING')
        recognition.start()
      }, 180)
    } catch {
      setState('ERROR')
    }
  }

  const stopListening = () => {
    recognitionRef.current?.stop()
    setState('IDLE')
  }

  const executeCriticalIntent = async () => {
    if (!pendingIntent) return
    const intent = pendingIntent
    setPendingIntent(null)
    toast.info(t('voice.confirmTitle'), intent.transcript)
    if (intent.intent === 'CREATE_SERVICE_REQUEST' || intent.intent === 'CREATE_BOOKING') {
      navigate(`/services/${intent.suggestedServiceId ?? 'srv-electrical-01'}`)
    } else if (intent.intent === 'ACCEPT_QUOTE') {
      navigate('/messages')
    } else {
      navigate('/customer')
    }
    void token
  }

  const pulseScale =
    state === 'LISTENING' && !shouldReduceMotion
      ? [1, 1.08, 1]
      : 1

  return (
    <section aria-labelledby="voice-heading" className="mx-auto max-w-3xl space-y-7">
      <div className="text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-brand-cyan/30 bg-info-soft px-3 py-1 text-xs font-semibold uppercase tracking-widest text-info">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {t('voice.title')}
        </p>
        <h1 id="voice-heading" className="mt-4 text-3xl font-extrabold tracking-tight text-content-primary sm:text-4xl">
          {t('voice.title')}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-content-secondary">{t('voice.subtitle')}</p>
      </div>

      <div className="glass-panel-strong flex flex-col items-center rounded-[2rem] p-8 text-center sm:p-12">
        <motion.button
          type="button"
          onClick={state === 'LISTENING' ? stopListening : startListening}
          animate={{ scale: pulseScale }}
          transition={state === 'LISTENING' ? { duration: 1.4, repeat: Infinity } : { type: 'spring', stiffness: 400, damping: 25 }}
          aria-label={state === 'LISTENING' ? t('voice.stopListening') : t('voice.tapToSpeak')}
          className={`relative flex h-32 w-32 items-center justify-center rounded-full border-2 transition-colors ${
            state === 'LISTENING'
              ? 'border-rose-400/70 bg-rose-500/20 text-rose-300 shadow-[0_0_60px_-10px_rgba(244,63,94,0.7)]'
              : 'border-brand-cyan/50 bg-brand-gradient text-white shadow-glow'
          }`}
        >
          {state === 'LISTENING' ? <MicOff className="h-12 w-12" aria-hidden="true" /> : <Mic className="h-12 w-12" aria-hidden="true" />}
          {state === 'LISTENING' ? (
            <span className="absolute inset-0 animate-ping rounded-full border border-rose-400/40" aria-hidden="true" />
          ) : null}
        </motion.button>

        <Badge variant={state === 'ERROR' ? 'danger' : state === 'LISTENING' ? 'warning' : 'brand'} mono className="mt-7">
          {t(`voice.state.${state}`)}
        </Badge>

        <p className="mt-4 text-sm text-content-secondary">
          {state === 'ERROR' ? t('voice.errorMessage') : t('voice.demoMode')}
        </p>

        {state === 'LISTENING' ? (
          <Button className="mt-5" variant="secondary" size="sm" onClick={stopListening}>
            {t('voice.stopListening')}
          </Button>
        ) : null}
      </div>

      <div className="glass-panel rounded-3xl p-6">
        <label htmlFor="voice-transcript" className="text-xs font-semibold uppercase tracking-wider text-content-secondary">
          {t('voice.transcriptEditor')}
        </label>
        <textarea
          id="voice-transcript"
          rows={3}
          value={transcript}
          onChange={(event) => setTranscript(event.target.value)}
          placeholder={t('voice.transcriptPlaceholder')}
          className="mt-2 w-full rounded-2xl border border-surface-border bg-surface-glass p-4 text-sm text-content-primary outline-none focus:border-brand-cyan/70 focus:ring-2 focus:ring-brand-cyan/25"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(['voice.prompt.0', 'voice.prompt.1', 'voice.prompt.2'] as const).map((promptKey) => (
              <button
                key={promptKey}
                type="button"
                onClick={() => processTranscript(t(promptKey))}
                className="rounded-full border border-surface-border bg-surface-glass px-3 py-1.5 text-xs text-content-secondary hover:border-brand-cyan/50 hover:text-content-primary"
              >
                “{t(promptKey)}”
              </button>
            ))}
          </div>
          <Button
            size="sm"
            disabled={!transcript.trim()}
            leftIcon={<Send className="h-4 w-4" />}
            onClick={() => processTranscript(transcript)}
          >
            {t('voice.sendRequest')}
          </Button>
        </div>
      </div>

      {response ? (
        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel-strong flex items-start gap-4 rounded-3xl p-6"
          role="status"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-gradient text-white">
            <Volume2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-cyan">PataFundi</p>
            <p className="mt-1 text-sm leading-relaxed text-content-primary">{response}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={() => speak(response)}>
                {t('voice.playResponse')}
              </Button>
              {pendingIntent ? (
                <Button size="sm" leftIcon={<CheckCircle2 className="h-4 w-4" />} onClick={() => setPendingIntent(pendingIntent)}>
                  {t('voice.execute')}
                </Button>
              ) : null}
            </div>
          </div>
        </motion.div>
      ) : null}

      <Modal
        open={pendingIntent !== null}
        onClose={() => setPendingIntent(null)}
        title={t('voice.confirmTitle')}
        description={t('voice.confirmDescription')}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPendingIntent(null)}>
              {t('voice.cancel')}
            </Button>
            <Button leftIcon={<AlertTriangle className="h-4 w-4" />} onClick={executeCriticalIntent}>
              {t('voice.execute')}
            </Button>
          </>
        }
      >
        <div className="rounded-2xl border border-amber-400/30 bg-warning-soft/60 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-warning">
            {t('voice.criticalNotice')}
          </p>
          <p className="mt-2 text-sm text-content-primary">“{pendingIntent?.transcript}”</p>
        </div>
      </Modal>
    </section>
  )
}
