import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  AlertTriangle, ArrowUpDown, Building2, CalendarDays, CheckCircle2, Clock,
  Flame, Inbox, LayoutDashboard, LifeBuoy, MessageSquare, Pencil, Plus,
  RotateCcw, Search, Send, ShieldAlert, Ticket as TicketIcon, Timer, Trash2,
  User, X,
} from 'lucide-react'
import type { Category, Priority, Status, Ticket } from './types'
import {
  ASSIGNEES, CATEGORIES, CURRENT_USER, DEPARTMENTS, PRIORITIES, STATUSES, isOpenStatus,
} from './types'
import { seedTickets } from './data/seed'
import { SLA_HOURS, ageLabel, formatDate, formatDateTime, slaDue, slaLabel, slaState } from './lib/sla'

const STORAGE_KEY = 'it-support-dashboard:v1'
type SortKey = 'sla' | 'priority' | 'newest' | 'oldest'
type StatusFilter = 'All' | Status | 'Breached' | 'AtRisk'

const PRIORITY_WEIGHT: Record<Priority, number> = { Critical: 4, High: 3, Medium: 2, Low: 1 }
const STATUS_COLORS: Record<Status, string> = {
  New: '#2563eb', Open: '#7c3aed', 'In Progress': '#0e7490',
  'On Hold': '#d97706', Resolved: '#059669', Closed: '#64748b',
}
const slug = (s: string) => s.toLowerCase().replace(/\s+/g, '-')

function loadTickets(): Ticket[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Ticket[]
      if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]?.id) return parsed
    }
  } catch { /* corrupted storage -> reseed */ }
  return seedTickets()
}

export default function App() {
  const [tickets, setTickets] = useState<Ticket[]>(loadTickets)
  const [now, setNow] = useState(() => new Date())
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All')
  const [priorityFilter, setPriorityFilter] = useState<'All' | Priority>('All')
  const [categoryFilter, setCategoryFilter] = useState<'All' | Category>('All')
  const [assigneeFilter, setAssigneeFilter] = useState('All')
  const [sort, setSort] = useState<SortKey>('sla')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets)) }, [tickets])
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 3200)
    return () => clearTimeout(t)
  }, [toast])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setSelectedId(null); setShowCreate(false) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const selected = tickets.find((t) => t.id === selectedId) ?? null

  const stats = useMemo(() => {
    const open = tickets.filter((t) => isOpenStatus(t.status))
    const weekAgo = now.getTime() - 7 * 24 * 3_600_000
    const todayStart = new Date(now); todayStart.setHours(0, 0, 0, 0)
    return {
      open: open.length,
      inProgress: tickets.filter((t) => t.status === 'In Progress').length,
      newCount: tickets.filter((t) => t.status === 'New').length,
      resolvedToday: tickets.filter((t) => t.resolvedAt && new Date(t.resolvedAt) >= todayStart).length,
      resolvedWeek: tickets.filter((t) => t.resolvedAt && new Date(t.resolvedAt).getTime() >= weekAgo).length,
      breached: open.filter((t) => slaState(t, now) === 'breached').length,
      atRisk: open.filter((t) => slaState(t, now) === 'at-risk').length,
      unassigned: open.filter((t) => t.assignee === 'Unassigned').length,
    }
  }, [tickets, now])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = tickets.filter((t) => {
      if (statusFilter === 'Breached' && slaState(t, now) !== 'breached') return false
      if (statusFilter === 'AtRisk' && slaState(t, now) !== 'at-risk') return false
      if (statusFilter !== 'All' && statusFilter !== 'Breached' && statusFilter !== 'AtRisk' && t.status !== statusFilter) return false
      if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false
      if (categoryFilter !== 'All' && t.category !== categoryFilter) return false
      if (assigneeFilter !== 'All' && t.assignee !== assigneeFilter) return false
      if (q && !`${t.id} ${t.title} ${t.requester} ${t.department} ${t.assignee} ${t.category}`.toLowerCase().includes(q)) return false
      return true
    })
    const bySla = (a: Ticket, b: Ticket) =>
      Number(isOpenStatus(b.status)) - Number(isOpenStatus(a.status)) || slaDue(a).getTime() - slaDue(b).getTime()
    switch (sort) {
      case 'priority': return list.sort((a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority] || bySla(a, b))
      case 'newest': return list.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
      case 'oldest': return list.sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt))
      default: return list.sort(bySla)
    }
  }, [tickets, query, statusFilter, priorityFilter, categoryFilter, assigneeFilter, sort, now])

  const hasFilters = Boolean(query) || statusFilter !== 'All' || priorityFilter !== 'All' || categoryFilter !== 'All' || assigneeFilter !== 'All'
  const clearFilters = () => {
    setQuery(''); setStatusFilter('All'); setPriorityFilter('All'); setCategoryFilter('All'); setAssigneeFilter('All')
  }

  const patchTicket = (id: string, patch: Partial<Ticket>, activity?: string) => {
    setTickets((prev) => prev.map((t) => {
      if (t.id !== id) return t
      const next: Ticket = { ...t, ...patch, updatedAt: new Date().toISOString() }
      if (patch.status) {
        next.resolvedAt = patch.status === 'Resolved' || patch.status === 'Closed'
          ? (t.resolvedAt ?? new Date().toISOString()) : undefined
      }
      if (activity) {
        next.comments = [...t.comments, {
          id: `c-${Date.now()}`, author: CURRENT_USER, body: activity,
          createdAt: new Date().toISOString(), kind: 'system' as const,
        }]
      }
      return next
    }))
  }

  const addComment = (id: string, body: string) => {
    setTickets((prev) => prev.map((t) => t.id === id ? {
      ...t, updatedAt: new Date().toISOString(),
      comments: [...t.comments, {
        id: `c-${Date.now()}`, author: CURRENT_USER, body,
        createdAt: new Date().toISOString(), kind: 'comment' as const,
      }],
    } : t))
    setToast('Comment added')
  }

  const createTicket = (draft: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt' | 'comments'>) => {
    const maxNum = tickets.reduce((max, t) => {
      const n = Number(t.id.replace(/\D/g, ''))
      return Number.isFinite(n) ? Math.max(max, n) : max
    }, 1000)
    const ticket: Ticket = {
      ...draft, id: `INC-${maxNum + 1}`,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      comments: [{
        id: `c-${Date.now()}`, author: 'System', body: 'Ticket created via support portal.',
        createdAt: new Date().toISOString(), kind: 'system',
      }],
    }
    setTickets((prev) => [ticket, ...prev])
    setShowCreate(false); setSelectedId(ticket.id); setToast(`${ticket.id} created`)
  }

  const resetDemo = () => {
    if (!window.confirm('Reset to the original demo tickets? Your local changes will be lost.')) return
    setTickets(seedTickets()); setSelectedId(null); clearFilters(); setToast('Demo data reset')
  }

  const openTickets = tickets.filter((t) => isOpenStatus(t.status))
  const priorityCounts = PRIORITIES.map((p) => ({ label: p, count: openTickets.filter((t) => t.priority === p).length })).reverse()
  const categoryCounts = CATEGORIES.map((c) => ({ label: c, count: openTickets.filter((t) => t.category === c).length })).filter((c) => c.count > 0)
  const maxBar = Math.max(1, ...priorityCounts.map((c) => c.count), ...categoryCounts.map((c) => c.count))

  const donut = useMemo(() => {
    const total = Math.max(1, tickets.length)
    let acc = 0
    const segments = STATUSES.map((s) => {
      const count = tickets.filter((t) => t.status === s).length
      const start = (acc / total) * 360; acc += count
      const end = (acc / total) * 360
      return { status: s, count, css: `${STATUS_COLORS[s]} ${start}deg ${end}deg` }
    })
    return { segments, background: `conic-gradient(${segments.map((s) => s.css).join(', ')})` }
  }, [tickets])

  const slaHealth = openTickets.length === 0 ? 100
    : Math.round((openTickets.filter((t) => slaState(t, now) === 'on-track').length / openTickets.length) * 100)

  const statCards = [
    { label: 'Open tickets', value: stats.open, hint: `${stats.newCount} new · ${stats.unassigned} unassigned`, icon: Inbox, tone: 'indigo', action: () => setStatusFilter('All') },
    { label: 'In progress', value: stats.inProgress, hint: 'Currently being worked on', icon: Timer, tone: 'cyan', action: () => setStatusFilter('In Progress') },
    { label: 'Resolved (7 days)', value: stats.resolvedWeek, hint: `${stats.resolvedToday} resolved today`, icon: CheckCircle2, tone: 'green', action: () => setStatusFilter('Resolved') },
    { label: 'SLA breached', value: stats.breached, hint: 'Past due — act first', icon: ShieldAlert, tone: 'red', action: () => setStatusFilter('Breached') },
    { label: 'SLA at risk', value: stats.atRisk, hint: 'Due within 25% of target', icon: AlertTriangle, tone: 'amber', action: () => setStatusFilter('AtRisk') },
  ]

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark"><LifeBuoy size={22} /></span>
          <div><strong>HelpDesk</strong><span>Sakura Works K.K. · IT Support</span></div>
        </div>
        <nav className="side-nav" aria-label="Primary">
          <a href="#dashboard" className="active"><LayoutDashboard size={18} /> Dashboard</a>
          <a href="#queue"><TicketIcon size={18} /> Ticket queue</a>
          <button type="button" onClick={() => setShowCreate(true)}><Plus size={18} /> New ticket</button>
        </nav>
        <section className="sla-policy" aria-label="SLA policy">
          <h2><Clock size={15} /> SLA targets</h2>
          <ul>
            {PRIORITIES.slice().reverse().map((p) => (
              <li key={p}><span className={`dot dot-${slug(p)}`} />{p}<b>{SLA_HOURS[p]}h</b></li>
            ))}
          </ul>
          <p>Clock hours from creation. At-risk = final 25% of the target.</p>
        </section>
        <div className="side-user">
          <span className="avatar">HD</span>
          <div><strong>{CURRENT_USER}</strong><span>IT Support / Web Engineering</span></div>
        </div>
      </aside>

      <main className="main" id="dashboard">
        <header className="page-head">
          <div>
            <p className="eyebrow">IT SUPPORT · TOKYO OFFICE</p>
            <h1>Support ticket dashboard</h1>
            <p className="sub">
              {formatDate(now.toISOString())} — triage the queue, watch SLA deadlines,
              and keep requesters updated. Demo data, saved in your browser.
            </p>
          </div>
          <div className="head-actions">
            <button className="btn ghost" type="button" onClick={resetDemo}><RotateCcw size={16} /> Reset demo</button>
            <button className="btn primary" type="button" onClick={() => setShowCreate(true)}><Plus size={17} /> New ticket</button>
          </div>
        </header>

        <section className="stats" aria-label="Ticket statistics">
          {statCards.map((card) => (
            <button key={card.label} type="button" className={`stat tone-${card.tone}`} onClick={card.action}>
              <span className="stat-icon"><card.icon size={19} /></span>
              <span className="stat-value">{card.value}</span>
              <span className="stat-label">{card.label}</span>
              <span className="stat-hint">{card.hint}</span>
            </button>
          ))}
        </section>

        <section className="charts" aria-label="Breakdowns">
          <article className="card">
            <h2>Open by priority</h2>
            {priorityCounts.map((row) => (
              <div className="bar-row" key={row.label}>
                <span>{row.label}</span>
                <div className="bar-track"><div className={`bar-fill fill-${slug(row.label)}`} style={{ width: `${(row.count / maxBar) * 100}%` }} /></div>
                <b>{row.count}</b>
              </div>
            ))}
          </article>
          <article className="card">
            <h2>Open by category</h2>
            {categoryCounts.length === 0 && <p className="muted">No open tickets.</p>}
            {categoryCounts.map((row) => (
              <div className="bar-row" key={row.label}>
                <span>{row.label}</span>
                <div className="bar-track"><div className="bar-fill fill-category" style={{ width: `${(row.count / maxBar) * 100}%` }} /></div>
                <b>{row.count}</b>
              </div>
            ))}
          </article>
          <article className="card donut-card">
            <h2>Status mix</h2>
            <div className="donut-wrap">
              <div className="donut" style={{ background: donut.background }} role="img" aria-label="Ticket status distribution">
                <div className="donut-hole"><strong>{tickets.length}</strong><span>tickets</span></div>
              </div>
              <ul className="legend">
                {donut.segments.filter((s) => s.count > 0).map((s) => (
                  <li key={s.status}><span className="dot" style={{ background: STATUS_COLORS[s.status] }} />{s.status}<b>{s.count}</b></li>
                ))}
              </ul>
            </div>
            <p className="sla-health"><Flame size={15} /> SLA health: <strong>{slaHealth}%</strong> of open tickets on track</p>
          </article>
        </section>

        <section className="card queue" id="queue">
          <div className="queue-head">
            <div>
              <h2>Ticket queue</h2>
              <p className="muted">
                Showing {filtered.length} of {tickets.length} tickets
                {statusFilter === 'Breached' && ' · SLA breached only'}
                {statusFilter === 'AtRisk' && ' · SLA at-risk only'}
              </p>
            </div>
            {hasFilters && (
              <button className="btn ghost small" type="button" onClick={clearFilters}><X size={15} /> Clear filters</button>
            )}
          </div>

          <div className="toolbar">
            <label className="search">
              <Search size={16} />
              <input value={query} onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ID, title, requester, department…" aria-label="Search tickets" />
            </label>
            <FilterSelect label="Status" value={statusFilter} onChange={(v) => setStatusFilter(v as StatusFilter)} options={['All', ...STATUSES]} />
            <FilterSelect label="Priority" value={priorityFilter} onChange={(v) => setPriorityFilter(v as 'All' | Priority)} options={['All', ...PRIORITIES]} />
            <FilterSelect label="Category" value={categoryFilter} onChange={(v) => setCategoryFilter(v as 'All' | Category)} options={['All', ...CATEGORIES]} />
            <FilterSelect label="Assignee" value={assigneeFilter} onChange={setAssigneeFilter} options={['All', ...ASSIGNEES]} />
            <label className="filter">
              <span><ArrowUpDown size={13} /> Sort</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
                <option value="sla">SLA due (soonest)</option>
                <option value="priority">Priority (highest)</option>
                <option value="newest">Created (newest)</option>
                <option value="oldest">Created (oldest)</option>
              </select>
            </label>
          </div>

          {filtered.length === 0 ? (
            <div className="empty">
              <Inbox size={36} />
              <h3>No tickets match</h3>
              <p>Try a different search, or clear the filters to see the full queue.</p>
              <button className="btn primary" type="button" onClick={clearFilters}>Clear filters</button>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Ticket</th><th>Requester</th><th>Category</th><th>Priority</th><th>Status</th><th>Assignee</th><th>Created · Age</th><th>SLA due</th></tr>
                </thead>
                <tbody>
                  {filtered.map((t) => {
                    const state = slaState(t, now)
                    return (
                      <tr key={t.id} className={`row-${state}`} onClick={() => setSelectedId(t.id)} tabIndex={0}
                        onKeyDown={(e) => e.key === 'Enter' && setSelectedId(t.id)}>
                        <td className="ticket-cell">
                          <span className="ticket-id">{t.id}</span>
                          <strong>{t.title}</strong>
                          <span className="muted">{t.comments.length} update{t.comments.length === 1 ? '' : 's'}</span>
                        </td>
                        <td>{t.requester}<span className="cell-sub">{t.department}</span></td>
                        <td><span className="chip">{t.category}</span></td>
                        <td><span className={`badge prio-${slug(t.priority)}`}>{t.priority}</span></td>
                        <td><span className={`badge status-${slug(t.status)}`}>{t.status}</span></td>
                        <td>{t.assignee === 'Unassigned' ? <span className="unassigned">Unassigned</span> : t.assignee}</td>
                        <td>{formatDateTime(t.createdAt)}<span className="cell-sub">{ageLabel(t, now)} old</span></td>
                        <td>
                          <span className={`sla sla-${state}`}>{slaLabel(t, now)}</span>
                          <span className="cell-sub">{formatDateTime(slaDue(t).toISOString())}</span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="footer">
          Portfolio demo by {CURRENT_USER} — fictional company and tickets.
          Data persists in localStorage; use “Reset demo” to restore the seed.
        </footer>
      </main>

      {selected && (
        <TicketDrawer ticket={selected} now={now} onClose={() => setSelectedId(null)}
          onPatch={patchTicket} onComment={addComment}
          onDelete={(id) => { setTickets((prev) => prev.filter((t) => t.id !== id)); setSelectedId(null); setToast(`${id} deleted`) }} />
      )}
      {showCreate && <CreateTicketModal onClose={() => setShowCreate(false)} onCreate={createTicket} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}

function FilterSelect({ label, value, onChange, options }: {
  label: string; value: string; onChange: (v: string) => void; options: string[]
}) {
  return (
    <label className="filter">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={`Filter by ${label.toLowerCase()}`}>
        {options.map((o) => <option key={o} value={o}>{o === 'All' ? `All ${label.toLowerCase()}s` : o}</option>)}
      </select>
    </label>
  )
}

function TicketDrawer({ ticket, now, onClose, onPatch, onComment, onDelete }: {
  ticket: Ticket; now: Date; onClose: () => void
  onPatch: (id: string, patch: Partial<Ticket>, activity?: string) => void
  onComment: (id: string, body: string) => void
  onDelete: (id: string) => void
}) {
  const [comment, setComment] = useState('')
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({
    title: ticket.title, description: ticket.description, requester: ticket.requester,
    department: ticket.department, category: ticket.category,
  })
  const state = slaState(ticket, now)
  const submitComment = (e: FormEvent) => {
    e.preventDefault()
    if (!comment.trim()) return
    onComment(ticket.id, comment.trim()); setComment('')
  }
  const saveEdit = (e: FormEvent) => {
    e.preventDefault(); onPatch(ticket.id, draft, 'Ticket details edited.'); setEditing(false)
  }
  return (
    <div className="overlay" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()} aria-label={`Ticket ${ticket.id}`}>
        <div className="drawer-head">
          <div>
            <span className="ticket-id">{ticket.id}</span>
            <span className={`badge prio-${slug(ticket.priority)}`}>{ticket.priority}</span>
            <span className={`badge status-${slug(ticket.status)}`}>{ticket.status}</span>
          </div>
          <button className="icon-btn" type="button" onClick={onClose} aria-label="Close ticket details"><X size={19} /></button>
        </div>

        {editing ? (
          <form className="form" onSubmit={saveEdit}>
            <label>Title<input required value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></label>
            <label>Description<textarea rows={5} required value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></label>
            <div className="form-grid">
              <label>Requester<input required value={draft.requester} onChange={(e) => setDraft({ ...draft, requester: e.target.value })} /></label>
              <label>Department
                <select value={draft.department} onChange={(e) => setDraft({ ...draft, department: e.target.value })}>
                  {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
                </select>
              </label>
              <label>Category
                <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as Category })}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
            </div>
            <div className="form-actions">
              <button className="btn ghost" type="button" onClick={() => setEditing(false)}>Cancel</button>
              <button className="btn primary" type="submit">Save changes</button>
            </div>
          </form>
        ) : (
          <><h2 className="drawer-title">{ticket.title}</h2><p className="description">{ticket.description}</p></>
        )}

        <dl className="meta-grid">
          <div><dt><User size={14} /> Requester</dt><dd>{ticket.requester}</dd></div>
          <div><dt><Building2 size={14} /> Department</dt><dd>{ticket.department}</dd></div>
          <div><dt><CalendarDays size={14} /> Created</dt><dd>{formatDateTime(ticket.createdAt)} ({ageLabel(ticket, now)} old)</dd></div>
          <div><dt><Clock size={14} /> SLA due</dt>
            <dd>{formatDateTime(slaDue(ticket).toISOString())} · <span className={`sla sla-${state}`}>{slaLabel(ticket, now)}</span></dd>
          </div>
        </dl>

        <section className="triage" aria-label="Triage controls">
          <h3>Triage</h3>
          <div className="form-grid">
            <label>Status
              <select value={ticket.status} onChange={(e) => onPatch(ticket.id, { status: e.target.value as Status }, `Status changed to ${e.target.value}.`)}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label>Priority
              <select value={ticket.priority} onChange={(e) => onPatch(ticket.id, { priority: e.target.value as Priority }, `Priority changed to ${e.target.value}. SLA due recalculated.`)}>
                {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </label>
            <label>Assignee
              <select value={ticket.assignee} onChange={(e) => onPatch(ticket.id, { assignee: e.target.value }, `Assigned to ${e.target.value}.`)}>
                {ASSIGNEES.map((a) => <option key={a}>{a}</option>)}
              </select>
            </label>
          </div>
          <div className="drawer-actions">
            {!editing && (
              <button className="btn ghost small" type="button" onClick={() => {
                setDraft({ title: ticket.title, description: ticket.description, requester: ticket.requester, department: ticket.department, category: ticket.category })
                setEditing(true)
              }}><Pencil size={15} /> Edit details</button>
            )}
            {isOpenStatus(ticket.status) && (
              <button className="btn primary small" type="button" onClick={() => onPatch(ticket.id, { status: 'Resolved' }, 'Marked as resolved.')}>
                <CheckCircle2 size={15} /> Resolve
              </button>
            )}
            <button className="btn danger small" type="button" onClick={() => window.confirm(`Delete ${ticket.id}?`) && onDelete(ticket.id)}>
              <Trash2 size={15} /> Delete
            </button>
          </div>
        </section>

        <section className="thread" aria-label="Activity">
          <h3><MessageSquare size={16} /> Activity &amp; comments</h3>
          {ticket.comments.length === 0 && <p className="muted">No updates yet. Add the first comment below.</p>}
          <ol>
            {[...ticket.comments].sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)).map((c) => (
              <li key={c.id} className={c.kind}>
                <span className="avatar small">{c.author.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
                <div>
                  <p className="comment-head"><strong>{c.author}</strong><span>{formatDateTime(c.createdAt)}</span></p>
                  <p>{c.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <form className="comment-form" onSubmit={submitComment}>
            <label className="sr-only" htmlFor="comment">Add a comment</label>
            <textarea id="comment" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder={`Reply as ${CURRENT_USER}…`} />
            <button className="btn primary" type="submit" disabled={!comment.trim()}><Send size={15} /> Add comment</button>
          </form>
        </section>
      </aside>
    </div>
  )
}

function CreateTicketModal({ onClose, onCreate }: {
  onClose: () => void
  onCreate: (draft: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt' | 'comments'>) => void
}) {
  const [form, setForm] = useState({
    title: '', description: '', requester: '', department: DEPARTMENTS[0],
    category: 'Software' as Category, priority: 'Medium' as Priority, assignee: 'Unassigned',
  })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    onCreate({ ...form, status: form.assignee === 'Unassigned' ? 'New' : 'Open' })
  }
  return (
    <div className="overlay center" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Create new ticket">
        <div className="drawer-head">
          <h2>New ticket</h2>
          <button className="icon-btn" type="button" onClick={onClose} aria-label="Close"><X size={19} /></button>
        </div>
        <p className="muted">SLA due is calculated automatically from the priority you choose.</p>
        <form className="form" onSubmit={submit}>
          <label>Title *
            <input required autoFocus placeholder="e.g. Laptop will not connect to office Wi-Fi"
              value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </label>
          <label>Description *
            <textarea required rows={4} placeholder="What happened, who is affected, what have you tried?"
              value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
          <div className="form-grid">
            <label>Requester *
              <input required placeholder="Full name" value={form.requester} onChange={(e) => setForm({ ...form, requester: e.target.value })} />
            </label>
            <label>Department
              <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </label>
            <label>Category
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Category })}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label>Priority
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{p} — {SLA_HOURS[p]}h SLA</option>)}
              </select>
            </label>
            <label>Assignee
              <select value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })}>
                {ASSIGNEES.map((a) => <option key={a}>{a}</option>)}
              </select>
            </label>
          </div>
          <div className="form-actions">
            <button className="btn ghost" type="button" onClick={onClose}>Cancel</button>
            <button className="btn primary" type="submit"><Plus size={16} /> Create ticket</button>
          </div>
        </form>
      </div>
    </div>
  )
}
