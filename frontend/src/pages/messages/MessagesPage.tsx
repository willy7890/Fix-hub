import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  FileText,
  Image as ImageIcon,
  Mic,
  MoreVertical,
  Reply,
  Send,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react'
import { DemoDataBanner } from '@/components/domain/DemoDataBanner'
import { Badge, Button, EmptyState, Modal, Skeleton, useToast } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useI18n } from '@/context/I18nContext'
import { dataService } from '@/services/dataService'
import { formatTSh } from '@/utils/format'
import type { ChatMessage, Conversation, QuoteStatus } from '@/types/domain'

export function MessagesPage() {
  const { t } = useI18n()
  const { token } = useAuth()
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const [conversations, setConversations] = useState<Conversation[]>([])
  const [live, setLive] = useState(false)
  const [loading, setLoading] = useState(true)
  const initialConversationRef = useRef(searchParams.get('conversation'))
  const [activeId, setActiveId] = useState<string | null>(initialConversationRef.current)
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState('')
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null)
  const [counterOpen, setCounterOpen] = useState(false)
  const [counterAmount, setCounterAmount] = useState('')
  const [reportOpen, setReportOpen] = useState(false)
  const [reportReason, setReportReason] = useState('Inappropriate behaviour')
  const [blocked, setBlocked] = useState(false)
  const [mobileThreadOpen, setMobileThreadOpen] = useState(false)
  const threadEndRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    dataService
      .getConversations(token)
      .then((result) => {
        if (!active) return
        setConversations(result.data)
        setLive(result.live)
        if (!initialConversationRef.current && result.data[0]) {
          setActiveId(result.data[0].id)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token])

  const filteredConversations = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return conversations
    return conversations.filter(
      (conversation) =>
        conversation.participantName.toLowerCase().includes(term) ||
        conversation.lastMessage.toLowerCase().includes(term) ||
        conversation.linkedEntity.label.toLowerCase().includes(term),
    )
  }, [conversations, search])

  const active = useMemo(
    () => conversations.find((conversation) => conversation.id === activeId) ?? null,
    [conversations, activeId],
  )

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [active?.messages.length])

  const selectConversation = (id: string) => {
    setActiveId(id)
    setSearchParams({ conversation: id })
    setReplyTo(null)
    setMobileThreadOpen(true)
    setConversations((current) =>
      current.map((conversation) => (conversation.id === id ? { ...conversation, unreadCount: 0 } : conversation)),
    )
  }

  const appendMessage = async (message: Omit<ChatMessage, 'id' | 'createdAt' | 'delivered' | 'read'>) => {
    if (!active) return
    const next: ChatMessage = {
      ...message,
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      delivered: true,
      read: false,
    }
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === active.id
          ? { ...conversation, messages: [...conversation.messages, next], lastMessage: message.text ?? message.attachmentName ?? '', lastMessageAt: next.createdAt }
          : conversation,
      ),
    )
    if (message.type === 'TEXT') setDraft('')
    setReplyTo(null)
    const result = await dataService.sendMessage(active.id, next, token)
    toast.success(t('messages.messageSent'), result.live ? undefined : t('messages.demoChat'))
  }

  const setQuoteStatus = (messageId: string, status: QuoteStatus) => {
    if (!active) return
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === active.id
          ? {
              ...conversation,
              messages: conversation.messages.map((message) =>
                message.id === messageId ? { ...message, quoteStatus: status } : message,
              ),
            }
          : conversation,
      ),
    )
  }

  if (loading) {
    return (
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-96 rounded-3xl" />
        <Skeleton className="h-96 rounded-3xl lg:col-span-2" />
      </div>
    )
  }

  return (
    <section aria-labelledby="messages-heading" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 id="messages-heading" className="text-3xl font-extrabold tracking-tight text-content-primary sm:text-4xl">
            {t('messages.title')}
          </h1>
          <p className="mt-1.5 text-sm text-content-secondary">{t('messages.subtitle')}</p>
        </div>
        <Badge variant="brand" mono>
          {conversations.reduce((sum, item) => sum + item.unreadCount, 0)} {t('common.unread')}
        </Badge>
      </div>

      <DemoDataBanner live={live} />

      <div className="glass-panel grid min-h-[620px] overflow-hidden rounded-3xl lg:grid-cols-[310px_1fr]">
        <aside className={`flex flex-col border-r border-surface-border ${mobileThreadOpen ? 'hidden lg:flex' : 'flex'}`}>
          <div className="border-b border-surface-border p-4">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('messages.search')}
              aria-label={t('messages.search')}
              className="h-10 w-full rounded-xl border border-surface-border bg-surface-glass px-3.5 text-sm text-content-primary outline-none focus:border-brand-cyan/70"
            />
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {filteredConversations.map((conversation) => (
              <button
                key={conversation.id}
                type="button"
                onClick={() => selectConversation(conversation.id)}
                className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition-colors ${
                  activeId === conversation.id
                    ? 'border-brand-cyan/40 bg-info-soft/60'
                    : 'border-transparent hover:bg-white/5'
                }`}
              >
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-xs font-bold text-white">
                  {conversation.participantInitials}
                  {conversation.online ? (
                    <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-surface-base bg-emerald-400" />
                  ) : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold text-content-primary">{conversation.participantName}</span>
                    <span className="shrink-0 text-[10px] text-content-muted">{conversation.lastMessageAt}</span>
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-content-secondary">{conversation.lastMessage}</span>
                  <span className="mt-1 block truncate text-[10px] text-info">
                    {t('messages.linkedTo', { type: t(`messages.type.${conversation.linkedEntity.type.toLowerCase()}` as 'messages.type.quote') })}
                  </span>
                </span>
                {conversation.unreadCount > 0 ? (
                  <Badge variant="brand" mono>{conversation.unreadCount}</Badge>
                ) : null}
              </button>
            ))}
          </div>
        </aside>

        <div className={`flex flex-col ${mobileThreadOpen ? 'flex' : 'hidden lg:flex'}`}>
          {!active ? (
            <EmptyState title={t('messages.noConversation')} />
          ) : (
            <>
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-surface-border p-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMobileThreadOpen(false)}
                    className="rounded-lg p-1.5 text-content-muted hover:text-content-primary lg:hidden"
                    aria-label={t('common.back')}
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-gradient text-xs font-bold text-white">
                    {active.participantInitials}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-content-primary">{active.participantName}</p>
                    <p className="text-xs text-content-muted">
                      {active.participantRole} · {active.online ? t('common.online') : t('common.offline')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="hidden rounded-xl border border-surface-border bg-surface-glass px-3 py-1.5 text-xs sm:block">
                    <span className="text-content-muted">{t('messages.linkedTo', { type: active.linkedEntity.type })}: </span>
                    <span className="font-semibold text-content-primary">{active.linkedEntity.label}</span>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<MoreVertical className="h-4 w-4" />}
                    onClick={() => setReportOpen(true)}
                  >
                    {t('messages.reportBlock')}
                  </Button>
                </div>
              </header>

              <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-6">
                {active.messages.map((message) => {
                  if (message.type === 'SYSTEM') {
                    return (
                      <div key={message.id} className="flex justify-center">
                        <span className="rounded-full border border-surface-border bg-surface-glass px-3 py-1 text-[11px] text-content-muted">
                          {message.text} · {message.createdAt}
                        </span>
                      </div>
                    )
                  }
                  const mine = message.sender === 'me'
                  return (
                    <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] space-y-1.5 sm:max-w-[72%] ${mine ? 'items-end' : 'items-start'} flex flex-col`}>
                        {message.replyTo ? (
                          <div className="w-full rounded-xl border-l-2 border-brand-cyan bg-surface-glass px-3 py-1.5 text-[11px] text-content-muted">
                            {t('messages.reply')}: {message.replyTo.preview}
                          </div>
                        ) : null}
                        {message.type === 'QUOTE' && message.quote ? (
                          <div className="w-full min-w-[260px] rounded-2xl border border-brand-cyan/35 bg-info-soft/70 p-4">
                            <div className="flex items-center justify-between gap-2">
                              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-info">
                                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                                {t('messages.quoteTitle')}
                              </p>
                              {message.quoteStatus ? <Badge variant={message.quoteStatus === 'ACCEPTED' ? 'success' : 'warning'} mono>{message.quoteStatus}</Badge> : null}
                            </div>
                            <p className="mt-2 font-mono text-2xl font-extrabold text-content-primary tabular-nums">
                              {formatTSh(message.quote.amountTSh)}
                            </p>
                            <ul className="mt-2 space-y-1 text-xs text-content-secondary">
                              {message.quote.items.map((item) => <li key={item}>• {item}</li>)}
                            </ul>
                            <p className="mt-2 text-[11px] text-content-muted">
                              {message.quote.durationLabel} · {message.quote.validUntil}
                            </p>
                            {message.quoteStatus === 'PENDING' ? (
                              <div className="mt-3 flex flex-wrap gap-2">
                                <Button
                                  size="sm"
                                  leftIcon={<Check className="h-3.5 w-3.5" />}
                                  onClick={() => {
                                    setQuoteStatus(message.id, 'ACCEPTED')
                                    toast.success(t('messages.quoteAccepted'))
                                  }}
                                >
                                  {t('messages.accept')}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => {
                                    setCounterAmount(String(message.quote?.amountTSh ?? ''))
                                    setCounterOpen(true)
                                  }}
                                >
                                  {t('messages.counterOffer')}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setQuoteStatus(message.id, 'REJECTED')
                                    toast.info(t('messages.quoteRejected'))
                                  }}
                                >
                                  {t('messages.reject')}
                                </Button>
                              </div>
                            ) : null}
                          </div>
                        ) : null}

                        {message.type === 'IMAGE' || message.type === 'DOCUMENT' ? (
                          <div className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-sm ${mine ? 'bg-brand-gradient text-white' : 'glass-panel text-content-primary'}`}>
                            {message.type === 'IMAGE' ? <ImageIcon className="h-4 w-4" aria-hidden="true" /> : <FileText className="h-4 w-4" aria-hidden="true" />}
                            <span>{message.attachmentName ?? message.text}</span>
                          </div>
                        ) : message.type === 'VOICE' ? (
                          <div className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm ${mine ? 'bg-brand-gradient text-white' : 'glass-panel text-content-primary'}`}>
                            <Mic className="h-4 w-4" aria-hidden="true" />
                            <span>{t('messages.voiceNote')} · 0:{String(message.durationSeconds ?? 10).padStart(2, '0')}</span>
                          </div>
                        ) : message.type === 'TEXT' ? (
                          <div
                            className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                              mine ? 'bg-brand-gradient text-white' : 'glass-panel text-content-primary'
                            }`}
                          >
                            {message.text}
                          </div>
                        ) : null}

                        <div className="flex items-center gap-2 px-1 text-[10px] text-content-muted">
                          <span>{message.createdAt}</span>
                          {mine ? <span>· {message.read ? t('messages.read') : t('messages.delivered')}</span> : null}
                          {!mine ? (
                            <button
                              type="button"
                              onClick={() => setReplyTo(message)}
                              className="inline-flex items-center gap-1 hover:text-brand-cyan"
                            >
                              <Reply className="h-3 w-3" aria-hidden="true" />
                              {t('messages.reply')}
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  )
                })}
                <div ref={threadEndRef} />
              </div>

              {blocked ? (
                <div className="border-t border-surface-border bg-danger-soft/40 p-4 text-center text-xs text-danger">
                  {t('messages.reportSubmitted')}
                </div>
              ) : (
                <form
                  onSubmit={(event) => {
                    event.preventDefault()
                    if (!draft.trim()) return
                    void appendMessage({
                      sender: 'me',
                      type: 'TEXT',
                      text: draft.trim(),
                      replyTo: replyTo ? { id: replyTo.id, preview: replyTo.text?.slice(0, 60) ?? '' } : undefined,
                    })
                  }}
                  className="border-t border-surface-border p-3 sm:p-4"
                >
                  {replyTo ? (
                    <div className="mb-2 flex items-center justify-between rounded-xl border border-brand-cyan/30 bg-info-soft/50 px-3 py-1.5 text-xs text-content-secondary">
                      <span>{t('messages.reply')}: {replyTo.text?.slice(0, 70)}</span>
                      <button type="button" onClick={() => setReplyTo(null)} aria-label={t('messages.cancelReply')}>
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ) : null}
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      aria-label={t('messages.attach')}
                      onClick={() =>
                        void appendMessage({ sender: 'me', type: 'IMAGE', text: t('messages.attach'), attachmentName: 'site-photo.jpg' })
                      }
                    >
                      <ImageIcon className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      aria-label={t('messages.voiceNote')}
                      onClick={() => void appendMessage({ sender: 'me', type: 'VOICE', text: t('messages.voiceNote'), durationSeconds: 8 })}
                    >
                      <Mic className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <input
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      placeholder={t('messages.placeholder')}
                      aria-label={t('messages.placeholder')}
                      className="h-11 flex-1 rounded-xl border border-surface-border bg-surface-glass px-4 text-sm text-content-primary outline-none focus:border-brand-cyan/70"
                    />
                    <Button type="submit" size="sm" leftIcon={<Send className="h-4 w-4" />}>
                      {t('messages.send')}
                    </Button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>

      <Modal
        open={counterOpen}
        onClose={() => setCounterOpen(false)}
        title={t('messages.counterOffer')}
        size="sm"
      >
        <form
          onSubmit={(event) => {
            event.preventDefault()
            const amount = Number(counterAmount)
            if (!amount || !active) return
            const latestQuote = [...active.messages].reverse().find((message) => message.type === 'QUOTE')
            setQuoteStatus(latestQuote?.id ?? '', 'COUNTERED')
            void appendMessage({
              sender: 'me',
              type: 'TEXT',
              text: `${t('messages.counterAmount')}: ${formatTSh(amount)}`,
            })
            setCounterOpen(false)
            toast.success(t('messages.counterSent'))
          }}
          className="space-y-4"
        >
          <label htmlFor="counter-amount" className="block text-xs font-semibold uppercase tracking-wider text-content-secondary">
            {t('messages.counterAmount')}
          </label>
          <input
            id="counter-amount"
            type="number"
            min={1000}
            step={1000}
            required
            value={counterAmount}
            onChange={(event) => setCounterAmount(event.target.value)}
            className="h-12 w-full rounded-xl border border-surface-border bg-surface-glass px-4 font-mono text-sm text-content-primary outline-none focus:border-brand-cyan/70"
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setCounterOpen(false)}>{t('common.cancel')}</Button>
            <Button type="submit">{t('messages.sendCounter')}</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title={t('messages.reportTitle')}
        description={t('messages.reportDescription')}
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="report-reason" className="block text-xs font-semibold uppercase tracking-wider text-content-secondary">
              {t('messages.reportReason')}
            </label>
            <select
              id="report-reason"
              value={reportReason}
              onChange={(event) => setReportReason(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-surface-border bg-surface-glass px-3 text-sm text-content-primary"
            >
              <option value="Inappropriate behaviour">Inappropriate behaviour</option>
              <option value="Fraudulent quotation">Fraudulent quotation</option>
              <option value="No-show">No-show</option>
              <option value="Spam">Spam</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setReportOpen(false)}>{t('common.cancel')}</Button>
            <Button
              variant="danger"
              leftIcon={<ShieldAlert className="h-4 w-4" />}
              onClick={() => {
                setBlocked(true)
                setReportOpen(false)
                toast.warning(t('messages.reportSubmitted'))
              }}
            >
              {t('messages.submitReport')}
            </Button>
          </div>
        </div>
      </Modal>
    </section>
  )
}
