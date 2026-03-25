import logoIcon from '../assets/icon16.png'

export default function Footer() {
    const year = new Date().getFullYear()
    const SCORE_LEGEND = [
        { color: 'var(--green)',  dot: '#22c55e', label: '≥ 75 — Satisfaisant' },
        { color: 'var(--orange)', dot: '#f97316', label: '50–74 — Avec réserves' },
        { color: 'var(--red)',    dot: '#ef4444', label: '< 50 — Préoccupant' },
    ]

    return (
        <footer style={{
            width: '100%',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            background: '#0d1117',
            marginTop: 'auto',
        }}>
            <div className="footer-inner" style={{
                maxWidth: 1140,
                margin: '0 auto',
                padding: '18px 24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 14,
            }}>

                {/* Left — branding */}
                <div className="footer-branding" style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <img
                        src={logoIcon}
                        alt="CGV Guard logo"
                        style={{
                            width: 24,
                            height: 24,
                            flexShrink: 0,
                            mixBlendMode: 'screen',
                            filter: 'drop-shadow(0 1px 4px rgba(59,130,246,0.35))',
                        }}
                    />
                    <span style={{ fontSize: 12, color: '#64748b' }}>
                        © {year}{' '}
                        <strong style={{ color: '#94a3b8', fontWeight: 700 }}>CGV Guard</strong>
                    </span>
                </div>

                {/* Center — score legend */}
                <div className="footer-legend" style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                }}>
                    {SCORE_LEGEND.map(item => (
                        <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div style={{
                                width: 7,
                                height: 7,
                                borderRadius: '50%',
                                background: item.dot,
                                boxShadow: `0 0 5px ${item.dot}80`,
                                flexShrink: 0,
                            }} />
                            <span style={{ fontSize: 11, color: '#64748b', fontFamily: 'DM Mono, monospace' }}>
                                {item.label}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Right — tagline */}
                <span style={{
                    fontSize: 11,
                    color: '#475569',
                    fontStyle: 'italic',
                    letterSpacing: '0.2px',
                }}>
                </span>

            </div>
        </footer>
    )
}