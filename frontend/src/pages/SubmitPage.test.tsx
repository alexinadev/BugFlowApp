import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { SubmitPage } from './SubmitPage'

describe('SubmitPage', () => {
  it('renders the page title', () => {
    render(
      <BrowserRouter>
        <SubmitPage />
      </BrowserRouter>
    )
    
    expect(screen.getByText('Submit Bug Report')).toBeInTheDocument()
  })

  it('renders the placeholder message', () => {
    render(
      <BrowserRouter>
        <SubmitPage />
      </BrowserRouter>
    )
    
    expect(screen.getByText(/This section will allow users to submit bug reports/i)).toBeInTheDocument()
  })
})
