import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useI18n } from '@/context/I18nContext'
import type { TranslationKey } from '@/i18n/dictionary'

const cycleKeys: TranslationKey[] = [
  'landing.hero.cycle.0',
  'landing.hero.cycle.1',
  'landing.hero.cycle.2',
  'landing.hero.cycle.3',
  'landing.hero.cycle.4',
]

export interface TypewriterCycleProps {
  className?: string
  intervalMs?: number
  lead?: string
  phrases?: string[]
}

export function TypewriterCycle({ className, intervalMs = 2800, lead, phrases }: TypewriterCycleProps) {
  const { t, language } = useI18n()
  const shouldReduceMotion = useReducedMotion()
  const [index, setIndex] = useState(0)
  const phraseSignature = phrases?.join('|')
  const cycleLength = phrases && phrases.length > 0 ? phrases.length : cycleKeys.length

  useEffect(() => {
    setIndex(0)
  }, [language, phraseSignature])

  useEffect(() => {
    if (shouldReduceMotion || cycleLength <= 1) return
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % cycleLength)
    }, intervalMs)
    return () => window.clearInterval(timer)
  }, [cycleLength, intervalMs, shouldReduceMotion])

  const activePhrase = phrases && phrases.length > 0
    ? phrases[index % phrases.length] ?? ''
    : t(cycleKeys[index] ?? 'landing.hero.cycle.0')
  const activeLead = lead ?? t('landing.hero.lead')

  return (
    <span className={className} aria-live="off">
      <span className="block text-content-primary">{activeLead}</span>
      <span key={language} className="mt-1 block min-h-[1.16em] leading-[1.16] text-brand-cyan">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={`${language}-${index}`}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="inline-block"
          >
            {activePhrase}
          </motion.span>
        </AnimatePresence>
        <motion.span
          aria-hidden="true"
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: [1, 1, 0, 0] }}
          transition={shouldReduceMotion ? { duration: 0 } : { duration: 1.05, times: [0, 0.5, 0.5, 1], repeat: Infinity }}
          className="ml-0.5 inline-block font-light text-brand-cyan/90"
        >
          |
        </motion.span>
      </span>
    </span>
  )
}
