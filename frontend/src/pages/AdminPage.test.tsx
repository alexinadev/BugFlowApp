import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { AdminPage } from './AdminPage'

describe('AdminPage', () => {
  it('renders the page title', () => {
    render(
      <BrowserRouter>
        <AdminPage />
      </BrowserRouter>
    )
    
    expect(screen.getByText('Admin Dashboard')).toBeInTheDocument()
  })

  it('renders the placeholder message', () => {
    render(
      <BrowserRouter>
        <AdminPage />
      </BrowserRouter>
    )
    
    expect(screen.getByText(/This section will allow administrators to manage tickets/i)).toBeInTheDocument()
  })
})
