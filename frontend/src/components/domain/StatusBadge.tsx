import { Badge } from '@/components/ui'
import type { BadgeVariant } from '@/components/ui'
import type { EscrowStatus, JobStatus } from '@/types/domain'

const jobStatusStyles: Record<JobStatus, BadgeVariant> = {
  PENDING: 'warning',
  QUOTED: 'brand',
  ACCEPTED: 'brand',
  CONFIRMED: 'brand',
  IN_PROGRESS: 'brand',
  COMPLETED: 'success',
  CANCELLED: 'danger',
  DISPUTED: 'danger',
}

const escrowStatusStyles: Record<EscrowStatus, BadgeVariant> = {
  PENDING: 'warning',
  HELD_IN_ESCROW: 'success',
  RELEASED: 'neutral',
  REFUNDED: 'neutral',
  DISPUTED: 'danger',
}

export function JobStatusBadge({ status }: { status: JobStatus }) {
  return <Badge variant={jobStatusStyles[status]} mono>{status.replace(/_/g, ' ')}</Badge>
}

export function EscrowStatusBadge({ status }: { status: EscrowStatus }) {
  return <Badge variant={escrowStatusStyles[status]} mono>{status.replace(/_/g, ' ')}</Badge>
}
