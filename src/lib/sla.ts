import type { Priority, Ticket } from '../types'
import { isOpenStatus } from '../types'

/** Clock-hour SLA targets by priority (demo policy, shown in the UI). */
export const SLA_HOURS: Record<Priority, number> = {
  Critical: 4,
  High: 8,
  Medium: 24,
  Low: 72,
}

export type SlaState = 'breached' | 'at-risk' | 'on-track' | 'met' | 'missed'

export function slaDue(ticket: Pick<Ticket, 'createdAt' | 'priority'>): Date {
  return new Date(
    new Date(ticket.createdAt).getTime() + SLA_HOURS[ticket.priority] * 3_600_000,
  )
}

export function slaState(ticket: Ticket, now = new Date()): SlaState {
  const due = slaDue(ticket).getTime()
  if (!isOpenStatus(ticket.status)) {
    const done = ticket.resolvedAt ? new Date(ticket.resolvedAt).getTime() : due
    return done <= due ? 'met' : 'missed'
  }
  const remaining = due - now.getTime()
  if (remaining < 0) return 'breached'
  const atRiskWindow = Math.max(3_600_000, SLA_HOURS[ticket.priority] * 3_600_000 * 0.25)
  return remaining <= atRiskWindow ? 'at-risk' : 'on-track'
}

export function formatDuration(ms: number): string {
  const abs = Math.abs(ms)
  const mins = Math.round(abs / 60_000)
  if (mins < 60) return `${mins}m`
  const hours = Math.floor(mins / 60)
  const remMins = mins % 60
  if (hours < 24) return remMins ? `${hours}h ${remMins}m` : `${hours}h`
  const days = Math.floor(hours / 24)
  const remHours = hours % 24
  return remHours ? `${days}d ${remHours}h` : `${days}d`
}

export function slaLabel(ticket: Ticket, now = new Date()): string {
  const state = slaState(ticket, now)
  const due = slaDue(ticket).getTime()
  if (state === 'met') return 'SLA met'
  if (state === 'missed') return 'SLA missed'
  if (state === 'breached') return `Overdue ${formatDuration(now.getTime() - due)}`
  return `Due in ${formatDuration(due - now.getTime())}`
}

export function ageLabel(ticket: Ticket, now = new Date()): string {
  const end = ticket.resolvedAt ? new Date(ticket.resolvedAt).getTime() : now.getTime()
  return formatDuration(end - new Date(ticket.createdAt).getTime())
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso))
}
