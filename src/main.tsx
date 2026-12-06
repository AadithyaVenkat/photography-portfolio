import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './portfolio.css'
import { PortfolioApp } from './PortfolioApp'

const rootElement = document.querySelector<HTMLDivElement>('#app')
if (!rootElement) throw new Error('Missing #app root element')

createRoot(rootElement).render(
  <StrictMode>
    <PortfolioApp />
  </StrictMode>,
)
