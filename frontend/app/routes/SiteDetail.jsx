import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router'
import { getSite, getAnalysesBySite, getClausesByAnalyse } from '../services/api'
import Layout from '../components/Layout'
import Breadcrumb from '../components/Breadcrumb'

// ══════════════════════════════════════════════
// HOOK RESPONSIVE
// ══════════════════════════════════════════════
function useBreakpoint() {
  const [w, setW] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024)
  useEffect(() => {
    const handler = () => setW(window.innerWidth)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])
  return { w, isXs: w < 480, isSm: w < 768, isMd: w < 1024, isLg: w >= 1024 }
}

// ══════════════════════════════════════════════
// UTILITAIRES
// ══════════════════════════════════════════════
function scoreToRating(score) {
  if (score >= 70) return 'green'
  if (score >= 45) return 'orange'
  return 'red'
}

const SEV_CONFIG = {
  high:   { label: 'ÉLEVÉ',  color: '#ef4444', bg: 'rgba(239,68,68,0.1)',  border: 'rgba(239,68,68,0.25)'  },
  medium: { label: 'MOYEN',  color: '#f97316', bg: 'rgba(249,115,22,0.1)', border: 'rgba(249,115,22,0.25)' },
  low:    { label: 'FAIBLE', color: '#22c55e', bg: 'rgba(34,197,94,0.1)',  border: 'rgba(34,197,94,0.25)'  },
}

const RATING_CONFIG = {
  green:  { label: 'CGV satisfaisantes',           color: '#22c55e', bg: 'rgba(34,197,94,0.1)',  border: 'rgba(34,197,94,0.25)'  },
  orange: { label: 'CGV acceptables avec réserves', color: '#f97316', bg: 'rgba(249,115,22,0.1)', border: 'rgba(249,115,22,0.25)' },
  red:    { label: 'CGV préoccupantes',             color: '#ef4444', bg: 'rgba(239,68,68,0.1)',  border: 'rgba(239,68,68,0.25)'  },
}

const CLAUSE_TYPE_FR = {
  abusive:  { label: 'Légale', icon: '⚖️' },
  personal_data: { label: 'Vie privée & données', icon: '🔒' },
  third_party:    { label: 'Revente de données', icon: '⚖️' },
  retention: { label: 'Rétention', icon: '🛡️' },
  recourse: { label: 'Droit de rétractation', icon: '🛡️' },

}

// ══════════════════════════════════════════════
// SCORE RING
// ══════════════════════════════════════════════
function ScoreRing({ score, rating, size = 120 }) {
  const c = RATING_CONFIG[rating]
  const r = (size - 12) / 2
  const circ = 2 * Math.PI * r
  const dash = (score / 100) * circ
  const fid = `glow-${rating}-${size}`
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <defs>
          <filter id={fid} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <circle cx={size/2} cy={size/2} r={r} stroke="rgba(255,255,255,0.06)" strokeWidth="8" fill="none"/>
        <circle cx={size/2} cy={size/2} r={r} stroke={c.color} strokeWidth="8" fill="none"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" filter={`url(#${fid})`}
          style={{ transition: 'stroke-dasharray 1s cubic-bezier(0.4,0,0.2,1)' }}/>
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontFamily: 'DM Mono, monospace', fontWeight: 800, fontSize: size * 0.28, color: c.color, lineHeight: 1, letterSpacing: '-1px' }}>{score}</span>
        <span style={{ fontSize: size * 0.12, color: '#64748b', marginTop: 2 }}>/100</span>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════
// PROGRESS BAR
// ══════════════════════════════════════════════
function ProgressBar({ pct, color }) {
  return (
    <div style={{ height: 8, background: 'rgba(255,255,255,0.06)', borderRadius: 99, overflow: 'hidden' }}>
      <div style={{ height: '100%', borderRadius: 99, background: color, width: `${Math.max(0, Math.min(100, pct))}%`, boxShadow: `0 0 6px ${color}60`, transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)' }}/>
    </div>
  )
}

// ══════════════════════════════════════════════
// CLAUSE ROW
// ══════════════════════════════════════════════
function ClauseRow({ clause, bp }) {
  const cfg = SEV_CONFIG[clause.severity] ?? SEV_CONFIG.low
  return (
    <div
      style={{ display: 'flex', alignItems: 'flex-start', gap: bp.isXs ? 10 : 12, padding: bp.isXs ? '11px 12px' : '14px 16px', background: '#111420', border: `1px solid rgba(255,255,255,0.06)`, borderLeft: `3px solid ${cfg.color}`, borderRadius: 10, transition: 'background 0.15s', cursor: 'default' }}
      onMouseEnter={e => { e.currentTarget.style.background = '#1a2030' }}
      onMouseLeave={e => { e.currentTarget.style.background = '#111420' }}
    >
      <div style={{ width: bp.isXs ? 26 : 32, height: bp.isXs ? 26 : 32, borderRadius: 8, background: cfg.bg, border: `1px solid ${cfg.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={cfg.color} strokeWidth="2.5" strokeLinecap="round">
          {clause.severity === 'high'   && <><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>}
          {clause.severity === 'medium' && <><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></>}
          {clause.severity === 'low'    && <polyline points="20 6 9 17 4 12"/>}
        </svg>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ marginBottom: 4 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', padding: '2px 8px', borderRadius: 4, background: 'rgba(0,0,0,0.2)', border: `1px solid ${cfg.border}`, fontSize: 10, fontWeight: 700, color: cfg.color, letterSpacing: '0.6px', fontFamily: 'DM Mono, monospace' }}>
            {cfg.label}
          </span>
        </div>
        <p style={{ fontSize: bp.isXs ? 12 : 13, color: '#94a3b8', lineHeight: 1.6, margin: 0 }}>
          {clause.content}
        </p>
      </div>
      {!bp.isXs && (
        <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 12, fontWeight: 700, color: cfg.color, flexShrink: 0, marginTop: 2, whiteSpace: 'nowrap' }}>
          {clause.score_impact} pts
        </span>
      )}
    </div>
  )
}

// ══════════════════════════════════════════════
// SCORE BREAKDOWN HELPER
// ══════════════════════════════════════════════
function buildScoreBreakdown(clauses) {
  const groups = {}
  clauses.forEach(c => {
    if (!groups[c.type]) groups[c.type] = { total: 0, count: 0 }
    groups[c.type].total += c.score_impact
    groups[c.type].count += 1
  })
  return Object.entries(groups).map(([type, data]) => {
    const cfg   = CLAUSE_TYPE_FR[type] ?? { label: type, icon: '📄' }
    const color = data.total <= -15 ? '#ef4444' : data.total <= -8 ? '#f97316' : '#22c55e'
    return { label: `${cfg.icon} ${cfg.label}`, pts: data.total, pct: Math.max(0, Math.min(100, 100 + data.total * 2)), color }
  })
}

// ══════════════════════════════════════════════
// SITE DETAIL
// ══════════════════════════════════════════════
export default function SiteDetail() {
  const { id }   = useParams()
  const navigate = useNavigate()
  const bp       = useBreakpoint()
  const [tab, setTab] = useState('clauses')

  const [site,    setSite]    = useState(null)
  const [clauses, setClauses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  useEffect(() => {
    async function load() {
      try {
        const siteData   = await getSite(id)
        const analyses   = await getAnalysesBySite(id)
        const lastAnal   = analyses.sort((a, b) => new Date(b.date_analyse) - new Date(a.date_analyse))[0]
        const clauseData = lastAnal ? await getClausesByAnalyse(lastAnal.id) : []
        setSite({
          ...siteData,
          score:      lastAnal?.score ?? 0,
          rating:     scoreToRating(lastAnal?.score ?? 0),
          analyzedAt: lastAnal?.date_analyse
            ? lastAnal.date_analyse.slice(0, 10).split('-').reverse().join('/')
            : '—',
        })
        setClauses(clauseData)
      } catch (err) {
        console.error(err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) return (
    <Layout>
      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 0' }}>
        <div style={{ textAlign: 'center', color: '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', border: '3px solid rgba(59,130,246,0.2)', borderTopColor: '#3b82f6', animation: 'spin 0.8s linear infinite' }}/>
          <span style={{ fontSize: 14 }}>Chargement du site…</span>
        </div>
      </main>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </Layout>
  )

  if (error || !site) return (
    <Layout>
      <div style={{ padding: '80px 24px', textAlign: 'center', color: '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <div style={{ fontSize: 48 }}>🔍</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: '#94a3b8' }}>Site introuvable</div>
        {error && <div style={{ fontSize: 13 }}>{error}</div>}
        <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>Retour au Dashboard</button>
      </div>
    </Layout>
  )

  const rc             = RATING_CONFIG[site.rating]
  const scoreBreakdown = buildScoreBreakdown(clauses)
  const clausesByType  = clauses.reduce((acc, c) => { if (!acc[c.type]) acc[c.type] = []; acc[c.type].push(c); return acc }, {})
  const ringSize       = bp.isXs ? 68 : bp.isSm ? 84 : 110

  return (
    <Layout>
      <div className="container" style={{ padding: bp.isXs ? '14px 12px 0' : '24px 24px 0' }}>
        <Breadcrumb items={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Sites' },
          { label: site.name },
        ]}/>
      </div>

      <main style={{ flex: 1, paddingBottom: bp.isXs ? 48 : 64 }}>
        <div className="container">

          {/* ── Hero ──────────────────────────────────────── */}
          <div style={{
            background: '#111420',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: bp.isXs ? 12 : 16,
            padding: bp.isXs ? '14px' : bp.isSm ? '18px' : '28px',
            marginBottom: bp.isXs ? 14 : 28,
            display: 'flex',
            flexDirection: bp.isSm ? 'column' : 'row',
            alignItems: bp.isSm ? 'flex-start' : 'center',
            gap: bp.isXs ? 12 : 24,
            position: 'relative', overflow: 'hidden',
          }}>
            <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, borderRadius: '50%', background: `radial-gradient(circle, ${rc.color}15 0%, transparent 70%)`, pointerEvents: 'none' }}/>

            {/* Ligne icône + infos + ring (mobile) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: bp.isXs ? 10 : 18, width: '100%', flex: 1 }}>
              <div style={{ width: bp.isXs ? 40 : 56, height: bp.isXs ? 40 : 56, borderRadius: bp.isXs ? 10 : 14, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: bp.isXs ? 16 : 22, flexShrink: 0 }}>
                🌐
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <h1 style={{ fontSize: bp.isXs ? 16 : bp.isSm ? 20 : 26, fontWeight: 800, color: '#e8edf5', letterSpacing: '-0.5px', marginBottom: 5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {site.name}
                </h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 9px', borderRadius: 7, background: rc.bg, border: `1px solid ${rc.border}`, fontSize: 10, fontWeight: 700, color: rc.color, fontFamily: 'DM Mono, monospace' }}>
                    <div style={{ width: 5, height: 5, borderRadius: '50%', background: rc.color, boxShadow: `0 0 5px ${rc.color}` }}/>
                    {rc.label.toUpperCase()}
                  </span>
                  <span style={{ fontSize: 11, color: '#64748b' }}>Analysé le {site.analyzedAt}</span>
                </div>
              </div>
              {/* Ring inline sur sm */}
              {bp.isSm && <ScoreRing score={site.score} rating={site.rating} size={ringSize}/>}
            </div>

            {/* CTA pleine largeur sur mobile / Ring + CTA sur desktop */}
            {bp.isSm ? (
              <button className="btn btn-primary" onClick={() => navigate(`/compare?ids=${site.id},`)} style={{ width: '100%', justifyContent: 'center', gap: 8 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"/>
                </svg>
                Comparer ce site
              </button>
            ) : (
              <>
                <ScoreRing score={site.score} rating={site.rating} size={ringSize}/>
                <button className="btn btn-primary" onClick={() => navigate(`/compare?ids=${site.id},`)} style={{ display: 'flex', alignItems: 'center', gap: 8, alignSelf: 'center', flexShrink: 0 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"/>
                  </svg>
                  Comparer ce site
                </button>
              </>
            )}
          </div>

          {/* ── Tabs ─────────────────────────────────────── */}
          <div className="tab-bar" style={{ marginBottom: bp.isXs ? 14 : 28, overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
            {[
              { key: 'clauses',   label: 'Clauses',         icon: '📋' },
              { key: 'breakdown', label: bp.isXs ? 'Score' : 'Détail du score', icon: '📊' },
              { key: 'history',   label: 'Historique',       icon: '📈' },
            ].map(t => (
              <button key={t.key} className={`tab-btn ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}
                style={{ whiteSpace: 'nowrap', fontSize: bp.isXs ? 12 : 14, padding: bp.isXs ? '8px 12px' : '11px 20px' }}>
                <span style={{ marginRight: 4 }}>{t.icon}</span>{t.label}
              </button>
            ))}
          </div>

          {/* ── TAB : Clauses ────────────────────────────── */}
          {tab === 'clauses' && (
            <div style={{ display: 'flex', flexDirection: bp.isMd ? 'column' : 'row', gap: bp.isXs ? 12 : 24, alignItems: 'flex-start' }}>
              {/* Liste clauses */}
              <div style={{ flex: 2, minWidth: 0, width: '100%', display: 'flex', flexDirection: 'column', gap: bp.isXs ? 14 : 24 }}>
                {Object.entries(clausesByType).map(([type, group]) => {
                  const cfg = CLAUSE_TYPE_FR[type] ?? { label: type, icon: '📄' }
                  return (
                    <div key={type}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: bp.isXs ? 8 : 12 }}>
                        <span style={{ fontSize: bp.isXs ? 13 : 15 }}>{cfg.icon}</span>
                        <h3 style={{ fontSize: bp.isXs ? 13 : 15, fontWeight: 700, color: '#e8edf5' }}>{cfg.label}</h3>
                        <span style={{ marginLeft: 2, padding: '2px 8px', borderRadius: 99, background: 'rgba(255,255,255,0.06)', fontSize: 11, color: '#64748b', fontWeight: 600 }}>
                          {group.length} clause{group.length > 1 ? 's' : ''}
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: bp.isXs ? 6 : 8 }}>
                        {group.map(c => <ClauseRow key={c.id} clause={c} bp={bp}/>)}
                      </div>
                    </div>
                  )
                })}
                {clauses.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>Aucune clause trouvée.</div>
                )}
              </div>

              {/* Score sidebar */}
              <div style={{ flex: 1, width: '100%', minWidth: bp.isMd ? 0 : 240, maxWidth: bp.isMd ? '100%' : 300, position: bp.isMd ? 'static' : 'sticky', top: 76 }}>
                <div className="card" style={{ padding: bp.isXs ? '14px' : '20px 24px' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#e8edf5', marginBottom: bp.isXs ? 12 : 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                    Score par catégorie
                  </div>
                  <div style={{ display: bp.isXs ? 'grid' : 'block', gridTemplateColumns: bp.isXs ? 'repeat(2, 1fr)' : undefined, gap: bp.isXs ? 10 : undefined }}>
                    {scoreBreakdown.map(item => (
                      <div key={item.label} style={{ marginBottom: bp.isXs ? 0 : 16 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                          <span style={{ fontSize: 11, color: '#94a3b8' }}>{item.label}</span>
                          <span style={{ fontSize: 11, fontWeight: 700, color: item.color, fontFamily: 'DM Mono, monospace' }}>{item.pts} pts</span>
                        </div>
                        <ProgressBar pct={item.pct} color={item.color}/>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: bp.isXs ? 12 : 18, paddingTop: bp.isXs ? 10 : 14, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ fontSize: 10, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>Légende</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px' }}>
                      {[{ label: 'Impact élevé', color: '#ef4444' }, { label: 'Impact moyen', color: '#f97316' }, { label: 'Impact faible', color: '#22c55e' }].map(l => (
                        <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <div style={{ width: 9, height: 9, borderRadius: 2, background: l.color + '30', border: `1px solid ${l.color}60`, flexShrink: 0 }}/>
                          <span style={{ fontSize: 11, color: '#64748b' }}>{l.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB : Breakdown ──────────────────────────── */}
          {tab === 'breakdown' && (
            <div style={{ display: 'flex', flexDirection: bp.isMd ? 'column' : 'row', gap: bp.isXs ? 12 : 24, alignItems: 'flex-start' }}>
              <div className="card" style={{ flex: 2, minWidth: 0, padding: bp.isXs ? '14px' : '20px 24px' }}>
                <h3 style={{ fontSize: bp.isXs ? 13 : 15, fontWeight: 700, color: '#e8edf5', marginBottom: bp.isXs ? 14 : 24, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                  Détail du score par critère
                </h3>
                {scoreBreakdown.map((item, i) => (
                  <div key={item.label} style={{ marginBottom: bp.isXs ? 16 : 24 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
                      <span style={{ fontSize: bp.isXs ? 13 : 14, color: '#e8edf5', fontWeight: 500 }}>{item.label}</span>
                      <span style={{ fontSize: bp.isXs ? 13 : 15, fontWeight: 700, color: item.color, fontFamily: 'DM Mono, monospace' }}>{item.pts} pts</span>
                    </div>
                    <ProgressBar pct={item.pct} color={item.color}/>
                    <div style={{ fontSize: 11, color: '#64748b', marginTop: 4, fontFamily: 'DM Mono, monospace' }}>{item.pct}% du score maximal</div>
                  </div>
                ))}
              </div>
              <div className="card breakdown-summary" style={{ flex: 1, minWidth: 0, width: bp.isMd ? '100%' : 'auto', padding: bp.isXs ? '14px' : '20px 24px' }}>
                <div className="score-ring-wrapper" style={{ display: 'flex', justifyContent: 'center', marginBottom: bp.isXs ? 12 : 20 }}>
                  <ScoreRing score={site.score} rating={site.rating} size={bp.isXs ? 76 : 96}/>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', padding: '9px 14px', borderRadius: 10, background: rc.bg, border: `1px solid ${rc.border}`, fontSize: bp.isXs ? 11 : 13, fontWeight: 700, color: rc.color, marginBottom: 10 }}>
                  {rc.label}
                </div>
                <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.6, textAlign: 'center' }}>
                  {clauses.length} clause{clauses.length > 1 ? 's' : ''} analysée{clauses.length > 1 ? 's' : ''}
                </p>
              </div>
            </div>
          )}

          {/* ── TAB : History ────────────────────────────── */}
          {tab === 'history' && (
            <div className="card" style={{ padding: bp.isXs ? '14px' : '20px 24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: bp.isXs ? 14 : 24, flexWrap: 'wrap' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                <h3 style={{ fontSize: bp.isXs ? 13 : 15, fontWeight: 700, color: '#e8edf5' }}>Évolution du score</h3>
                <span style={{ padding: '2px 8px', borderRadius: 99, background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', fontSize: 10, color: '#3b82f6', fontWeight: 700, fontFamily: 'DM Mono, monospace' }}>
                  BIENTÔT DISPONIBLE
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', padding: '16px 0', position: 'relative' }}>
                <div style={{ position: 'absolute', bottom: 24, left: 0, right: 0, height: 1, background: 'rgba(255,255,255,0.05)' }}/>
                {[{ month: 'Jan', score: 71, rating: 'orange' }, { month: 'Fév', score: 63, rating: 'orange' }, { month: 'Mar', score: 58, rating: 'orange' }].map(v => {
                  const c = RATING_CONFIG[v.rating]
                  return (
                    <div key={v.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7, position: 'relative' }}>
                      <span style={{ fontFamily: 'DM Mono, monospace', fontWeight: 700, fontSize: bp.isXs ? 14 : 18, color: c.color }}>{v.score}</span>
                      <div style={{ width: 11, height: 11, borderRadius: '50%', background: c.color, boxShadow: `0 0 8px ${c.color}80`, zIndex: 1 }}/>
                      <span style={{ fontSize: 12, color: '#64748b' }}>{v.month}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* ── Actions ──────────────────────────────────── */}
          <div style={{ marginTop: bp.isXs ? 20 : 36, display: 'flex', flexDirection: bp.isXs ? 'column' : 'row', gap: bp.isXs ? 8 : 12 }}>
            <button className="btn btn-secondary" onClick={() => navigate('/dashboard')} style={{ display: 'flex', alignItems: 'center', justifyContent: bp.isXs ? 'center' : 'flex-start', gap: 7 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M19 12H5"/><polyline points="12 19 5 12 12 5"/>
              </svg>
              Retour au Dashboard
            </button>
            <button className="btn btn-ghost" onClick={() => navigate(`/compare?ids=${site.id},`)} style={{ color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: bp.isXs ? 'center' : 'flex-start', gap: 7 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"/>
              </svg>
              Comparer ce site
            </button>
          </div>

        </div>
      </main>

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </Layout>
  )
}