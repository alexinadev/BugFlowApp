import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { StatusPage } from './StatusPage'

describe('StatusPage', () => {
  it('renders the page title', () => {
    render(
      <BrowserRouter>
        <StatusPage />
      </BrowserRouter>
    )
    
    expect(screen.getByText('Status Tracking')).toBeInTheDocument()
  })

  it('renders the placeholder message', () => {
    render(
      <BrowserRouter>
        <StatusPage />
      </BrowserRouter>
    )
    
    expect(screen.getByText(/This section will allow users to track their ticket status/i)).toBeInTheDocument()
  })
})
