import { useNavigate } from 'react-router'

/**
 * Fil d'Ariane générique
 * @param {Array} items — [{ label: 'Dashboard', path: '/dashboard' }, { label: 'Amazon.fr' }]
 * Le dernier item est la page courante (sans path, non cliquable)
 */
export default function Breadcrumb({ items = [] }) {
    const navigate = useNavigate()

    return (
        <nav style={{
            maxWidth: 1100,
            margin: '0 auto',
            padding: '20px 32px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            flexWrap: 'wrap',
        }}>
            {items.map((item, index) => {
                const isLast = index === items.length - 1

                return (
                    <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {/* Séparateur (pas sur le premier élément) */}
                        {index > 0 && (
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2">
                                <polyline points="9 18 15 12 9 6" />
                            </svg>
                        )}

                        {/* Item */}
                        {isLast ? (
                            <span style={{
                                fontSize: 13,
                                fontWeight: 600,
                                color: 'var(--text)',
                            }}>
                                {item.label}
                            </span>
                        ) : (
                            <span
                                onClick={() => item.path && navigate(item.path)}
                                style={{
                                    fontSize: 13,
                                    color: 'var(--accent)',
                                    cursor: item.path ? 'pointer' : 'default',
                                    transition: 'opacity 0.15s',
                                    fontWeight: 500,
                                }}
                                onMouseEnter={e => { if (item.path) e.target.style.opacity = '0.7' }}
                                onMouseLeave={e => { e.target.style.opacity = '1' }}
                            >
                                {item.label}
                            </span>
                        )}
                    </div>
                )
            })}
        </nav>
    )
}