import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TicketSubmissionForm } from '../components/tickets'
import { createTicket, type CreateTicketRequest } from '../services/ticketService'
import type { TicketSeverity, EnvironmentDetails, Attachment } from '../types'

export function SubmitPage() {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (ticketData: {
    title: string
    description: string
    stepsToReproduce: string[]
    severity: TicketSeverity
    userEmail: string
    userFullName: string
    environmentDetails: EnvironmentDetails
    attachments: Attachment[]
  }) => {
    setIsSubmitting(true)
    setError(null)

    try {
      const result = await createTicket(ticketData as CreateTicketRequest)
      
      if (result.success && result.ticket) {
        // Navigate to status page with the ticket ID
        navigate(`/status?ticket=${result.ticket.id}`)
      } else {
        setError(result.error || 'Failed to submit ticket. Please try again.')
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.\n'+err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    navigate('/portal')
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
        Submit Bug Report
      </h1>
      
      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300">
          {error}
        </div>
      )}
      
      <TicketSubmissionForm
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isSubmitting={isSubmitting}
      />
    </div>
  )
}
