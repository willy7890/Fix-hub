import type { LucideIcon } from 'lucide-react'
import {
  BriefcaseBusiness,
  CalendarDays,
  Compass,
  HelpCircle,
  Home,
  LayoutDashboard,
  MessageSquare,
  Mic,
  Settings,
  Sparkles,
  User,
  Wallet,
} from 'lucide-react'
import type { TranslationKey } from '@/i18n/dictionary'
import type { AccountRole } from '@/types/api'

export interface NavItem {
  id: string
  labelKey: TranslationKey
  icon: LucideIcon
  to?: string
  comingSoon?: boolean
  badge?: number
  roles?: AccountRole[]
  children?: NavItem[]
}

export const sidebarNavGroups: Array<{ id: string; labelKey: TranslationKey; items: NavItem[] }> = [
  {
    id: 'main',
    labelKey: 'nav.group.main',
    items: [
      { id: 'home', labelKey: 'nav.home', icon: Home, to: '/' },
      {
        id: 'workspace',
        labelKey: 'nav.workspace',
        icon: LayoutDashboard,
        to: '/workspace',
        children: import.meta.env.DEV
          ? [
              {
                id: 'customer',
                labelKey: 'nav.dashboard',
                icon: Sparkles,
                to: '/preview/dashboard?role=customer',
              },
              {
                id: 'provider',
                labelKey: 'nav.earnings',
                icon: Wallet,
                to: '/preview/dashboard?role=fundi',
              },
            ]
          : [
              { id: 'customer', labelKey: 'nav.dashboard', icon: Sparkles, to: '/customer' },
              { id: 'provider', labelKey: 'nav.earnings', icon: Wallet, to: '/provider' },
            ],
      },
    ],
  },
  {
    id: 'marketplace',
    labelKey: 'nav.group.marketplace',
    items: [
      {
        id: 'discover',
        labelKey: 'nav.discover',
        icon: Compass,
        to: '/discover',
        children: [
          { id: 'services', labelKey: 'nav.services', icon: Sparkles, to: '/discover' },
          {
            id: 'recommendations',
            labelKey: 'nav.recommendations',
            icon: Sparkles,
            to: '/recommendations',
          },
        ],
      },
      { id: 'jobs', labelKey: 'nav.jobs', icon: BriefcaseBusiness, to: '/customer' },
      { id: 'messages', labelKey: 'nav.messages', icon: MessageSquare, to: '/messages', badge: 2 },
      { id: 'voice', labelKey: 'nav.voice', icon: Mic, to: '/voice' },
      { id: 'schedule', labelKey: 'nav.schedule', icon: CalendarDays, to: '/customer' },
    ],
  },
  {
    id: 'account',
    labelKey: 'nav.group.account',
    items: [
      { id: 'profile', labelKey: 'nav.profile', icon: User, to: '/workspace' },
      { id: 'settings', labelKey: 'nav.settings', icon: Settings, to: '/workspace#preferences' },
      { id: 'help', labelKey: 'nav.help', icon: HelpCircle, to: '/workspace#support' },
    ],
  },
]

export const mobileBottomNav: NavItem[] = [
  { id: 'home', labelKey: 'nav.home', icon: Home, to: '/' },
  { id: 'discover', labelKey: 'nav.discover', icon: Compass, to: '/discover' },
  { id: 'jobs', labelKey: 'nav.jobs', icon: BriefcaseBusiness, to: '/customer' },
  { id: 'chat', labelKey: 'nav.chat', icon: MessageSquare, to: '/messages', badge: 2 },
  { id: 'profile', labelKey: 'nav.profile', icon: User, to: '/workspace' },
]

export const allNavItems: NavItem[] = sidebarNavGroups.flatMap((group) =>
  group.items.flatMap((item) => [item, ...(item.children ?? [])]),
)
