import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router'
import logoIcon from '../assets/icon128.png'

const NAV_LINKS = [
    {
        label: 'Dashboard',
        path: '/dashboard',
        icon: (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
        ),
    },
    {
        label: 'Comparer',
        path: '/compare',
        icon: (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 3H5a2 2 0 0 0-2 2v4" /><path d="M9 21H5a2 2 0 0 1-2-2v-4" />
                <path d="M15 3h4a2 2 0 0 1 2 2v4" /><path d="M15 21h4a2 2 0 0 0 2-2v-4" />
                <line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" />
            </svg>
        ),
    },
]

export default function Header() {
    const navigate = useNavigate()
    const location = useLocation()
    const [menuOpen, setMenuOpen] = useState(false)

    return (
        <>
            <header style={{
                width: '100%',
                background: 'rgba(8, 11, 18, 0.9)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                position: 'sticky',
                top: 0,
                zIndex: 200,
            }}>
                {/* Thin accent line on top */}
                <div style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0,
                    height: 2,
                    background: 'linear-gradient(90deg, transparent 0%, #3b82f6 30%, #06b6d4 60%, transparent 100%)',
                    opacity: 0.6,
                }} />

                <div style={{
                    maxWidth: 1140,
                    margin: '0 auto',
                    padding: '0 24px',
                    height: 60,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 20,
                }}>

                    {/* ── Logo ── */}
                    <button
                        onClick={() => navigate('/dashboard')}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            cursor: 'pointer',
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            flexShrink: 0,
                        }}
                    >
                        {/* Icon128 logo */}
                        <img
                            src={logoIcon}
                            alt="CGV Guard logo"
                            style={{
                                width: 32,
                                height: 32,
                                flexShrink: 0,
                                mixBlendMode: 'screen',
                                filter: 'drop-shadow(0 2px 8px rgba(59,130,246,0.45))',
                            }}
                        />
                        <span style={{
                            fontWeight: 800,
                            fontSize: 16,
                            color: '#e8edf5',
                            letterSpacing: '-0.3px',
                        }}>
                            CGV <span style={{ color: '#3b82f6' }}>Guard</span>
                        </span>
                    </button>

                    {/* ── Desktop Nav ── */}
                    <nav style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 3,
                        flex: 1,
                        justifyContent: 'center',
                    }} className="header-nav-desktop">
                        {NAV_LINKS.map(link => {
                            const isActive = location.pathname.startsWith(link.path)
                            return (
                                <button
                                    key={link.path}
                                    onClick={() => navigate(link.path)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 6,
                                        padding: '7px 15px',
                                        borderRadius: 8,
                                        border: 'none',
                                        background: isActive ? 'rgba(59,130,246,0.15)' : 'transparent',
                                        color: isActive ? '#3b82f6' : '#64748b',
                                        fontWeight: isActive ? 700 : 500,
                                        fontSize: 14,
                                        cursor: 'pointer',
                                        transition: 'all 0.15s',
                                        fontFamily: 'DM Sans, sans-serif',
                                        position: 'relative',
                                    }}
                                    onMouseEnter={e => { if (!isActive) { e.currentTarget.style.color = '#e8edf5'; e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; } }}
                                    onMouseLeave={e => { if (!isActive) { e.currentTarget.style.color = '#64748b'; e.currentTarget.style.background = 'transparent'; } }}
                                >
                                    {link.icon}
                                    {link.label}
                                    {isActive && (
                                        <span style={{
                                            position: 'absolute',
                                            bottom: -1,
                                            left: '50%',
                                            transform: 'translateX(-50%)',
                                            width: 20,
                                            height: 2,
                                            borderRadius: 2,
                                            background: '#3b82f6',
                                        }} />
                                    )}
                                </button>
                            )
                        })}
                    </nav>

                    {/* ── Right side ── */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                        {/*<span style={{
                            fontSize: 10,
                            fontWeight: 700,
                            padding: '4px 9px',
                            borderRadius: 99,
                            background: 'rgba(6, 182, 212, 0.1)',
                            border: '1px solid rgba(6, 182, 212, 0.25)',
                            color: '#06b6d4',
                            letterSpacing: '0.5px',
                            textTransform: 'uppercase',
                            fontFamily: 'DM Mono, monospace',
                        }}>
                            v2.0 BETA
                        </span>*/}

                        {/* Mobile hamburger */}
                        <button
                            onClick={() => setMenuOpen(o => !o)}
                            className="header-hamburger"
                            style={{
                                display: 'none',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 36,
                                height: 36,
                                borderRadius: 8,
                                border: '1px solid rgba(255,255,255,0.07)',
                                background: 'rgba(255,255,255,0.04)',
                                cursor: 'pointer',
                                color: '#94a3b8',
                            }}
                            aria-label="Menu"
                        >
                            {menuOpen ? (
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                            ) : (
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
                                </svg>
                            )}
                        </button>
                    </div>

                </div>
            </header>

            {/* ── Mobile dropdown menu ── */}
            {menuOpen && (
                <div style={{
                    position: 'fixed',
                    top: 60,
                    left: 0,
                    right: 0,
                    background: 'rgba(8, 11, 18, 0.97)',
                    backdropFilter: 'blur(20px)',
                    borderBottom: '1px solid rgba(255,255,255,0.07)',
                    zIndex: 190,
                    padding: '12px 16px 16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                    animation: 'fadeIn 0.15s ease',
                }}>
                    {NAV_LINKS.map(link => {
                        const isActive = location.pathname.startsWith(link.path)
                        return (
                            <button
                                key={link.path}
                                onClick={() => { navigate(link.path); setMenuOpen(false); }}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 10,
                                    padding: '12px 14px',
                                    borderRadius: 10,
                                    border: 'none',
                                    background: isActive ? 'rgba(59,130,246,0.15)' : 'transparent',
                                    color: isActive ? '#3b82f6' : '#94a3b8',
                                    fontWeight: isActive ? 700 : 500,
                                    fontSize: 15,
                                    cursor: 'pointer',
                                    fontFamily: 'DM Sans, sans-serif',
                                    textAlign: 'left',
                                    width: '100%',
                                }}
                            >
                                {link.icon}
                                {link.label}
                            </button>
                        )
                    })}
                </div>
            )}

            <style>{`
        @media (max-width: 640px) {
          .header-nav-desktop { display: none !important; }
          .header-hamburger { display: flex !important; }
        }
      `}</style>
        </>
    )
}