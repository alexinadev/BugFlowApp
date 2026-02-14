import { Injectable, NotFoundException } from '@nestjs/common';

export type NotificationType = 'status_change' | 'assignment' | 'resolution' | 'update';

export interface Notification {
  id: string;
  ticketId: string;
  userId: string;
  type: NotificationType;
  message: string;
  createdAt: Date;
  read: boolean;
  readAt: Date | null;
}

@Injectable()
export class NotificationsService {
  private notifications: Map<string, Notification> = new Map();
  private notificationCounter = 0;

  constructor() {
    this.seedData();
  }

  private seedData() {
    const sampleNotifications: Notification[] = [
      {
        id: 'NOT-001',
        ticketId: 'TCK-0001',
        userId: 'U-001',
        type: 'status_change',
        message: 'Your ticket "Login page fails to load on mobile devices" status changed to In Progress',
        createdAt: new Date('2024-01-15T14:45:00Z'),
        read: false,
        readAt: null,
      },
      {
        id: 'NOT-002',
        ticketId: 'TCK-0002',
        userId: 'U-001',
        type: 'assignment',
        message: 'Your ticket "Dashboard not loading" has been assigned to Support Team',
        createdAt: new Date('2024-01-16T10:00:00Z'),
        read: true,
        readAt: new Date('2024-01-16T11:00:00Z'),
      },
    ];

    sampleNotifications.forEach(n => this.notifications.set(n.id, n));
    this.notificationCounter = 2;
  }

  findByUser(userId: string): Notification[] {
    return Array.from(this.notifications.values()).filter(n => n.userId === userId);
  }

  markAsRead(id: string): Notification {
    const notification = this.notifications.get(id);
    if (!notification) {
      throw new NotFoundException(`Notification with ID ${id} not found`);
    }
    notification.read = true;
    notification.readAt = new Date();
    this.notifications.set(id, notification);
    return notification;
  }

  private generateId(): string {
    this.notificationCounter++;
    const timestamp = Date.now().toString(36);
    return `NOT-${timestamp}-${this.notificationCounter.toString().padStart(4, '0')}`;
  }
}
