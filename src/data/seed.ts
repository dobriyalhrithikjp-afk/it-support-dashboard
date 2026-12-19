import type { Ticket, TicketComment } from '../types'

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString()

let seq = 0
const comment = (
  author: string,
  body: string,
  hAgo: number,
  kind: TicketComment['kind'] = 'comment',
): TicketComment => ({
  id: `c-${++seq}`,
  author,
  body,
  createdAt: hoursAgo(hAgo),
  kind,
})

/**
 * Demo data for a fictional company ("Sakura Works K.K.").
 * Dates are generated relative to first load so SLA states
 * (breached / at-risk / on-track) always look realistic.
 */
export function seedTickets(): Ticket[] {
  seq = 0
  return [
    {
      id: 'INC-1042',
      title: 'VPN disconnects every 10 minutes for remote sales team',
      description:
        'Three members of the Osaka sales team report the VPN client dropping roughly every 10 minutes since this morning. Wired and Wi-Fi both affected. Reconnect works immediately, but calls with clients are being interrupted.',
      requester: 'Yuki Nakamura',
      department: 'Sales',
      category: 'Network',
      priority: 'Critical',
      status: 'In Progress',
      assignee: 'Hrithik Dobriyal',
      createdAt: hoursAgo(3.2),
      updatedAt: hoursAgo(0.6),
      comments: [
        comment('System', 'Ticket created via support portal.', 3.2, 'system'),
        comment(
          'Hrithik Dobriyal',
          'Reproduced on a test account. Gateway logs show repeated re-key failures after the overnight firmware update. Escalating to the network vendor and rolling back the gateway config as a workaround.',
          1.4,
        ),
        comment('Yuki Nakamura', 'Thank you — the client demo is at 15:00, so a workaround before then would really help.', 0.6),
      ],
    },
    {
      id: 'INC-1041',
      title: 'New starter laptop not ready — start date tomorrow',
      description:
        'Laptop for a new Customer Support starter (start date tomorrow) has not arrived at the Tokyo office. Needs standard image, headset, and accounts provisioned before 09:00.',
      requester: 'Mika Sato',
      department: 'HR',
      category: 'Hardware',
      priority: 'High',
      status: 'Open',
      assignee: 'Aya Tanaka',
      createdAt: hoursAgo(4),
      updatedAt: hoursAgo(2),
      comments: [
        comment('Aya Tanaka', 'Courier tracking shows delivery this evening. I will image a spare from stock so we are not blocked either way.', 2),
      ],
    },
    {
      id: 'INC-1040',
      title: 'Cannot access shared Finance folder after role change',
      description:
        'Moved from Accounting Assistant to Finance Analyst last week. The shared Finance drive still shows "Access denied" even though my manager approved the change in the HR system.',
      requester: 'Ren Kobayashi',
      department: 'Finance',
      category: 'Access',
      priority: 'High',
      status: 'New',
      assignee: 'Unassigned',
      createdAt: hoursAgo(1.1),
      updatedAt: hoursAgo(1.1),
      comments: [comment('System', 'Ticket created via support portal.', 1.1, 'system')],
    },
    {
      id: 'INC-1039',
      title: 'Outlook search returns no results for older mail',
      description:
        'Search in Outlook desktop only finds mail from the last two weeks. Webmail search works fine. Already restarted Outlook; issue started after the last Office update.',
      requester: 'Daniel Park',
      department: 'Marketing',
      category: 'Email',
      priority: 'Medium',
      status: 'In Progress',
      assignee: 'Sara Kim',
      createdAt: hoursAgo(12),
      updatedAt: hoursAgo(5),
      comments: [
        comment('Sara Kim', 'Likely a corrupted search index. Rebuilding the index remotely — this can take a couple of hours on a large mailbox.', 5),
      ],
    },
    {
      id: 'INC-1038',
      title: 'Meeting room display flickers on HDMI input 2',
      description:
        'The large display in meeting room 4B flickers and occasionally drops signal when a laptop is connected to HDMI 2. HDMI 1 works. Tried two different cables.',
      requester: 'Hana Ishikawa',
      department: 'Operations',
      category: 'Hardware',
      priority: 'Low',
      status: 'Open',
      assignee: 'Kenji Mori',
      createdAt: hoursAgo(30),
      updatedAt: hoursAgo(26),
      comments: [],
    },
    {
      id: 'INC-1037',
      title: 'Password reset loop on SSO portal',
      description:
        'After resetting my password I am sent back to the login screen and the new password is rejected. Tried Chrome and Edge, cleared cookies. Currently locked out of all SSO apps.',
      requester: 'Tom Becker',
      department: 'Engineering',
      category: 'Account',
      priority: 'Critical',
      status: 'Open',
      assignee: 'Hrithik Dobriyal',
      createdAt: hoursAgo(5.5),
      updatedAt: hoursAgo(4),
      comments: [
        comment('Hrithik Dobriyal', 'Account shows as locked in the IdP. Unlocking and issuing a temporary password, then we will check why the reset did not sync.', 4),
      ],
    },
    {
      id: 'INC-1036',
      title: 'Request: install Figma and increase RAM to 32 GB',
      description:
        'Design work on the new product site is slow with 16 GB RAM. Requesting a RAM upgrade and a Figma licence for the marketing design workstation.',
      requester: 'Aoi Fujita',
      department: 'Marketing',
      category: 'Software',
      priority: 'Low',
      status: 'On Hold',
      assignee: 'Aya Tanaka',
      createdAt: hoursAgo(60),
      updatedAt: hoursAgo(50),
      comments: [
        comment('Aya Tanaka', 'Waiting on manager approval for the licence cost. RAM is in stock and can be fitted any afternoon this week.', 50),
      ],
    },
    {
      id: 'INC-1035',
      title: 'Printer on 3F jams on A3 paper',
      description:
        'The 3F multifunction printer jams every time A3 paper is used. A4 works normally. Cleared the jam three times today; paper tray guides look aligned.',
      requester: 'Sora Watanabe',
      department: 'Operations',
      category: 'Hardware',
      priority: 'Medium',
      status: 'Open',
      assignee: 'Kenji Mori',
      createdAt: hoursAgo(28),
      updatedAt: hoursAgo(28),
      comments: [],
    },
    {
      id: 'INC-1034',
      title: 'Wi-Fi dead spot in the focus booths',
      description:
        'Signal in the two focus booths near the window drops to one bar and video calls freeze. Other areas of the floor are fine.',
      requester: 'Lena Fischer',
      department: 'Engineering',
      category: 'Network',
      priority: 'Medium',
      status: 'New',
      assignee: 'Unassigned',
      createdAt: hoursAgo(4),
      updatedAt: hoursAgo(4),
      comments: [comment('System', 'Ticket created via support portal.', 4, 'system')],
    },
    {
      id: 'INC-1033',
      title: 'Excel crashes when opening the quarterly forecast file',
      description:
        'Excel closes without an error when opening the shared quarterly forecast workbook. Colleagues can open the same file. Happens on both the desktop app and after a reboot.',
      requester: 'Kaito Mori',
      department: 'Finance',
      category: 'Software',
      priority: 'High',
      status: 'In Progress',
      assignee: 'Sara Kim',
      createdAt: hoursAgo(7.4),
      updatedAt: hoursAgo(1),
      comments: [
        comment('Sara Kim', 'Suspect a broken add-in. Testing with add-ins disabled; if that fixes it we will push the updated add-in to the Finance group.', 1),
      ],
    },
    {
      id: 'INC-1032',
      title: 'MFA push notifications not arriving on new phone',
      description:
        'Changed phones yesterday and re-enrolled MFA, but push notifications never arrive. SMS fallback works. Need push restored before travelling next week.',
      requester: 'Priya Nair',
      department: 'Customer Support',
      category: 'Account',
      priority: 'Medium',
      status: 'Resolved',
      assignee: 'Hrithik Dobriyal',
      createdAt: hoursAgo(8),
      updatedAt: hoursAgo(1),
      resolvedAt: hoursAgo(1),
      comments: [
        comment('Hrithik Dobriyal', 'Old device was still registered as primary. Removed it, re-enrolled the new phone, and confirmed a test push together on a call.', 1),
        comment('Priya Nair', 'Working now, thank you!', 0.8),
      ],
    },
    {
      id: 'INC-1031',
      title: 'Monitor flicker after docking station firmware update',
      description:
        'External monitor flickers at 4K/60 Hz since the docking station firmware update. 1080p is stable. Same dock model used across the Engineering floor.',
      requester: 'Jonas Weber',
      department: 'Engineering',
      category: 'Hardware',
      priority: 'Medium',
      status: 'Resolved',
      assignee: 'Kenji Mori',
      createdAt: hoursAgo(72),
      updatedAt: hoursAgo(20),
      resolvedAt: hoursAgo(20),
      comments: [
        comment('Kenji Mori', 'Rolled the dock back to the previous firmware and reported the regression to the vendor. Monitoring two more desks before closing.', 20),
      ],
    },
    {
      id: 'INC-1030',
      title: 'Shared mailbox permissions for support rota',
      description:
        'Please add the three new Customer Support members to the shared support mailbox and remove two leavers. Manager approval attached in the HR ticket.',
      requester: 'Mika Sato',
      department: 'HR',
      category: 'Access',
      priority: 'Low',
      status: 'Closed',
      assignee: 'Aya Tanaka',
      createdAt: hoursAgo(120),
      updatedAt: hoursAgo(90),
      resolvedAt: hoursAgo(90),
      comments: [
        comment('Aya Tanaka', 'Permissions updated and verified with the team lead. Closing.', 90),
      ],
    },
    {
      id: 'INC-1029',
      title: 'Laptop battery swelling — needs urgent replacement',
      description:
        'The bottom case of my laptop is bulging and the trackpad is hard to click. I have stopped using it and unplugged it as advised in the safety guide. Need a replacement machine.',
      requester: 'Emma Wilson',
      department: 'Sales',
      category: 'Hardware',
      priority: 'Critical',
      status: 'Resolved',
      assignee: 'Hrithik Dobriyal',
      createdAt: hoursAgo(50),
      updatedAt: hoursAgo(47),
      resolvedAt: hoursAgo(47),
      comments: [
        comment(
          'Hrithik Dobriyal',
          'Collected the device for safe battery disposal, issued a replacement laptop, and restored files from backup. Reminder sent to the team about reporting swelling batteries immediately.',
          47,
        ),
      ],
    },
    {
      id: 'INC-1028',
      title: 'Calendar invites showing in wrong timezone',
      description:
        'Invites from the Singapore office appear one hour late in my calendar. My timezone is set to Tokyo. Only affects recurring meetings created by that office.',
      requester: 'Yuki Nakamura',
      department: 'Sales',
      category: 'Email',
      priority: 'Low',
      status: 'Open',
      assignee: 'Sara Kim',
      createdAt: hoursAgo(30),
      updatedAt: hoursAgo(30),
      comments: [],
    },
  ]
}
