import type { Ticket, TicketSeverity, EnvironmentDetails, Attachment } from '../types'

export interface CreateTicketRequest {
  title: string
  description: string
  stepsToReproduce: string[]
  severity: TicketSeverity
  userEmail: string
  userFullName: string
  environmentDetails: EnvironmentDetails
  attachments: Attachment[]
}

export interface CreateTicketResponse {
  success: boolean
  ticket?: Ticket
  error?: string
}

const API_BASE_URL = '/api'

export async function createTicket(data: CreateTicketRequest): Promise<CreateTicketResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/tickets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      return {
        success: false,
        error: errorData.message || `HTTP error ${response.status}`,
      }
    }

    const ticket = await response.json()
    return {
      success: true,
      ticket,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred',
    }
  }
}
