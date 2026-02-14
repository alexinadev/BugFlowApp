import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { SubmitPage } from './SubmitPage'

// Mock ticket service
jest.mock('../services/ticketService', () => ({
  createTicket: jest.fn(),
}))

describe('SubmitPage', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders the page title', () => {
    render(
      <BrowserRouter>
        <SubmitPage />
      </BrowserRouter>
    )
    
    expect(screen.getByRole('heading', { name: 'Submit Bug Report' })).toBeInTheDocument()
  })

  it('renders all form fields', () => {
    render(
      <BrowserRouter>
        <SubmitPage />
      </BrowserRouter>
    )
    
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/severity/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/your name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /submit bug report/i })).toBeInTheDocument()
  })

  it('shows validation errors when submitting empty form', async () => {
    render(
      <BrowserRouter>
        <SubmitPage />
      </BrowserRouter>
    )
    
    fireEvent.click(screen.getByRole('button', { name: /submit bug report/i }))
    
    await waitFor(() => {
      expect(screen.getByText(/title is required/i)).toBeInTheDocument()
      expect(screen.getByText(/description is required/i)).toBeInTheDocument()
      expect(screen.getByText(/email is required/i)).toBeInTheDocument()
    })
  })

  it('shows error for invalid email format', async () => {
    render(
      <BrowserRouter>
        <SubmitPage />
      </BrowserRouter>
    )
    
    fireEvent.change(screen.getByLabelText(/title/i), { target: { value: 'Test bug' } })
    fireEvent.change(screen.getByLabelText(/description/i), { target: { value: 'Test description' } })
    fireEvent.change(screen.getByLabelText(/your name/i), { target: { value: 'Test User' } })
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'not-an-email' } })
    fireEvent.blur(screen.getByLabelText(/email/i))
    
    fireEvent.click(screen.getByRole('button', { name: /submit bug report/i }))
    
    await waitFor(() => {
      expect(screen.getByText(/please enter a valid email/i)).toBeInTheDocument()
    })
  })

  it('can add steps to reproduce', async () => {
    render(
      <BrowserRouter>
        <SubmitPage />
      </BrowserRouter>
    )
    
    const addStepButton = screen.getByRole('button', { name: /add step/i })
    fireEvent.click(addStepButton)
    
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/step 1/i)).toBeInTheDocument()
    })
  })

  it('shows environment details section', () => {
    render(
      <BrowserRouter>
        <SubmitPage />
      </BrowserRouter>
    )
    
    expect(screen.getByText(/environment details/i)).toBeInTheDocument()
  })

  it('submits form with valid data', async () => {
    const { createTicket } = await import('../services/ticketService')
    
    render(
      <BrowserRouter>
        <SubmitPage />
      </BrowserRouter>
    )
    
    fireEvent.change(screen.getByLabelText(/title/i), { target: { value: 'Test bug' } })
    fireEvent.change(screen.getByLabelText(/description/i), { target: { value: 'This is a test description' } })
    fireEvent.change(screen.getByLabelText(/your name/i), { target: { value: 'Test User' } })
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@example.com' } })
    
    fireEvent.click(screen.getByRole('button', { name: /submit bug report/i }))
    
    await waitFor(() => {
      expect(createTicket).toHaveBeenCalled()
    })
  })
})
