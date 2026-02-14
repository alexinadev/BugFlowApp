import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { PortalPage } from './PortalPage'

describe('PortalPage', () => {
  it('renders the page title', () => {
    render(
      <BrowserRouter>
        <PortalPage />
      </BrowserRouter>
    )
    
    expect(screen.getByText('User Portal')).toBeInTheDocument()
  })

  it('renders the placeholder message', () => {
    render(
      <BrowserRouter>
        <PortalPage />
      </BrowserRouter>
    )
    
    expect(screen.getByText(/This section will allow users to view their submitted tickets/i)).toBeInTheDocument()
  })
})
