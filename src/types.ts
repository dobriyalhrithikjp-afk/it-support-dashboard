export type Priority = 'Low' | 'Medium' | 'High' | 'Critical'
export type Status =
  | 'New'
  | 'Open'
  | 'In Progress'
  | 'On Hold'
  | 'Resolved'
  | 'Closed'
export type Category =
  | 'Hardware'
  | 'Software'
  | 'Network'
  | 'Account'
  | 'Access'
  | 'Email'
  | 'Other'

export interface TicketComment {
  id: string
  author: string
  body: string
  createdAt: string
  kind: 'comment' | 'system'
}

export interface Ticket {
  id: string
  title: string
  description: string
  requester: string
  department: string
  category: Category
  priority: Priority
  status: Status
  assignee: string
  createdAt: string
  updatedAt: string
  resolvedAt?: string
  comments: TicketComment[]
}

export const PRIORITIES: Priority[] = ['Low', 'Medium', 'High', 'Critical']
export const STATUSES: Status[] = [
  'New',
  'Open',
  'In Progress',
  'On Hold',
  'Resolved',
  'Closed',
]
export const CATEGORIES: Category[] = [
  'Hardware',
  'Software',
  'Network',
  'Account',
  'Access',
  'Email',
  'Other',
]
export const ASSIGNEES = [
  'Hrithik Dobriyal',
  'Aya Tanaka',
  'Kenji Mori',
  'Sara Kim',
  'Unassigned',
]
export const DEPARTMENTS = [
  'Engineering',
  'Sales',
  'HR',
  'Finance',
  'Marketing',
  'Operations',
  'Customer Support',
]

export const CURRENT_USER = 'Hrithik Dobriyal'
export const isOpenStatus = (s: Status) => s !== 'Resolved' && s !== 'Closed'
