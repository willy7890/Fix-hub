import { useState } from 'react'
import type { MouseEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { BadgeCheck } from 'lucide-react'
import { useI18n } from '@/context/I18nContext'
import { IMAGES } from '@/services/publicFundis'

interface BentoTileProps {
  src: string
  label: string
  floatDuration: number
  delay: number
  reduced: boolean
  className?: string
}

function BentoTile({ src, label, floatDuration, delay, reduced, className }: BentoTileProps) {
  const [hovered, setHovered] = useState(false)
  const [pointer, setPointer] = useState({ x: 0, y: 0 })

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    if (reduced) return
    const rect = event.currentTarget.getBoundingClientRect()
    const dx = (event.clientX - rect.left) / rect.width - 0.5
    const dy = (event.clientY - rect.top) / rect.height - 0.5
    setPointer({ x: dx * -10, y: dy * -8 })
  }

  const paused = hovered || reduced

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false)
        setPointer({ x: 0, y: 0 })
      }}
      onMouseMove={handleMove}
      className={`group relative overflow-hidden rounded-2xl bg-surface-elevated ${className ?? ''}`}
    >
      <motion.div
        aria-hidden="true"
        animate={paused ? { y: 0 } : { y: [0, -8, 0] }}
        transition={
          paused
            ? { type: 'spring', stiffness: 260, damping: 26 }
            : { duration: floatDuration, repeat: Infinity, ease: 'easeInOut', delay }
        }
        className="gpu-accelerated absolute -inset-2.5"
      >
        <motion.img
          src={src}
          alt=""
          animate={
            paused
              ? { scale: 1.04, x: pointer.x, y: pointer.y }
              : { scale: [1, 1.06, 1], x: [0, -5, 0], y: [0, -3, 0] }
          }
          transition={
            paused
              ? { type: 'spring', stiffness: 220, damping: 24 }
              : { duration: floatDuration * 1.15, repeat: Infinity, ease: 'easeInOut', delay }
          }
          className="gpu-accelerated h-full w-full object-cover object-top"
        />
      </motion.div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080B2B]/55 via-transparent to-transparent" />

      <AnimatePresence>
        {hovered ? (
          <motion.span
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#080B2B]/85 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#00C8F0]" aria-hidden="true" />
            {label}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export function HeroPhotoGrid() {
  const { t } = useI18n()
  const shouldReduceMotion = Boolean(useReducedMotion())

  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <BentoTile
          src={IMAGES.electrical}
          label={t('landing.categories.electrical')}
          floatDuration={6}
          delay={0}
          reduced={shouldReduceMotion}
          className="col-span-1 row-span-1 h-[300px] min-w-0 sm:h-[420px]"
        />
        <BentoTile
          src={IMAGES.it}
          label={t('landing.categories.it')}
          floatDuration={7.5}
          delay={0.6}
          reduced={shouldReduceMotion}
          className="col-span-1 row-span-1 h-[144px] min-w-0 sm:h-[202px]"
        />
        <BentoTile
          src={IMAGES.carpentry}
          label={t('landing.categories.carpentry')}
          floatDuration={8.5}
          delay={1.2}
          reduced={shouldReduceMotion}
          className="col-span-1 row-span-1 h-[144px] min-w-0 sm:h-[202px]"
        />
      </div>

      <div className="mt-3 flex items-center justify-end sm:mt-4">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-[#080B2B]/85 px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-lg backdrop-blur-md">
          <BadgeCheck className="h-3.5 w-3.5 text-[#00C8F0]" aria-hidden="true" />
          {t('landing.hero.badgeVerified')}
        </span>
      </div>
    </div>
  )
}
