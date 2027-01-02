export type AvailabilityStatus = 'AVAILABLE' | 'BUSY' | 'OFFLINE'

export type JobStatus =
  | 'PENDING'
  | 'QUOTED'
  | 'ACCEPTED'
  | 'CONFIRMED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'DISPUTED'

export type RecommendationSection =
  | 'RECOMMENDED_FOR_YOU'
  | 'POPULAR_NEARBY'
  | 'TRENDING_SERVICES'
  | 'RELATED_SERVICES'
  | 'MAINTENANCE_REMINDERS'

export type RecommendationFeedback = 'HELPFUL' | 'NOT_HELPFUL' | 'DISMISS'

export type MessageType = 'TEXT' | 'IMAGE' | 'DOCUMENT' | 'VOICE' | 'SYSTEM' | 'QUOTE'

export type QuoteStatus = 'PENDING' | 'ACCEPTED' | 'COUNTERED' | 'REJECTED'

export type VoiceState =
  | 'IDLE'
  | 'REQUESTING_PERMISSION'
  | 'LISTENING'
  | 'PROCESSING'
  | 'TRANSCRIBING'
  | 'THINKING'
  | 'SPEAKING'
  | 'ERROR'

export type CriticalVoiceIntent =
  | 'CREATE_SERVICE_REQUEST'
  | 'CREATE_BOOKING'
  | 'ACCEPT_QUOTE'
  | 'CANCEL_BOOKING'

export type PaymentMethodType = 'MPESA' | 'TIGO_PESA' | 'AIRTEL_MONEY' | 'CARD'

export type EscrowStatus = 'PENDING' | 'HELD_IN_ESCROW' | 'RELEASED' | 'REFUNDED' | 'DISPUTED'

export interface MultiCriteriaRating {
  quality: number
  timeliness: number
  pricing: number
  communication: number
  professionalism: number
}

export interface ServiceReview {
  id: string
  author: string
  rating: number
  criteria: MultiCriteriaRating
  comment: string
  createdAt: string
  jobTitle: string
}

export interface ServiceProvider {
  id: string
  name: string
  avatarInitials: string
  verified: boolean
  trustedFundi: boolean
  rating: number
  reviewCount: number
  completedJobs: number
  experienceYears: number
  responseMinutes: number
  availability: AvailabilityStatus
  distanceKm: number
  location: string
  skills: string[]
}

export interface ServiceListing {
  id: string
  title: string
  categoryId: string
  categoryName: string
  description: string
  priceTSh: number
  priceUnit: string
  imageGradient: string
  iconName: string
  provider: ServiceProvider
  matchScore: number
  explanation: string
  tags: string[]
  emergencyAvailable: boolean
  warrantyDays: number
  gallery: string[]
  reviews: ServiceReview[]
}

export interface ServiceCategoryDTO {
  id: string
  name: string
  iconName: string
  count: number
  gradient: string
}

export interface ServiceRequestPayload {
  serviceId: string
  title: string
  description: string
  budgetTSh: number
  preferredTime: string
  priority: 'STANDARD' | 'EMERGENCY'
  location: string
}

export interface CustomerStat {
  id: string
  label: string
  value: number
  delta?: string
  iconName: string
  tone: 'brand' | 'success' | 'warning' | 'neutral'
}

export interface CustomerJob {
  id: string
  title: string
  providerName: string
  status: JobStatus
  progress: number
  priceTSh: number
  dueLabel: string
  serviceId: string
  escrowStatus: EscrowStatus
}

export interface BookingItem {
  id: string
  title: string
  providerName: string
  dateLabel: string
  timeLabel: string
  location: string
  status: JobStatus
  priceTSh: number
}

export interface ActivityItem {
  id: string
  title: string
  description: string
  timeLabel: string
  tone: 'brand' | 'success' | 'warning' | 'neutral'
}

export interface NotificationItem {
  id: string
  title: string
  body: string
  timeLabel: string
  read: boolean
  channel: 'IN_APP' | 'SMS' | 'EMAIL'
}

export interface RecommendationItemDTO {
  id: string
  serviceId: string
  title: string
  subtitle: string
  reason: string
  section: RecommendationSection
  priceTSh: number
  rating: number
  distanceKm: number
  matchScore: number
  imageGradient: string
  iconName: string
  providerName: string
  verified: boolean
}

export interface CustomerDashboardDTO {
  stats: CustomerStat[]
  activeJobs: CustomerJob[]
  upcomingBookings: BookingItem[]
  recentActivity: ActivityItem[]
  savedItems: RecommendationItemDTO[]
  notifications: NotificationItem[]
  recommendations: RecommendationItemDTO[]
  unreadMessages: number
}

export interface ProviderJobDTO {
  id: string
  title: string
  customerName: string
  status: 'AVAILABLE' | 'PENDING' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED'
  priceTSh: number
  location: string
  distanceKm: number
  postedAt: string
  urgency: 'STANDARD' | 'EMERGENCY'
  description: string
}

export interface EarningsPoint {
  label: string
  amount: number
  jobs: number
}

export interface TransactionDTO {
  id: string
  title: string
  dateLabel: string
  amountTSh: number
  type: 'CREDIT' | 'DEBIT' | 'PAYOUT'
  status: 'COMPLETED' | 'PENDING' | 'HELD_IN_ESCROW' | 'FAILED'
  method: string
}

export interface ProviderDashboardDTO {
  kpis: Array<{ id: string; label: string; value: number; prefix?: string; tone: 'brand' | 'success' | 'warning' | 'neutral' }>
  jobs: ProviderJobDTO[]
  availability: AvailabilityStatus
  workingDays: string[]
  workingHours: { from: string; to: string }
  serviceArea: { region: string; radiusKm: number; districts: string[] }
  earningsSeries: EarningsPoint[]
  transactions: TransactionDTO[]
  rating: number
  acceptanceRate: number
  responseMinutes: number
}

export interface QuotePayload {
  amountTSh: number
  laborTSh: number
  materialsTSh: number
  durationLabel: string
  validUntil: string
  items: string[]
}

export interface ChatMessage {
  id: string
  sender: 'me' | 'them' | 'system'
  type: MessageType
  text?: string
  attachmentName?: string
  durationSeconds?: number
  quote?: QuotePayload
  quoteStatus?: QuoteStatus
  createdAt: string
  delivered: boolean
  read: boolean
  replyTo?: { id: string; preview: string }
}

export interface Conversation {
  id: string
  participantName: string
  participantInitials: string
  participantRole: string
  online: boolean
  lastMessage: string
  lastMessageAt: string
  unreadCount: number
  linkedEntity: { type: 'REQUEST' | 'QUOTE' | 'BOOKING' | 'JOB'; label: string; amountTSh?: number }
  messages: ChatMessage[]
}

export interface VoiceIntentResult {
  intent: CriticalVoiceIntent | 'SEARCH_SERVICES' | 'GET_STATUS' | 'UNKNOWN'
  critical: boolean
  transcript: string
  responseText: string
  suggestedServiceId?: string
  payload?: Record<string, string | number>
}

export interface ApiResult<T> {
  data: T
  live: boolean
}
