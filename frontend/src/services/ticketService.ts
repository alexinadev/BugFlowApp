import type { Ticket, TicketSeverity, TicketStatus, EnvironmentDetails, Attachment, User, Comment } from '../types'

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

export interface GetTicketsResponse {
  success: boolean
  tickets: Ticket[]
  users: User[]
  comments: Comment[]
  error?: string
}

export interface UpdateTicketStatusRequest {
  status: TicketStatus
}

export interface UpdateTicketStatusResponse {
  success: boolean
  ticket?: Ticket
  error?: string
}

export interface AssignTicketRequest {
  assignedTo: string[]
}

export interface AssignTicketResponse {
  success: boolean
  ticket?: Ticket
  error?: string
}

export interface AddCommentRequest {
  content: string
  isPublic: boolean
}

export interface AddCommentResponse {
  success: boolean
  comment?: Comment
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

export async function getTickets(): Promise<GetTicketsResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/tickets`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      return {
        success: false,
        tickets: [],
        users: [],
        comments: [],
        error: errorData.message || `HTTP error ${response.status}`,
      }
    }

    const tickets = await response.json()
    return {
      success: true,
      tickets,
      users: [],
      comments: [],
    }
  } catch (error) {
    return {
      success: false,
      tickets: [],
      users: [],
      comments: [],
      error: error instanceof Error ? error.message : 'An unexpected error occurred',
    }
  }
}

export async function updateTicketStatus(ticketId: string, status: TicketStatus): Promise<UpdateTicketStatusResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/tickets/${ticketId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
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

export async function assignTicket(ticketId: string, assignedTo: string[]): Promise<AssignTicketResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/tickets/${ticketId}/assign`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ assignedTo }),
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

export async function addComment(ticketId: string, content: string, isPublic: boolean): Promise<AddCommentResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/tickets/${ticketId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ content, isPublic }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      return {
        success: false,
        error: errorData.message || `HTTP error ${response.status}`,
      }
    }

    const comment = await response.json()
    return {
      success: true,
      comment,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred',
    }
  }
}
