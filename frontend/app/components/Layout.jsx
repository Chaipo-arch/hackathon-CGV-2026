import Header from './Header'
import Footer from './Footer'

/**
 * Layout global — Header + contenu centré + Footer
 * @param {ReactNode} children
 * @param {boolean} fullWidth — désactive le max-width si true
 */
export default function Layout({ children, fullWidth = false }) {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--bg)',
    }}>
      <Header />

      <div style={{
        flex: 1,
        width: '100%',
        maxWidth: fullWidth ? '100%' : 1100,
        margin: '0 auto',
        padding: '0 32px',
        boxSizing: 'border-box',
      }}>
        {children}
      </div>

      <Footer />
    </div>
  )
}