import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/utils/cn'

export interface PaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  className?: string
  ariaLabel?: string
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  className,
  ariaLabel = 'Pagination',
}: PaginationProps) {
  if (totalPages <= 1) return null

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)

  return (
    <nav aria-label={ariaLabel} className={cn('flex items-center justify-center gap-1.5', className)}>
      <button
        type="button"
        onClick={() => onPageChange(Math.max(1, page - 1))}
        disabled={page <= 1}
        aria-label="Previous page"
        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-surface-border bg-surface-glass text-content-secondary transition-colors hover:border-brand-cyan/50 hover:text-content-primary disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
      {pages.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onPageChange(item)}
          aria-current={item === page ? 'page' : undefined}
          aria-label={`Page ${item}`}
          className={cn(
            'tabular-nums inline-flex h-9 min-w-9 items-center justify-center rounded-xl border px-2 text-xs font-semibold transition-colors',
            item === page
              ? 'border-brand-cyan/50 bg-brand-gradient text-white'
              : 'border-surface-border bg-surface-glass text-content-secondary hover:border-brand-cyan/40',
          )}
        >
          {item}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        disabled={page >= totalPages}
        aria-label="Next page"
        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-surface-border bg-surface-glass text-content-secondary transition-colors hover:border-brand-cyan/50 hover:text-content-primary disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  )
}
