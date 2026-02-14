import { Injectable } from '@nestjs/common'

export type TicketSeverity = 'blocking' | 'major' | 'minor' | 'suggestion'
export type TicketStatus = 'pending_verification' | 'open' | 'in_progress' | 'resolved' | 'closed'

export interface EnvironmentDetails {
  browser: string
  browserVersion: string
  os: string
  osVersion: string
  deviceType: 'Mobile' | 'Desktop' | 'Tablet'
  screenResolution: string
  windowSize: string
}

export interface Attachment {
  id: string
  fileName: string
  fileType: string
  fileSize: number
  url: string
}

export interface Ticket {
  id: string
  title: string
  description: string
  stepsToReproduce: string[]
  severity: TicketSeverity
  status: TicketStatus
  createdAt: Date
  updatedAt: Date
  userEmail: string
  userFullName: string
  environmentDetails: EnvironmentDetails
  attachments: Attachment[]
}

export interface CreateTicketDto {
  title: string
  description: string
  stepsToReproduce: string[]
  severity: TicketSeverity
  userEmail: string
  userFullName: string
  environmentDetails: EnvironmentDetails
  attachments: Attachment[]
}

@Injectable()
export class TicketsService {
  private tickets: Map<string, Ticket> = new Map()
  private ticketCounter = 0

  create(dto: CreateTicketDto): Ticket {
    const id = this.generateId()
    const now = new Date()
    
    const ticket: Ticket = {
      id,
      title: dto.title,
      description: dto.description,
      stepsToReproduce: dto.stepsToReproduce,
      severity: dto.severity,
      status: 'pending_verification',
      createdAt: now,
      updatedAt: now,
      userEmail: dto.userEmail,
      userFullName: dto.userFullName,
      environmentDetails: dto.environmentDetails,
      attachments: dto.attachments || [],
    }

    this.tickets.set(id, ticket)
    return ticket
  }

  findAll(): Ticket[] {
    return Array.from(this.tickets.values())
  }

  findOne(id: string): Ticket | undefined {
    return this.tickets.get(id)
  }

  private generateId(): string {
    this.ticketCounter++
    const timestamp = Date.now().toString(36)
    return `TCK-${timestamp}-${this.ticketCounter.toString().padStart(4, '0')}`
  }
}
