import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { SITES, SITE_DETAIL } from '../data/mockData'
import Layout from '../components/Layout'
import Breadcrumb from '../components/Breadcrumb'

const SEV_CONFIG = {
  high:   { label: 'ÉLEVÉ',  color: '#ef4444', bg: 'rgba(239,68,68,0.1)',  border: 'rgba(239,68,68,0.25)',  icon: '🔴' },
  medium: { label: 'MOYEN',  color: '#f97316', bg: 'rgba(249,115,22,0.1)', border: 'rgba(249,115,22,0.25)', icon: '🟠' },
  low:    { label: 'FAIBLE', color: '#22c55e', bg: 'rgba(34,197,94,0.1)',  border: 'rgba(34,197,94,0.25)',  icon: '🟢' },
}

const RATING_CONFIG = {
  green:  { label: 'CGV satisfaisantes',          color: '#22c55e', bg: 'rgba(34,197,94,0.1)',  border: 'rgba(34,197,94,0.25)' },
  orange: { label: 'CGV acceptables avec réserves', color: '#f97316', bg: 'rgba(249,115,22,0.1)', border: 'rgba(249,115,22,0.25)' },
  red:    { label: 'CGV préoccupantes',            color: '#ef4444', bg: 'rgba(239,68,68,0.1)',  border: 'rgba(239,68,68,0.25)' },
}

const CLAUSE_TYPES_FR = {
  'Data Privacy':       'Vie privée & données',
  'Third-Party Sharing':'Partage tiers',
  'Abusive Clauses':    'Clauses abusives',
  'Data Retention':     'Conservation',
}

const CLAUSE_TYPE_ICONS = {
  'Data Privacy':       '🔒',
  'Third-Party Sharing':'🤝',
  'Abusive Clauses':    '⚠️',
  'Data Retention':     '💾',
}

// Animated score ring
function ScoreRing({ score, rating, size = 120 }) {
  const c = RATING_CONFIG[rating]
  const r = (size - 12) / 2
  const circ = 2 * Math.PI * r
  const dash  = (score / 100) * circ
  const filterId = `glow-${rating}`

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <defs>
          <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <circle cx={size/2} cy={size/2} r={r} stroke="rgba(255,255,255,0.06)" strokeWidth="8" fill="none"/>
        <circle
          cx={size/2} cy={size/2} r={r}
          stroke={c.color} strokeWidth="8" fill="none"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          filter={`url(#${filterId})`}
          style={{ transition: 'stroke-dasharray 1s cubic-bezier(0.4,0,0.2,1)' }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontWeight: 800,
          fontSize: size * 0.28, color: c.color, lineHeight: 1,
          letterSpacing: '-1px',
        }}>{score}</span>
        <span style={{ fontSize: size * 0.12, color: '#64748b', marginTop: 2 }}>/100</span>
      </div>
    </div>
  )
}

// Progress bar
function ProgressBar({ pct, color }) {
  return (
    <div style={{
      height: 8,
      background: 'rgba(255,255,255,0.06)',
      borderRadius: 99,
      overflow: 'hidden',
    }}>
      <div style={{
        height: '100%',
        borderRadius: 99,
        background: color,
        width: `${Math.max(0, Math.min(100, pct))}%`,
        boxShadow: `0 0 6px ${color}60`,
        transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)',
      }} />
    </div>
  )
}

// Clause card row
function ClauseRow({ clause }) {
  const cfg = SEV_CONFIG[clause.severity]
  return (
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: 12,
      padding: '14px 16px',
      background: '#111420',
      border: `1px solid rgba(255,255,255,0.06)`,
      borderLeft: `3px solid ${cfg.color}`,
      borderRadius: 10,
      transition: 'border-color 0.15s, background 0.15s',
      cursor: 'default',
    }}
      onMouseEnter={e => { e.currentTarget.style.background = '#1a2030'; e.currentTarget.style.borderLeftColor = cfg.color; }}
      onMouseLeave={e => { e.currentTarget.style.background = '#111420'; }}
    >
      {/* Severity icon */}
      <div style={{
        width: 32, height: 32, borderRadius: 8,
        background: cfg.bg, border: `1px solid ${cfg.border}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={cfg.color} strokeWidth="2.5" strokeLinecap="round">
          {clause.severity === 'high' && (
            <><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>
          )}
          {clause.severity === 'medium' && (
            <><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></>
          )}
          {clause.severity === 'low' && (
            <><polyline points="20 6 9 17 4 12"/></>
          )}
        </svg>
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center',
            padding: '2px 8px', borderRadius: 4,
            background: 'rgba(0,0,0,0.2)', border: `1px solid ${cfg.border}`,
            fontSize: 10, fontWeight: 700, color: cfg.color,
            letterSpacing: '0.6px', fontFamily: 'DM Mono, monospace',
          }}>
            {cfg.label}
          </span>
        </div>
        <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.6 }}>
          {clause.text}
        </p>
      </div>

      {/* Points */}
      <span style={{
        fontFamily: 'DM Mono, monospace',
        fontSize: 12, fontWeight: 700,
        color: cfg.color,
        flexShrink: 0, marginTop: 2,
        whiteSpace: 'nowrap',
      }}>
        {clause.pts} pts
      </span>
    </div>
  )
}

export default function SiteDetail() {
  const { id }   = useParams()
  const navigate = useNavigate()
  const [tab, setTab] = useState('clauses')

  const site   = SITES.find(s => s.id === parseInt(id))
  const detail = SITE_DETAIL

  if (!site) return (
    <Layout>
      <div style={{ padding: '80px 24px', textAlign: 'center', color: '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <div style={{ fontSize: 48 }}>🔍</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: '#94a3b8' }}>Site introuvable</div>
        <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>Retour au Dashboard</button>
      </div>
    </Layout>
  )

  const rc = RATING_CONFIG[site.rating]

  const CLAUSE_TYPES = ['Data Privacy', 'Third-Party Sharing', 'Abusive Clauses', 'Data Retention']

  return (
    <Layout>
      <div className="container" style={{ padding: '24px 24px 0' }}>
        <Breadcrumb items={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Sites' },
          { label: site.name },
        ]} />
      </div>

      <main style={{ flex: 1, paddingBottom: 64 }}>
        <div className="container">

          {/* ── Site hero header ── */}
          <div style={{
            background: '#111420',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 16,
            padding: '28px 28px',
            marginBottom: 28,
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            flexWrap: 'wrap',
            position: 'relative',
            overflow: 'hidden',
          }}>
            {/* Ambient glow */}
            <div style={{
              position: 'absolute',
              top: -40, right: -40,
              width: 200, height: 200,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${rc.color}15 0%, transparent 70%)`,
              pointerEvents: 'none',
            }} />

            {/* Domain icon */}
            <div style={{
              width: 56, height: 56, borderRadius: 14,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 22, flexShrink: 0,
            }}>
              🌐
            </div>

            {/* Site info */}
            <div style={{ flex: 1, minWidth: 200 }}>
              <h1 style={{ fontSize: 26, fontWeight: 800, color: '#e8edf5', letterSpacing: '-0.5px', marginBottom: 4 }}>
                {site.name}
              </h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '4px 12px', borderRadius: 7,
                  background: rc.bg, border: `1px solid ${rc.border}`,
                  fontSize: 12, fontWeight: 700, color: rc.color,
                  fontFamily: 'DM Mono, monospace',
                }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: rc.color, boxShadow: `0 0 5px ${rc.color}` }} />
                  {rc.label.toUpperCase()}
                </span>
                <span style={{ fontSize: 12, color: '#64748b' }}>Analysé le {site.analyzedAt}</span>
              </div>
            </div>

            {/* Score ring */}
            <ScoreRing score={site.score} rating={site.rating} size={110} />

            {/* CTA */}
            <button
              className="btn btn-primary"
              onClick={() => navigate(`/compare?ids=${site.id},`)}
              style={{ display: 'flex', alignItems: 'center', gap: 8, alignSelf: 'center' }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"/>
              </svg>
              Comparer ce site
            </button>
          </div>

          {/* ── Tabs ── */}
          <div className="tab-bar" style={{ marginBottom: 28 }}>
            {[
              { key: 'clauses',   label: 'Clauses', icon: '📋' },
              { key: 'breakdown', label: 'Détail du score', icon: '📊' },
              { key: 'history',   label: 'Historique', icon: '📈' },
            ].map(t => (
              <button
                key={t.key}
                className={`tab-btn ${tab === t.key ? 'active' : ''}`}
                onClick={() => setTab(t.key)}
              >
                <span style={{ marginRight: 5 }}>{t.icon}</span>
                {t.label}
              </button>
            ))}
          </div>

          {/* ── TAB: Clauses ── */}
          {tab === 'clauses' && (
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'flex-start' }}>

              {/* Main content */}
              <div style={{ flex: 2, minWidth: 300, display: 'flex', flexDirection: 'column', gap: 24 }}>
                {CLAUSE_TYPES.map(type => {
                  const group = detail.clauses.filter(c => c.type === type)
                  if (!group.length) return null
                  return (
                    <div key={type}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 12 }}>
                        <span style={{ fontSize: 16 }}>{CLAUSE_TYPE_ICONS[type]}</span>
                        <h3 style={{ fontSize: 15, fontWeight: 700, color: '#e8edf5' }}>
                          {CLAUSE_TYPES_FR[type] || type}
                        </h3>
                        <span style={{
                          marginLeft: 2,
                          display: 'inline-flex', alignItems: 'center',
                          padding: '2px 8px', borderRadius: 99,
                          background: 'rgba(255,255,255,0.06)',
                          fontSize: 11, color: '#64748b', fontWeight: 600,
                        }}>
                          {group.length} clause{group.length > 1 ? 's' : ''}
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {group.map(c => (
                          <ClauseRow key={c.id} clause={c} />
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Score sidebar */}
              <div className="score-sidebar" style={{ flex: 1, minWidth: 240, maxWidth: 300, position: 'sticky', top: 76 }}>
                <div className="card">
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#e8edf5', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                    </svg>
                    Score par catégorie
                  </div>
                  {detail.scoreBreakdown.map(item => (
                    <div key={item.label} style={{ marginBottom: 18 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <span style={{ fontSize: 12, color: '#94a3b8' }}>{item.label}</span>
                        <span style={{ fontSize: 13, fontWeight: 700, color: item.color, fontFamily: 'DM Mono, monospace' }}>
                          {item.pts} pts
                        </span>
                      </div>
                      <ProgressBar pct={item.pct} color={item.color} />
                    </div>
                  ))}

                  <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 10 }}>
                      Légende
                    </div>
                    {[
                      { label: 'Impact élevé',  color: '#ef4444' },
                      { label: 'Impact moyen',  color: '#f97316' },
                      { label: 'Impact faible', color: '#22c55e' },
                    ].map(l => (
                      <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 7 }}>
                        <div style={{
                          width: 10, height: 10, borderRadius: 3,
                          background: l.color + '30', border: `1px solid ${l.color}60`,
                          flexShrink: 0,
                        }} />
                        <span style={{ fontSize: 12, color: '#64748b' }}>{l.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB: Score Breakdown ── */}
          {tab === 'breakdown' && (
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'flex-start' }}>
              <div className="card" style={{ flex: 1, minWidth: 300, maxWidth: 560 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: '#e8edf5', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                  </svg>
                  Détail du score par critère
                </h3>
                {detail.scoreBreakdown.map((item, i) => (
                  <div key={item.label} style={{ marginBottom: 24, animationDelay: `${i * 0.1}s` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontSize: 14, color: '#e8edf5', fontWeight: 500 }}>{item.label}</span>
                      <span style={{ fontSize: 15, fontWeight: 700, color: item.color, fontFamily: 'DM Mono, monospace' }}>
                        {item.pts} pts
                      </span>
                    </div>
                    <ProgressBar pct={item.pct} color={item.color} />
                    <div style={{ fontSize: 11, color: '#64748b', marginTop: 4, fontFamily: 'DM Mono, monospace' }}>
                      {item.pct}% du score maximal possible
                    </div>
                  </div>
                ))}
              </div>

              {/* Summary card */}
              <div className="card" style={{ minWidth: 220, maxWidth: 280 }}>
                <div style={{ textAlign: 'center', marginBottom: 20 }}>
                  <ScoreRing score={site.score} rating={site.rating} size={100} />
                </div>
                <div style={{
                  display: 'inline-flex', alignItems: 'center',
                  justifyContent: 'center', width: '100%',
                  padding: '10px 16px', borderRadius: 10,
                  background: rc.bg, border: `1px solid ${rc.border}`,
                  fontSize: 13, fontWeight: 700, color: rc.color,
                  marginBottom: 16,
                }}>
                  {rc.label}
                </div>
                <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.6, textAlign: 'center' }}>
                  Score calculé sur la base de {detail.clauses.length} clause{detail.clauses.length > 1 ? 's' : ''} analysée{detail.clauses.length > 1 ? 's' : ''}
                </p>
              </div>
            </div>
          )}

          {/* ── TAB: History ── */}
          {tab === 'history' && (
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                </svg>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: '#e8edf5' }}>Évolution du score</h3>
                <span style={{
                  padding: '3px 9px', borderRadius: 99,
                  background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)',
                  fontSize: 10, color: '#3b82f6', fontWeight: 700, fontFamily: 'DM Mono, monospace',
                }}>
                  BIENTÔT DISPONIBLE
                </span>
              </div>

              {/* Mini timeline placeholder */}
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 0, padding: '20px 0', position: 'relative' }}>
                {/* Baseline */}
                <div style={{ position: 'absolute', bottom: 28, left: 0, right: 0, height: 1, background: 'rgba(255,255,255,0.05)' }} />

                {[
                  { month: 'Jan', score: 71, rating: 'orange' },
                  { month: 'Fév', score: 63, rating: 'orange' },
                  { month: 'Mar', score: 58, rating: 'orange' },
                ].map((v, i) => {
                  const c = RATING_CONFIG[v.rating]
                  return (
                    <div key={v.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, position: 'relative' }}>
                      {/* Score */}
                      <span style={{ fontFamily: 'DM Mono, monospace', fontWeight: 700, fontSize: 18, color: c.color }}>
                        {v.score}
                      </span>
                      {/* Node */}
                      <div style={{
                        width: 12, height: 12, borderRadius: '50%',
                        background: c.color,
                        boxShadow: `0 0 8px ${c.color}80`,
                        zIndex: 1,
                      }} />
                      {/* Month */}
                      <span style={{ fontSize: 12, color: '#64748b' }}>{v.month}</span>
                      {/* Connector line */}
                      {i < 2 && (
                        <div style={{
                          position: 'absolute', top: '50%', right: '-50%', width: '100%',
                          height: 1, background: 'rgba(255,255,255,0.1)',
                          zIndex: 0,
                        }} />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* ── Bottom actions ── */}
          <div style={{ marginTop: 36, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button
              className="btn btn-secondary"
              onClick={() => navigate('/dashboard')}
              style={{ display: 'flex', alignItems: 'center', gap: 7 }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M19 12H5"/><polyline points="12 19 5 12 12 5"/>
              </svg>
              Retour au Dashboard
            </button>
            <button
              className="btn btn-ghost"
              style={{ color: '#3b82f6', display: 'flex', alignItems: 'center', gap: 7 }}
              onClick={() => navigate(`/compare?ids=${site.id},`)}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"/>
              </svg>
              Comparer ce site
            </button>
          </div>

        </div>
      </main>
    </Layout>
  )
}