import { useState, useEffect, useMemo } from 'react'
import { KanbanBoard } from '../components/admin'
import { getTickets, updateTicketStatus } from '../services/ticketService'
import type { Ticket, TicketStatus, User } from '../types'

export function AdminPage() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<TicketStatus[]>([])
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null)

  // Fetch tickets on mount
  useEffect(() => {
    const fetchTickets = async () => {
      setIsLoading(true)
      setError(null)
      
      try {
        const result = await getTickets()

        console.log("Admin tickets\n"+JSON.stringify(result))
        
        if (result.success) {
          setTickets(result.tickets)
          setUsers(result.users)
        } else {
          setError(result.error || 'Failed to load tickets')
        }
      } catch (err) {
        setError('An unexpected error occurred'+err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchTickets()
  }, [])

  // Filter tickets based on search and filters
  const filteredTickets = useMemo(() => {
    let filtered = [...tickets]

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(ticket => 
        ticket.title.toLowerCase().includes(query) ||
        ticket.description.toLowerCase().includes(query) ||
        ticket.id.toLowerCase().includes(query)
      )
    }

    // Apply status filter
    if (statusFilter.length > 0) {
      filtered = filtered.filter(ticket => statusFilter.includes(ticket.status))
    }

    return filtered
  }, [tickets, searchQuery, statusFilter])

  // Handle ticket click
  const handleTicketClick = (ticketId: string) => {
    setSelectedTicketId(ticketId)
    // TODO: Open ticket detail modal
  }

  // Handle status change
  const handleStatusChange = async (ticketId: string, newStatus: TicketStatus) => {
    try {
      const result = await updateTicketStatus(ticketId, newStatus)
      
      if (result.success && result.ticket) {
        setTickets(prev => 
          prev.map(t => t.id === ticketId ? result.ticket! : t)
        )
      }
    } catch (err) {
      console.error('Failed to update ticket status:', err)
    }
  }

  // Render loading state
  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-center h-64">
          <div className="text-slate-500 dark:text-slate-400">Loading tickets...</div>
        </div>
      </div>
    )
  }

  // Render error state
  if (error) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-center h-64">
          <div className="text-red-500">Failed to load tickets: {error}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Admin Dashboard
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Manage and track all bug reports
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search tickets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-64 pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter.length === 1 ? statusFilter[0] : ''}
            onChange={(e) => setStatusFilter(e.target.value ? [e.target.value as TicketStatus] : [])}
            className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="pending_verification">Pending Verification</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {/* Kanban Board */}
      {filteredTickets.length === 0 ? (
        <div className="text-center py-12">
          <svg
            className="mx-auto h-12 w-12 text-slate-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-slate-900 dark:text-white">No tickets yet</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {searchQuery || statusFilter.length > 0 
              ? 'No tickets match your filters. Try adjusting your search criteria.'
              : 'Get started by creating a new ticket from the submission page.'}
          </p>
          {(searchQuery || statusFilter.length > 0) && (
            <button
              onClick={() => {
                setSearchQuery('')
                setStatusFilter([])
              }}
              className="mt-4 text-sm text-blue-600 hover:text-blue-500 dark:text-blue-400"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <KanbanBoard
          tickets={filteredTickets}
          users={users}
          onTicketClick={handleTicketClick}
          onStatusChange={handleStatusChange}
        />
      )}

      {/* Selected Ticket Detail Modal (placeholder) */}
      {selectedTicketId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-slate-800 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Ticket Details
              </h2>
              <button
                onClick={() => setSelectedTicketId(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {tickets.find(t => t.id === selectedTicketId) && (
              <div>
                <div className="mb-4">
                  <h3 className="text-lg font-medium text-slate-900 dark:text-white">
                    {tickets.find(t => t.id === selectedTicketId)?.title}
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {tickets.find(t => t.id === selectedTicketId)?.id}
                  </p>
                </div>
                <p className="text-slate-600 dark:text-slate-300 mb-4">
                  {tickets.find(t => t.id === selectedTicketId)?.description}
                </p>
                {/* TODO: Add more ticket details, comments, assign functionality */}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
