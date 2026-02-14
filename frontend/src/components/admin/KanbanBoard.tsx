import React from 'react'
import type { Ticket, TicketStatus, User } from '../../types'

export interface KanbanBoardProps {
  tickets: Ticket[]
  users: User[]
  onTicketClick?: (ticketId: string) => void
  onStatusChange?: (ticketId: string, newStatus: TicketStatus) => void
}

// Status column configuration
const STATUS_COLUMNS: { status: TicketStatus; label: string; color: string }[] = [
  { status: 'pending_verification', label: 'Pending Verification', color: 'slate' },
  { status: 'open', label: 'Open', color: 'blue' },
  { status: 'in_progress', label: 'In Progress', color: 'amber' },
  { status: 'resolved', label: 'Resolved', color: 'emerald' },
  { status: 'closed', label: 'Closed', color: 'gray' },
]

// Severity badge colors
const severityColors: Record<string, string> = {
  blocking: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  major: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
  minor: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  suggestion: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
}

// Priority badge colors
const priorityColors: Record<string, string> = {
  urgent: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  high: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
  medium: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  low: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
}

function TicketCard({ 
  ticket, 
  users, 
  onClick 
}: { 
  ticket: Ticket
  users: User[]
  onClick?: () => void
}) {
  const assignees = ticket.assignedTo?.map(id => users.find(u => u.id === id)).filter(Boolean) as User[] | undefined
  
  return (
    <div 
      className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-3 cursor-pointer hover:shadow-md transition-shadow"
      onClick={onClick}
    >
      <h4 className="text-sm font-medium text-slate-900 dark:text-white mb-2 line-clamp-2">
        {ticket.title}
      </h4>
      
      <div className="flex flex-wrap gap-1 mb-2">
        <span className={`text-xs px-2 py-0.5 rounded-full ${severityColors[ticket.severity] || 'bg-gray-100 text-gray-800'}`}>
          {ticket.severity}
        </span>
        {ticket.priority && (
          <span className={`text-xs px-2 py-0.5 rounded-full ${priorityColors[ticket.priority] || 'bg-gray-100 text-gray-800'}`}>
            {ticket.priority}
          </span>
        )}
      </div>
      
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>{ticket.id}</span>
        {assignees && assignees.length > 0 ? (
          <div className="flex -space-x-1">
            {assignees.slice(0, 2).map((assignee) => (
              <div 
                key={assignee.id}
                className="w-6 h-6 rounded-full bg-slate-300 dark:bg-slate-600 flex items-center justify-center text-xs font-medium"
                title={assignee.name}
              >
                {assignee.name.charAt(0)}
              </div>
            ))}
            {assignees.length > 2 && (
              <div className="w-6 h-6 rounded-full bg-slate-400 dark:bg-slate-500 flex items-center justify-center text-xs text-white">
                +{assignees.length - 2}
              </div>
            )}
          </div>
        ) : (
          <span className="italic">Unassigned</span>
        )}
      </div>
    </div>
  )
}

export function KanbanBoard({ tickets, users, onTicketClick }: KanbanBoardProps) {
  // Group tickets by status
  const ticketsByStatus = React.useMemo(() => {
    const grouped: Record<string, Ticket[]> = {
      pending_verification: [],
      open: [],
      in_progress: [],
      resolved: [],
      closed: [],
    }
    
    tickets.forEach(ticket => {
      if (grouped[ticket.status]) {
        grouped[ticket.status].push(ticket)
      }
    })
    
    return grouped
  }, [tickets])

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {STATUS_COLUMNS.map((column) => (
        <div 
          key={column.status}
          className="flex-shrink-0 w-72 bg-slate-50 dark:bg-slate-900 rounded-lg p-3"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-slate-900 dark:text-white">
              {column.label}
            </h3>
            <span className="text-xs bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full">
              {ticketsByStatus[column.status].length}
            </span>
          </div>
          
          <div className="space-y-2 min-h-[200px]">
            {ticketsByStatus[column.status].length === 0 ? (
              <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-sm">
                No tickets
              </div>
            ) : (
              ticketsByStatus[column.status].map((ticket) => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  users={users}
                  onClick={() => onTicketClick?.(ticket.id)}
                />
              ))
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
