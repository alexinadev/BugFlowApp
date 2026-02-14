import { useState, useEffect, useMemo } from 'react'
import type { Ticket, TicketStatus } from '../types'
import { getUserTickets } from '../services/ticketService'

type SortOption = 'newest' | 'oldest' | 'updated'
type FilterStatus = 'all' | TicketStatus

// Mock user - in production this would come from auth context
const MOCK_USER = {
  id: 'U-001',
  name: 'John Smith',
  email: 'john@example.com',
}

const statusLabels: Record<string, string> = {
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
  urgent: 'Urgent',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

export function PortalPage() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all')
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const fetchData = async () => {
    setIsLoading(true)
    setError(null)
    
    const result = await getUserTickets()

    if (!result.success) {
      setError(result.error || 'Failed to load tickets')
    } else {
      setTickets(result.tickets)
    }

    setIsLoading(false)
  }

  useEffect(() => {
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleRefresh = () => {
    fetchData()
  }

  const handleGenerateReport = () => {
    setSuccessMessage('Report generated successfully!')
    setTimeout(() => setSuccessMessage(null), 3000)
  }

  const handleExportPDF = () => {
    setSuccessMessage('PDF export started!')
    setTimeout(() => setSuccessMessage(null), 3000)
  }

  const handleExportCSV = () => {
    setSuccessMessage('CSV export started!')
    setTimeout(() => setSuccessMessage(null), 3000)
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

  // Calculate metrics
  const metrics = useMemo(() => {
    const total = tickets.length
    const resolved = tickets.filter(t => t.status === 'resolved').length
    
    // Calculate average resolution time (in days)
    let avgResolutionTime = 0
    const resolvedTickets = tickets.filter(t => t.resolvedAt)
    if (resolvedTickets.length > 0) {
      const totalTime = resolvedTickets.reduce((sum, t) => {
        const created = new Date(t.createdAt).getTime()
        const resolved = new Date(t.resolvedAt!).getTime()
        return sum + (resolved - created)
      }, 0)
      avgResolutionTime = Math.round(totalTime / resolvedTickets.length / (1000 * 60 * 60 * 24))
    }

    return {
      totalSubmissions: total,
      resolvedCount: resolved,
      averageResolutionTime: avgResolutionTime,
    }
  }, [tickets])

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
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            User Portal
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Welcome back, {MOCK_USER.name}
          </p>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={handleRefresh}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {successMessage && (
        <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
          <p className="text-green-600 dark:text-green-400">{successMessage}</p>
        </div>
      )}

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
          <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">Total Submissions</div>
          <div className="text-3xl font-bold text-slate-900 dark:text-white">
            {metrics.totalSubmissions}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
          <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">Resolved</div>
          <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            {metrics.resolvedCount}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
          <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">Avg. Resolution Time</div>
          <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
            {metrics.averageResolutionTime} <span className="text-lg font-normal">days</span>
          </div>
        </div>
      </div>

      {/* Report Actions */}
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6 mb-8">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Reports & Export
        </h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleGenerateReport}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Generate Report
          </button>
          <button
            onClick={handleExportPDF}
            className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export PDF
          </button>
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export CSV
          </button>
        </div>
      </div>

      {/* Tickets List */}
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Your Submissions
            </h2>
            
            {/* Filters and Sort */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div>
                <label htmlFor="filter-status" className="sr-only">Filter by status</label>
                <select
                  id="filter-status"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as FilterStatus)}
                  className="w-full sm:w-40 px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
              
              <div>
                <label htmlFor="sort-by" className="sr-only">Sort by</label>
                <select
                  id="sort-by"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="w-full sm:w-40 px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="updated">Recently Updated</option>
                </select>
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          {filteredAndSortedTickets.length === 0 ? (
            <div className="text-center py-8">
              <svg className="w-12 h-12 mx-auto mb-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-slate-600 dark:text-slate-400">
                You haven't submitted any tickets yet
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">
                Submit your first bug report to get started
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAndSortedTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-medium text-slate-900 dark:text-white truncate">
                        {ticket.title}
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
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
                          {statusLabels[ticket.status] || ticket.status}
                        </span>
                        {ticket.priority && (
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                            ${ticket.priority === 'urgent' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                              ticket.priority === 'high' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400' :
                              ticket.priority === 'medium' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                              'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300'}`}>
                            {priorityLabels[ticket.priority] || ticket.priority}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-right text-sm text-slate-500 dark:text-slate-400 shrink-0">
                      <div className="text-xs">ID: {ticket.id}</div>
                      <div className="mt-1">Created: {new Date(ticket.createdAt).toLocaleDateString()}</div>
                      {ticket.resolvedAt && (
                        <div className="mt-1 text-emerald-600 dark:text-emerald-400">
                          Resolved: {new Date(ticket.resolvedAt).toLocaleDateString()}
                        </div>
                      )}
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
      </div>
    </div>
  )
}
