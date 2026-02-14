import { Injectable, NotFoundException } from '@nestjs/common';

export type TicketSeverity = 'blocking' | 'major' | 'minor' | 'suggestion';
export type TicketStatus =
  | 'pending_verification'
  | 'open'
  | 'in_progress'
  | 'resolved'
  | 'closed';

export interface EnvironmentDetails {
  browser: string;
  browserVersion: string;
  os: string;
  osVersion: string;
  deviceType: 'Mobile' | 'Desktop' | 'Tablet';
  screenResolution: string;
  windowSize: string;
}

export interface Attachment {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  url: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  stepsToReproduce: string[];
  severity: TicketSeverity;
  status: TicketStatus;
  createdAt: Date;
  updatedAt: Date;
  userEmail: string;
  userFullName: string;
  environmentDetails: EnvironmentDetails;
  attachments: Attachment[];
  assignedTo?: string[];
  priority?: 'urgent' | 'high' | 'medium' | 'low';
  category?: string;
  labels?: string[];
}

export interface Comment {
  id: string;
  ticketId: string;
  userId: string;
  content: string;
  createdAt: Date;
  isPublic: boolean;
}

export interface CreateTicketDto {
  title: string;
  description: string;
  stepsToReproduce: string[];
  severity: TicketSeverity;
  userEmail: string;
  userFullName: string;
  environmentDetails: EnvironmentDetails;
  attachments: Attachment[];
}

export interface UpdateTicketStatusDto {
  status: TicketStatus;
}

export interface AssignTicketDto {
  assignedTo: string[];
}

export interface AddCommentDto {
  userId: string;
  content: string;
  isPublic: boolean;
}

@Injectable()
export class TicketsService {
  private tickets: Map<string, Ticket> = new Map();
  private comments: Map<string, Comment[]> = new Map();
  private ticketCounter = 0;
  private commentCounter = 0;

  // Seed some sample data
  constructor() {
    this.seedData();
  }

  private seedData() {
    // Create sample tickets
    const sampleTickets: Ticket[] = [
      {
        id: 'TCK-0001',
        title: 'Login page fails to load on mobile devices',
        description:
          'Users are experiencing issues when trying to access the login page on mobile browsers.',
        stepsToReproduce: [
          'Open the application on a mobile device',
          'Navigate to the login page',
        ],
        severity: 'major',
        status: 'in_progress',
        createdAt: new Date('2024-01-15T10:30:00Z'),
        updatedAt: new Date('2024-01-15T14:45:00Z'),
        userEmail: 'user@example.com',
        userFullName: 'Test User',
        environmentDetails: {
          browser: 'Chrome',
          browserVersion: '120.0',
          os: 'iOS',
          osVersion: '17.2',
          deviceType: 'Mobile',
          screenResolution: '393x852',
          windowSize: '393x852',
        },
        attachments: [],
        assignedTo: ['admin-001'],
        priority: 'high',
        category: 'Mobile',
      },
      {
        id: 'TCK-0002',
        title: 'Dashboard not loading',
        description: 'The main dashboard shows a blank screen after login.',
        stepsToReproduce: ['Login to the app', 'Navigate to dashboard'],
        severity: 'blocking',
        status: 'pending_verification',
        createdAt: new Date('2024-01-16T09:00:00Z'),
        updatedAt: new Date('2024-01-16T09:00:00Z'),
        userEmail: 'user2@example.com',
        userFullName: 'Another User',
        environmentDetails: {
          browser: 'Firefox',
          browserVersion: '121.0',
          os: 'Windows',
          osVersion: '11',
          deviceType: 'Desktop',
          screenResolution: '1920x1080',
          windowSize: '1920x1080',
        },
        attachments: [],
        priority: 'urgent',
      },
      {
        id: 'TCK-0003',
        title: 'Submit button not working',
        description:
          'The submit button on the form does not respond to clicks.',
        stepsToReproduce: ['Fill out the form', 'Click submit'],
        severity: 'minor',
        status: 'resolved',
        createdAt: new Date('2024-01-10T08:00:00Z'),
        updatedAt: new Date('2024-01-14T16:00:00Z'),
        userEmail: 'user3@example.com',
        userFullName: 'Third User',
        environmentDetails: {
          browser: 'Safari',
          browserVersion: '17.0',
          os: 'macOS',
          osVersion: '14.0',
          deviceType: 'Desktop',
          screenResolution: '2560x1440',
          windowSize: '1440x900',
        },
        attachments: [],
        assignedTo: ['admin-002'],
        priority: 'low',
      },
    ];

    sampleTickets.forEach((ticket) => {
      this.tickets.set(ticket.id, ticket);
    });

    this.ticketCounter = 3;
  }

  create(dto: CreateTicketDto): Ticket {
    const id = this.generateId();
    const now = new Date();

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
    };

    this.tickets.set(id, ticket);
    return ticket;
  }

  findAll(): Ticket[] {
    return Array.from(this.tickets.values());
  }

  findByUser(userId: string): Ticket[] {
    // In a real app, we'd match by user ID stored in the ticket
    // For now, filter by email pattern or return all (demo mode)
    const allTickets = Array.from(this.tickets.values());
    // Return tickets - in production this would filter by userId
    return allTickets;
  }

  findOne(id: string): Ticket | undefined {
    return this.tickets.get(id);
  }

  updateStatus(id: string, status: TicketStatus): Ticket {
    const ticket = this.tickets.get(id);

    if (!ticket) {
      throw new NotFoundException(`Ticket with ID ${id} not found`);
    }

    ticket.status = status;
    ticket.updatedAt = new Date();
    this.tickets.set(id, ticket);

    return ticket;
  }

  assign(id: string, assignedTo: string[]): Ticket {
    const ticket = this.tickets.get(id);

    if (!ticket) {
      throw new NotFoundException(`Ticket with ID ${id} not found`);
    }

    ticket.assignedTo = assignedTo;
    ticket.updatedAt = new Date();
    this.tickets.set(id, ticket);

    return ticket;
  }

  addComment(ticketId: string, dto: AddCommentDto): Comment {
    const ticket = this.tickets.get(ticketId);

    if (!ticket) {
      throw new NotFoundException(`Ticket with ID ${ticketId} not found`);
    }

    const comment: Comment = {
      id: this.generateCommentId(),
      ticketId,
      userId: dto.userId,
      content: dto.content,
      createdAt: new Date(),
      isPublic: dto.isPublic,
    };

    const ticketComments = this.comments.get(ticketId) || [];
    ticketComments.push(comment);
    this.comments.set(ticketId, ticketComments);

    return comment;
  }

  getComments(ticketId: string): Comment[] {
    return this.comments.get(ticketId) || [];
  }

  private generateId(): string {
    this.ticketCounter++;
    const timestamp = Date.now().toString(36);
    return `TCK-${timestamp}-${this.ticketCounter.toString().padStart(4, '0')}`;
  }

  private generateCommentId(): string {
    this.commentCounter++;
    const timestamp = Date.now().toString(36);
    return `CMT-${timestamp}-${this.commentCounter.toString().padStart(4, '0')}`;
  }
}
