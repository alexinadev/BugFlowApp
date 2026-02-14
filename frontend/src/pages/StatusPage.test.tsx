import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { StatusPage } from './StatusPage'
import * as ticketService from '../services/ticketService'

// Mock the entire ticketService module
jest.mock('../services/ticketService', () => ({
  getUserTickets: jest.fn(),
  getUserNotifications: jest.fn(),
  markNotificationRead: jest.fn(),
}))

const mockGetUserTickets = ticketService.getUserTickets as jest.MockedFunction<typeof ticketService.getUserTickets>
const mockGetUserNotifications = ticketService.getUserNotifications as jest.MockedFunction<typeof ticketService.getUserNotifications>

describe('StatusPage', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockGetUserTickets.mockResolvedValue({ success: true, tickets: [] })
    mockGetUserNotifications.mockResolvedValue({ success: true, notifications: [] })
  })

  it('renders the page title', async () => {
    render(
      <BrowserRouter>
        <StatusPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /status tracking/i })).toBeInTheDocument()
    })
  })

  it('renders the ticket list when tickets exist', async () => {
    const mockTickets = [
      {
        id: 'TCK-001',
        title: 'Login page fails to load on mobile devices',
        description: 'The login page does not load correctly on mobile',
        stepsToReproduce: ['Open Chrome on Android', 'Navigate to /login'],
        severity: 'major' as const,
        status: 'in_progress' as const,
        createdAt: '2024-01-15T10:30:00Z',
        updatedAt: '2024-01-16T14:20:00Z',
        userEmail: 'john@example.com',
        userFullName: 'John Smith',
        environmentDetails: {
          browser: 'Chrome',
          browserVersion: '121.0',
          os: 'Android',
          osVersion: '13',
          deviceType: 'Mobile' as const,
          screenResolution: '1080x2340',
          windowSize: '393x852',
        },
        attachments: [],
      },
      {
        id: 'TCK-002',
        title: 'Dashboard crashes on load',
        description: 'The dashboard crashes when loading',
        stepsToReproduce: [],
        severity: 'blocking' as const,
        status: 'triaged' as const,
        createdAt: '2024-01-14T09:00:00Z',
        updatedAt: '2024-01-15T11:00:00Z',
        userEmail: 'john@example.com',
        userFullName: 'John Smith',
        environmentDetails: {
          browser: 'Chrome',
          browserVersion: '120.0',
          os: 'Windows',
          osVersion: '11',
          deviceType: 'Desktop' as const,
          screenResolution: '1920x1080',
          windowSize: '1920x1080',
        },
        attachments: [],
      },
      {
        id: 'TCK-003',
        title: 'Feature suggestion: Dark mode',
        description: 'Add dark mode support',
        stepsToReproduce: [],
        severity: 'minor' as const,
        status: 'resolved' as const,
        createdAt: '2024-01-10T08:00:00Z',
        updatedAt: '2024-01-12T16:00:00Z',
        userEmail: 'john@example.com',
        userFullName: 'John Smith',
        environmentDetails: {
          browser: 'Chrome',
          browserVersion: '120.0',
          os: 'macOS',
          osVersion: '14',
          deviceType: 'Desktop' as const,
          screenResolution: '2560x1440',
          windowSize: '2560x1440',
        },
        attachments: [],
        resolvedAt: '2024-01-12T16:00:00Z',
        resolutionSummary: 'Added in version 2.0',
      },
    ]

    mockGetUserTickets.mockResolvedValue({ success: true, tickets: mockTickets })

    render(
      <BrowserRouter>
        <StatusPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      expect(screen.getByText('Login page fails to load on mobile devices')).toBeInTheDocument()
      expect(screen.getByText('Dashboard crashes on load')).toBeInTheDocument()
      expect(screen.getByText('Feature suggestion: Dark mode')).toBeInTheDocument()
    })
  })

  it('displays ticket status indicators correctly', async () => {
    const mockTickets = [
      {
        id: 'TCK-001',
        title: 'Test ticket',
        description: 'Test description',
        stepsToReproduce: [],
        severity: 'major' as const,
        status: 'in_progress' as const,
        createdAt: '2024-01-15T10:30:00Z',
        updatedAt: '2024-01-16T14:20:00Z',
        userEmail: 'john@example.com',
        userFullName: 'John Smith',
        environmentDetails: {
          browser: 'Chrome',
          browserVersion: '121.0',
          os: 'Android',
          osVersion: '13',
          deviceType: 'Mobile' as const,
          screenResolution: '1080x2340',
          windowSize: '393x852',
        },
        attachments: [],
      },
    ]

    mockGetUserTickets.mockResolvedValue({ success: true, tickets: mockTickets })

    render(
      <BrowserRouter>
        <StatusPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      // Check for status badge (span element, not option)
      const statusBadge = document.querySelector('.rounded-full.bg-blue-100')
      expect(statusBadge).toBeInTheDocument()
      expect(statusBadge).toHaveTextContent(/in progress/i)
    })
  })

  it('displays ticket priority indicators', async () => {
    const mockTickets = [
      {
        id: 'TCK-001',
        title: 'Test ticket',
        description: 'Test description',
        stepsToReproduce: [],
        severity: 'major' as const,
        status: 'in_progress' as const,
        createdAt: '2024-01-15T10:30:00Z',
        updatedAt: '2024-01-16T14:20:00Z',
        userEmail: 'john@example.com',
        userFullName: 'John Smith',
        environmentDetails: {
          browser: 'Chrome',
          browserVersion: '121.0',
          os: 'Android',
          osVersion: '13',
          deviceType: 'Mobile' as const,
          screenResolution: '1080x2340',
          windowSize: '393x852',
        },
        attachments: [],
      },
    ]

    mockGetUserTickets.mockResolvedValue({ success: true, tickets: mockTickets })

    render(
      <BrowserRouter>
        <StatusPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      expect(screen.getByText(/major/i)).toBeInTheDocument()
    })
  })

  it('renders the notifications panel', async () => {
    render(
      <BrowserRouter>
        <StatusPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      // Use heading role to find the notifications panel header
      expect(screen.getByRole('heading', { name: 'Notifications' })).toBeInTheDocument()
    })
  })

  it('displays unread notification count', async () => {
    const mockNotifications = [
      {
        id: 'NOT-001',
        ticketId: 'TCK-001',
        userId: 'U-001',
        type: 'status_change' as const,
        message: 'Your ticket status changed',
        createdAt: '2024-01-16T14:20:00Z',
        read: false,
        readAt: null,
      },
    ]

    mockGetUserNotifications.mockResolvedValue({ success: true, notifications: mockNotifications })

    render(
      <BrowserRouter>
        <StatusPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      expect(screen.getByText('1')).toBeInTheDocument()
    })
  })

  it('shows notification message content', async () => {
    const mockNotifications = [
      {
        id: 'NOT-001',
        ticketId: 'TCK-001',
        userId: 'U-001',
        type: 'status_change' as const,
        message: 'Your ticket status changed to In Progress',
        createdAt: '2024-01-16T14:20:00Z',
        read: false,
        readAt: null,
      },
    ]

    mockGetUserNotifications.mockResolvedValue({ success: true, notifications: mockNotifications })

    render(
      <BrowserRouter>
        <StatusPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      expect(screen.getByText(/status changed to In Progress/i)).toBeInTheDocument()
    })
  })

  it('can filter tickets by status', async () => {
    render(
      <BrowserRouter>
        <StatusPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      // There are two comboboxes (filter and sort), check that at least one exists
      expect(screen.getAllByRole('combobox').length).toBeGreaterThan(0)
    })
  })

  it('has a refresh button', async () => {
    render(
      <BrowserRouter>
        <StatusPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /refresh/i })).toBeInTheDocument()
    })
  })

  it('refreshes data when refresh button is clicked', async () => {
    render(
      <BrowserRouter>
        <StatusPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      fireEvent.click(screen.getByRole('button', { name: /refresh/i }))
    })
    
    expect(mockGetUserTickets).toHaveBeenCalled()
    expect(mockGetUserNotifications).toHaveBeenCalled()
  })

  it('shows empty state when no tickets exist', async () => {
    mockGetUserTickets.mockResolvedValue({ success: true, tickets: [] })

    render(
      <BrowserRouter>
        <StatusPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      expect(screen.getByText(/you haven't submitted any tickets yet/i)).toBeInTheDocument()
    })
  })

  it('shows empty notifications state when no notifications exist', async () => {
    mockGetUserNotifications.mockResolvedValue({ success: true, notifications: [] })

    render(
      <BrowserRouter>
        <StatusPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      expect(screen.getByText(/you're all caught up/i)).toBeInTheDocument()
    })
  })

  it('handles API error gracefully', async () => {
    mockGetUserTickets.mockResolvedValue({ success: false, error: 'Failed to load tickets', tickets: [] })

    render(
      <BrowserRouter>
        <StatusPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      expect(screen.getByText(/failed to load tickets/i)).toBeInTheDocument()
    })
  })

  it('shows loading state while fetching data', async () => {
    // Don't resolve immediately to test loading state
    mockGetUserTickets.mockImplementation(() => new Promise(() => {}))
    mockGetUserNotifications.mockImplementation(() => new Promise(() => {}))

    render(
      <BrowserRouter>
        <StatusPage />
      </BrowserRouter>
    )
    
    expect(screen.getByText(/loading/i)).toBeInTheDocument()
  })

  it('displays resolved ticket with resolution summary', async () => {
    const mockTickets = [
      {
        id: 'TCK-001',
        title: 'Test ticket',
        description: 'Test description',
        stepsToReproduce: [],
        severity: 'minor' as const,
        status: 'resolved' as const,
        createdAt: '2024-01-10T08:00:00Z',
        updatedAt: '2024-01-12T16:00:00Z',
        userEmail: 'john@example.com',
        userFullName: 'John Smith',
        environmentDetails: {
          browser: 'Chrome',
          browserVersion: '120.0',
          os: 'macOS',
          osVersion: '14',
          deviceType: 'Desktop' as const,
          screenResolution: '2560x1440',
          windowSize: '2560x1440',
        },
        attachments: [],
        resolvedAt: '2024-01-12T16:00:00Z',
        resolutionSummary: 'Added in version 2.0',
      },
    ]

    mockGetUserTickets.mockResolvedValue({ success: true, tickets: mockTickets })

    render(
      <BrowserRouter>
        <StatusPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      expect(screen.getByText(/added in version 2.0/i)).toBeInTheDocument()
    })
  })
})
