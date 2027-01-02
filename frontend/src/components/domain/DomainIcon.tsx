import {
  CalendarClock,
  Car,
  Droplets,
  Hammer,
  Paintbrush,
  Snowflake,
  Sparkles,
  WashingMachine,
  Wrench,
  Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const iconMap: Record<string, LucideIcon> = {
  Zap,
  Droplets,
  Snowflake,
  Hammer,
  Paintbrush,
  WashingMachine,
  Car,
  Sparkles,
  CalendarClock,
  Wrench,
}

export function DomainIcon({ name, className }: { name: string; className?: string }) {
  const Icon = iconMap[name] ?? Wrench
  return <Icon className={className} aria-hidden="true" />
}
