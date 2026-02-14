import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { PortalPage } from './PortalPage'
import * as ticketService from '../services/ticketService'

// Mock the ticketService module
jest.mock('../services/ticketService', () => ({
  getUserTickets: jest.fn(),
}))

const mockGetUserTickets = ticketService.getUserTickets as jest.MockedFunction<typeof ticketService.getUserTickets>

describe('PortalPage', () => {
  const mockTickets = [
    {
      id: 'TCK-001',
      title: 'Login page fails to load on mobile devices',
      status: 'resolved' as const,
      priority: 'high' as const,
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: '2024-01-18T15:45:00Z',
      resolvedAt: '2024-01-18T15:45:00Z',
      description: 'The login page does not load properly on mobile devices',
      severity: 'major' as const,
      stepsToReproduce: ['Open the app on mobile', 'Navigate to login'],
      userEmail: 'john@example.com',
      userFullName: 'John Smith',
      environmentDetails: {
        browser: 'Chrome Mobile',
        browserVersion: '120',
        os: 'iOS',
        osVersion: '17',
        deviceType: 'Mobile' as const,
        screenResolution: '390x844',
        windowSize: '390x844',
      },
      attachments: [],
    },
    {
      id: 'TCK-002',
      title: 'Dashboard chart not displaying data',
      status: 'in_progress' as const,
      priority: 'medium' as const,
      createdAt: '2024-01-20T09:00:00Z',
      updatedAt: '2024-01-21T14:30:00Z',
      resolvedAt: null,
      description: 'The chart on the dashboard is not showing any data',
      severity: 'minor' as const,
      stepsToReproduce: ['Navigate to dashboard', 'Look at the chart'],
      userEmail: 'john@example.com',
      userFullName: 'John Smith',
      environmentDetails: {
        browser: 'Chrome',
        browserVersion: '120',
        os: 'macOS',
        osVersion: '14',
        deviceType: 'Desktop' as const,
        screenResolution: '1920x1080',
        windowSize: '1920x1080',
      },
      attachments: [],
    },
    {
      id: 'TCK-003',
      title: 'Submit button is unresponsive',
      status: 'triaged' as const,
      priority: 'urgent' as const,
      createdAt: '2024-01-22T11:00:00Z',
      updatedAt: '2024-01-22T15:00:00Z',
      resolvedAt: null,
      description: 'The submit button does not respond to clicks',
      severity: 'major' as const,
      stepsToReproduce: ['Fill out the form', 'Click submit'],
      userEmail: 'john@example.com',
      userFullName: 'John Smith',
      environmentDetails: {
        browser: 'Firefox',
        browserVersion: '121',
        os: 'Windows',
        osVersion: '11',
        deviceType: 'Desktop' as const,
        screenResolution: '1920x1080',
        windowSize: '1920x1080',
      },
      attachments: [],
    },
  ]

  beforeEach(() => {
    jest.clearAllMocks()
    mockGetUserTickets.mockResolvedValue({
      success: true,
      tickets: mockTickets,
    })
  })

  it('renders the page title', async () => {
    render(
      <BrowserRouter>
        <PortalPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /user portal/i })).toBeInTheDocument()
    })
  })

  it('displays user name in the header', async () => {
    render(
      <BrowserRouter>
        <PortalPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      expect(screen.getByText(/John Smith/)).toBeInTheDocument()
    })
  })

  it('displays metrics cards with correct data', async () => {
    render(
      <BrowserRouter>
        <PortalPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      expect(screen.getByText('Total Submissions')).toBeInTheDocument()
      expect(screen.getAllByText('3').length).toBeGreaterThan(0) // 3 total tickets
      // Use specific queries to avoid conflicts with dropdown options
      expect(screen.getAllByText('Resolved').length).toBeGreaterThan(0)
      expect(screen.getAllByText('1').length).toBeGreaterThan(0) // 1 resolved ticket
      expect(screen.getByText('Avg. Resolution Time')).toBeInTheDocument()
    })
  })

  it('displays the tickets list', async () => {
    render(
      <BrowserRouter>
        <PortalPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      expect(screen.getByText('Login page fails to load on mobile devices')).toBeInTheDocument()
      expect(screen.getByText('Dashboard chart not displaying data')).toBeInTheDocument()
      expect(screen.getByText('Submit button is unresponsive')).toBeInTheDocument()
    })
  })

  it('displays ticket status badges', async () => {
    render(
      <BrowserRouter>
        <PortalPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      // Check that at least one badge exists for each status
      const resolvedBadges = screen.getAllByText('Resolved')
      expect(resolvedBadges.length).toBeGreaterThan(0)
      
      const inProgressBadges = screen.getAllByText('In Progress')
      expect(inProgressBadges.length).toBeGreaterThan(0)
      
      const triagedBadges = screen.getAllByText('Triaged')
      expect(triagedBadges.length).toBeGreaterThan(0)
    })
  })

  it('has filter dropdown for status', async () => {
    render(
      <BrowserRouter>
        <PortalPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      const filterSelect = screen.getByLabelText(/filter by status/i)
      expect(filterSelect).toBeInTheDocument()
    })
  })

  it('has sort dropdown', async () => {
    render(
      <BrowserRouter>
        <PortalPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      const sortSelect = screen.getByLabelText(/sort by/i)
      expect(sortSelect).toBeInTheDocument()
    })
  })

  it('has Generate Report button', async () => {
    render(
      <BrowserRouter>
        <PortalPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /generate report/i })).toBeInTheDocument()
    })
  })

  it('has Export PDF button', async () => {
    render(
      <BrowserRouter>
        <PortalPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /export pdf/i })).toBeInTheDocument()
    })
  })

  it('has Export CSV button', async () => {
    render(
      <BrowserRouter>
        <PortalPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /export csv/i })).toBeInTheDocument()
    })
  })

  it('shows loading state initially', () => {
    // Create a new promise that never resolves to test loading state
    mockGetUserTickets.mockImplementation(() => new Promise(() => {}))
    
    render(
      <BrowserRouter>
        <PortalPage />
      </BrowserRouter>
    )
    
    expect(screen.getByText(/loading/i)).toBeInTheDocument()
  })

  it('shows error message when tickets fail to load', async () => {
    mockGetUserTickets.mockResolvedValue({
      success: false,
      tickets: [],
      error: 'Failed to load tickets',
    })
    
    render(
      <BrowserRouter>
        <PortalPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      expect(screen.getByText('Failed to load tickets')).toBeInTheDocument()
    })
  })

  it('shows empty state when no tickets exist', async () => {
    mockGetUserTickets.mockResolvedValue({
      success: true,
      tickets: [],
    })
    
    render(
      <BrowserRouter>
        <PortalPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      expect(screen.getByText(/you haven't submitted any tickets/i)).toBeInTheDocument()
    })
  })

  it('filters tickets by status', async () => {
    render(
      <BrowserRouter>
        <PortalPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      const filterSelect = screen.getByLabelText(/filter by status/i)
      fireEvent.change(filterSelect, { target: { value: 'resolved' } })
    })

    await waitFor(() => {
      // Should show only resolved ticket
      expect(screen.getByText('Login page fails to load on mobile devices')).toBeInTheDocument()
      expect(screen.queryByText('Dashboard chart not displaying data')).not.toBeInTheDocument()
    })
  })

  it('shows success message when Generate Report is clicked', async () => {
    render(
      <BrowserRouter>
        <PortalPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      const generateButton = screen.getByRole('button', { name: /generate report/i })
      fireEvent.click(generateButton)
    })

    await waitFor(() => {
      expect(screen.getByText(/report generated successfully/i)).toBeInTheDocument()
    })
  })

  it('shows success message when Export PDF is clicked', async () => {
    render(
      <BrowserRouter>
        <PortalPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      const exportButton = screen.getByRole('button', { name: /export pdf/i })
      fireEvent.click(exportButton)
    })

    await waitFor(() => {
      expect(screen.getByText(/pdf export started/i)).toBeInTheDocument()
    })
  })

  it('shows success message when Export CSV is clicked', async () => {
    render(
      <BrowserRouter>
        <PortalPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      const exportButton = screen.getByRole('button', { name: /export csv/i })
      fireEvent.click(exportButton)
    })

    await waitFor(() => {
      expect(screen.getByText(/csv export started/i)).toBeInTheDocument()
    })
  })

  it('sorts tickets by oldest first', async () => {
    render(
      <BrowserRouter>
        <PortalPage />
      </BrowserRouter>
    )
    
    await waitFor(() => {
      const sortSelect = screen.getByLabelText(/sort by/i)
      fireEvent.change(sortSelect, { target: { value: 'oldest' } })
    })

    // The first ticket should be TCK-001 (oldest)
    const tickets = screen.getAllByRole('heading', { level: 3 })
    expect(tickets[0]).toHaveTextContent('Login page fails to load on mobile devices')
  })
})
