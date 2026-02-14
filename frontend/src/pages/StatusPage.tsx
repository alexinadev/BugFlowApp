import { useState, useEffect, useMemo } from 'react'
import type { Ticket, TicketStatus, Notification } from '../types'
import { getUserTickets, getUserNotifications, markNotificationRead } from '../services/ticketService'

type SortOption = 'newest' | 'oldest' | 'updated'
type FilterStatus = 'all' | TicketStatus

const statusLabels: Record<TicketStatus, string> = {
  pending_verification: 'Pending Verification',
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  closed: 'Closed',
  incoming: 'Incoming',
  acknowledged: 'Acknowledged',
  review: 'In Review',
  triaged: 'Triaged',
  investigating: 'Investigating',
  pending: 'Pending',
}

const priorityLabels: Record<string, string> = {
  blocking: 'Blocking',
  major: 'Major',
  minor: 'Minor',
  suggestion: 'Suggestion',
}

export function StatusPage() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all')
  const [sortBy, setSortBy] = useState<SortOption>('newest')

  const fetchData = async () => {
    setIsLoading(true)
    setError(null)
    
    const [ticketsResult, notificationsResult] = await Promise.all([
      getUserTickets(),
      getUserNotifications(),
    ])

    if (!ticketsResult.success) {
      setError(ticketsResult.error || 'Failed to load tickets')
    } else {
      setTickets(ticketsResult.tickets)
    }

    if (notificationsResult.success) {
      setNotifications(notificationsResult.notifications)
    }

    setIsLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleRefresh = () => {
    fetchData()
  }

  const handleMarkNotificationRead = async (notificationId: string) => {
    const result = await markNotificationRead(notificationId)
    if (result.success) {
      setNotifications(prev => 
        prev.map(n => 
          n.id === notificationId 
            ? { ...n, read: true, readAt: new Date().toISOString() }
            : n
        )
      )
    }
  }

  const filteredAndSortedTickets = useMemo(() => {
    let result = [...tickets]

    // Filter by status
    if (filterStatus !== 'all') {
      result = result.filter(ticket => ticket.status === filterStatus)
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        case 'updated':
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        default:
          return 0
      }
    })

    return result
  }, [tickets, filterStatus, sortBy])

  const unreadCount = notifications.filter(n => !n.read).length

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-slate-600 dark:text-slate-400">Loading...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Status Tracking
        </h1>
        
        <button
          onClick={handleRefresh}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content - Ticket List */}
        <div className="lg:col-span-2 space-y-6">
          {/* Filters and Sort */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label htmlFor="filter-status" className="sr-only">Filter by status</label>
              <select
                id="filter-status"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as FilterStatus)}
                className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Statuses</option>
                <option value="in_progress">In Progress</option>
                <option value="triaged">Triaged</option>
                <option value="investigating">Investigating</option>
                <option value="pending">Pending</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            
            <div className="flex-1">
              <label htmlFor="sort-by" className="sr-only">Sort by</label>
              <select
                id="sort-by"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="updated">Recently Updated</option>
              </select>
            </div>
          </div>

          {/* Tickets List */}
          {filteredAndSortedTickets.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-8 text-center">
              <svg className="w-12 h-12 mx-auto mb-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-slate-600 dark:text-slate-400">
                You haven't submitted any tickets yet
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAndSortedTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-4 hover:border-blue-300 dark:hover:border-blue-600 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-medium text-slate-900 dark:text-white truncate">
                        {ticket.title}
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {ticket.description}
                      </p>
                      
                      {/* Status and Priority Badges */}
                      <div className="flex flex-wrap gap-2 mt-3">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                          ${ticket.status === 'resolved' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 
                            ticket.status === 'in_progress' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                            ticket.status === 'triaged' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
                            ticket.status === 'investigating' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400' :
                            'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300'}`}>
                          {statusLabels[ticket.status as TicketStatus] || ticket.status}
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                          ${ticket.severity === 'blocking' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                            ticket.severity === 'major' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400' :
                            ticket.severity === 'minor' ? 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300' :
                            'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300'}`}>
                          {priorityLabels[ticket.severity] || ticket.severity}
                        </span>
                      </div>
                    </div>
                    
                    <div className="text-right text-sm text-slate-500 dark:text-slate-400 shrink-0">
                      <div className="text-xs">ID: {ticket.id}</div>
                      <div className="mt-1">Created: {new Date(ticket.createdAt).toLocaleDateString()}</div>
                      <div className="mt-1">Updated: {new Date(ticket.updatedAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                  
                  {/* Resolution Summary for Resolved Tickets */}
                  {ticket.status === 'resolved' && ticket.resolutionSummary && (
                    <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        <span className="font-medium">Resolution:</span> {ticket.resolutionSummary}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar - Notifications */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
            <div className="p-4 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Notifications
                </h2>
                {unreadCount > 0 && (
                  <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-blue-600 rounded-full">
                    {unreadCount}
                  </span>
                )}
              </div>
            </div>
            
            <div className="p-4">
              {notifications.length === 0 ? (
                <p className="text-slate-500 dark:text-slate-400 text-sm text-center py-4">
                  You're all caught up - no new notifications
                </p>
              ) : (
                <div className="space-y-3">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-3 rounded-lg border ${
                        notification.read 
                          ? 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700' 
                          : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                      }`}
                    >
                      <p className="text-sm text-slate-700 dark:text-slate-300">
                        {notification.message}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {new Date(notification.createdAt).toLocaleDateString()}
                        </span>
                        {!notification.read && (
                          <button
                            onClick={() => handleMarkNotificationRead(notification.id)}
                            className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                          >
                            Mark as read
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
