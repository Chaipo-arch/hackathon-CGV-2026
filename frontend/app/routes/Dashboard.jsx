import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router'
import { getSites, getAnalyses } from '../services/api'
import Layout from '../components/Layout'

// ══════════════════════════════════════════════
// HOOK RESPONSIVE
// Breakpoints : xs < 480 | sm < 768 | md < 1024 | lg+
// ══════════════════════════════════════════════
function useBreakpoint() {
  const [w, setW] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024)
  useEffect(() => {
    const handler = () => setW(window.innerWidth)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])
  return {
    w,
    isXs:     w < 480,   // iPhone 4 → petit mobile
    isSm:     w < 768,   // Mobile → tablette portrait
    isMd:     w < 1024,  // Tablette paysage
    isLg:     w >= 1024, // Desktop
  }
}

// ══════════════════════════════════════════════
// UTILITAIRES
// ══════════════════════════════════════════════
function scoreToRating(score) {
  if (score >= 70) return 'green'
  if (score >= 45) return 'orange'
  return 'red'
}

const RATING_CONFIG = {
  green:  { label: 'Satisfaisant',  color: '#22c55e', bg: 'rgba(34,197,94,0.1)',  border: 'rgba(34,197,94,0.25)'  },
  orange: { label: 'Avec réserves', color: '#f97316', bg: 'rgba(249,115,22,0.1)', border: 'rgba(249,115,22,0.25)' },
  red:    { label: 'Préoccupant',   color: '#ef4444', bg: 'rgba(239,68,68,0.1)',  border: 'rgba(239,68,68,0.25)'  },
}

// ══════════════════════════════════════════════
// SHIELD ICON
// ══════════════════════════════════════════════
function ShieldIcon({ rating, size = 28 }) {
  const c = RATING_CONFIG[rating]
  const paths = {
    green:  <polyline points="9 12 11 14 15 10" stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>,
    orange: <><line x1="12" y1="8" x2="12" y2="13" stroke="white" strokeWidth="2.5" strokeLinecap="round"/><circle cx="12" cy="16" r="1" fill="white"/></>,
    red:    <><line x1="12" y1="8" x2="12" y2="13" stroke="white" strokeWidth="2.5" strokeLinecap="round"/><circle cx="12" cy="16" r="1" fill="white"/></>,
  }
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.3, background: c.bg, border: `1px solid ${c.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24" fill="none" stroke={c.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        {paths[rating]}
      </svg>
    </div>
  )
}

// ══════════════════════════════════════════════
// SCORE RING
// ══════════════════════════════════════════════
function ScoreRing({ score, rating, size = 64 }) {
  const c      = RATING_CONFIG[rating]
  const radius = (size - 8) / 2
  const circ   = 2 * Math.PI * radius
  const dash   = (score / 100) * circ
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={radius} stroke="rgba(255,255,255,0.06)" strokeWidth="5" fill="none"/>
        <circle cx={size/2} cy={size/2} r={radius} stroke={c.color} strokeWidth="5" fill="none"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 4px ${c.color}60)` }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontFamily: 'DM Mono, monospace', fontWeight: 700, fontSize: size * 0.27, color: c.color, lineHeight: 1 }}>{score}</span>
        <span style={{ fontSize: size * 0.14, color: '#64748b', marginTop: 1 }}>/100</span>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════
// STATS BAR
// ══════════════════════════════════════════════
function StatsBar({ sites, bp }) {
  const stats = [
    { label: 'Sites analysés', value: sites.length,                                    color: '#3b82f6' },
    { label: 'Satisfaisants',  value: sites.filter(s => s.rating === 'green').length,  color: '#22c55e', dot: '#22c55e' },
    { label: 'Avec réserves',  value: sites.filter(s => s.rating === 'orange').length, color: '#f97316', dot: '#f97316' },
    { label: 'Préoccupants',   value: sites.filter(s => s.rating === 'red').length,    color: '#ef4444', dot: '#ef4444' },
  ]
  return (
    <div className="stats-grid" style={{
      display: 'grid',
      gridTemplateColumns: bp.isXs ? 'repeat(2, 1fr)' : bp.isSm ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
      gap: bp.isXs ? 8 : 12,
      marginBottom: bp.isXs ? 20 : 28,
    }}>
      {stats.map((s, i) => (
        <div key={s.label} className="stat-card" style={{ animationDelay: `${i * 0.06}s`, padding: bp.isXs ? '14px 16px' : '20px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            {s.dot && <div style={{ width: 7, height: 7, borderRadius: '50%', background: s.dot, boxShadow: `0 0 6px ${s.dot}80`, flexShrink: 0 }} />}
            <span style={{ fontSize: bp.isXs ? 9 : 11, color: '#64748b', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px', lineHeight: 1.2 }}>
              {s.label}
            </span>
          </div>
          <div style={{ fontFamily: 'DM Mono, monospace', fontSize: bp.isXs ? 20 : 24, fontWeight: 700, color: s.color, letterSpacing: '-0.5px' }}>
            {s.value}
          </div>
        </div>
      ))}
    </div>
  )
}

// ══════════════════════════════════════════════
// SITE CARD
// ══════════════════════════════════════════════
function SiteCard({ site, onView, onCompare, index, bp }) {
  const cfg       = RATING_CONFIG[site.rating]
  const highCount = site.clauses?.filter(c => c.severity === 'high').length ?? 0
  const ringSize  = bp.isXs ? 56 : 72

  return (
    <div
      className="site-card"
      onClick={() => onView(site.id)}
      style={{ '--card-accent': cfg.color, animationDelay: `${index * 0.07}s`, padding: bp.isXs ? '14px' : '20px' }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <ShieldIcon rating={site.rating} size={bp.isXs ? 30 : 36} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: bp.isXs ? 13 : 14, fontWeight: 700, color: '#e8edf5', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {site.name}
            </div>
            <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
              {site.analyzedAt}
            </div>
          </div>
        </div>

        <button
          onClick={e => { e.stopPropagation(); onCompare(site.id) }}
          style={{ padding: bp.isXs ? '3px 8px' : '4px 10px', borderRadius: 6, border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.04)', color: '#64748b', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.15s', flexShrink: 0 }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = '#3b82f6'; e.currentTarget.style.color = '#3b82f6' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#64748b' }}
        >
          Comparer
        </button>
      </div>

      {/* Score ring + label */}
      <div style={{ display: 'flex', alignItems: 'center', gap: bp.isXs ? 12 : 16, padding: '4px 0' }}>
        <ScoreRing score={site.score} rating={site.rating} size={ringSize} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', padding: '4px 10px', borderRadius: 6, background: cfg.bg, border: `1px solid ${cfg.border}`, fontSize: 11, fontWeight: 700, color: cfg.color, letterSpacing: '0.3px', marginBottom: 6, fontFamily: 'DM Mono, monospace' }}>
            {cfg.label.toUpperCase()}
          </div>
          {highCount > 0 && (
            <div style={{ fontSize: 12, color: '#64748b', display: 'flex', alignItems: 'center', gap: 5 }}>
              <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#ef4444', flexShrink: 0 }} />
              {highCount} clause{highCount > 1 ? 's' : ''} à risque élevé
            </div>
          )}
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={e => { e.stopPropagation(); onView(site.id) }}
        style={{ width: '100%', padding: bp.isXs ? '8px' : '9px', borderRadius: 9, border: 'none', background: 'rgba(59,130,246,0.12)', color: '#3b82f6', fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: bp.isXs ? 12 : 13, cursor: 'pointer', transition: 'all 0.15s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(59,130,246,0.22)' }}
        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(59,130,246,0.12)' }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
        </svg>
        Voir le détail
      </button>
    </div>
  )
}

// ══════════════════════════════════════════════
// LOADING STATE
// ══════════════════════════════════════════════
function LoadingState() {
  return (
    <Layout>
      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 0' }}>
        <div style={{ textAlign: 'center', color: '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', border: '3px solid rgba(59,130,246,0.2)', borderTopColor: '#3b82f6', animation: 'spin 0.8s linear infinite' }} />
          <span style={{ fontSize: 14 }}>Chargement des sites…</span>
        </div>
      </main>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </Layout>
  )
}

// ══════════════════════════════════════════════
// ERROR STATE
// ══════════════════════════════════════════════
function ErrorState({ error }) {
  return (
    <Layout>
      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 0' }}>
        <div style={{ textAlign: 'center', color: '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <div style={{ fontSize: 40 }}>⚠️</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#94a3b8' }}>Erreur de chargement</div>
          <div style={{ fontSize: 13 }}>{error}</div>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>Réessayer</button>
        </div>
      </main>
    </Layout>
  )
}

// ══════════════════════════════════════════════
// DASHBOARD PRINCIPAL
// ══════════════════════════════════════════════
export default function Dashboard() {
  const navigate = useNavigate()
  const bp       = useBreakpoint()

  const [sites,   setSites]   = useState([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)
  const [search,  setSearch]  = useState('')
  const [filter,  setFilter]  = useState('all')
  const [sortBy,  setSortBy]  = useState('score')

  // ── Chargement API ──────────────────────────────────────
  useEffect(() => {
    async function load() {
      try {
        const [sitesData, analysesData] = await Promise.all([
          getSites(),
          getAnalyses(),
        ])
        const merged = sitesData.map(site => {
          const siteAnalyses = analysesData.filter(a => a.site_id === site.id)
          const last = siteAnalyses.sort((a, b) => new Date(b.date_analyse) - new Date(a.date_analyse))[0]
          return {
            ...site,
            score:      last?.score ?? 0,
            rating:     scoreToRating(last?.score ?? 0),
            analyzedAt: last?.date_analyse
              ? last.date_analyse.slice(0, 10).split('-').reverse().join('/')
              : '—',
            clauses: [],
          }
        })
        setSites(merged)
      } catch (err) {
        console.error(err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // ── Filtres & tri ───────────────────────────────────────
  const filtered = useMemo(() => {
    let s = [...sites]
    if (search)           s = s.filter(x => x.name.toLowerCase().includes(search.toLowerCase()))
    if (filter !== 'all') s = s.filter(x => x.rating === filter)
    if (sortBy === 'score') s.sort((a, b) => b.score - a.score)
    if (sortBy === 'name')  s.sort((a, b) => a.name.localeCompare(b.name))
    if (sortBy === 'date')  s.sort((a, b) => new Date(b.analyzedAt) - new Date(a.analyzedAt))
    return s
  }, [search, filter, sortBy, sites])

  if (loading) return <LoadingState />
  if (error)   return <ErrorState error={error} />

  // ── Colonnes de la grille selon la résolution ───────────
  const gridCols = bp.isXs
    ? '1fr'
    : bp.isSm
    ? 'repeat(auto-fill, minmax(280px, 1fr))'
    : 'repeat(auto-fill, minmax(300px, 1fr))'

  return (
    <Layout>
      <main style={{ flex: 1, paddingBottom: bp.isXs ? 48 : 64, paddingTop: bp.isXs ? 20 : 32 }}>
        <div className="container">

          {/* ── Page header ──────────────────────────────── */}
          <div style={{ marginBottom: bp.isXs ? 18 : 28 }}>
            <h1 className="page-title" style={{
              display: 'flex', alignItems: 'center', gap: 10,
              fontSize: bp.isXs ? 20 : bp.isSm ? 22 : 28,
            }}>
              <svg width={bp.isXs ? 20 : 26} height={bp.isXs ? 20 : 26} viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" style={{ flexShrink: 0 }}>
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                <polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
              Dashboard
            </h1>
            <p className="page-subtitle" style={{ fontSize: bp.isXs ? 13 : 15 }}>
              Analyse et suivi des CGV de vos sites
            </p>
          </div>

          {/* ── Stats ────────────────────────────────────── */}
          <StatsBar sites={sites} bp={bp} />

          {/* ── Contrôles ────────────────────────────────── */}
          <div style={{
            display: 'flex',
            flexDirection: bp.isSm ? 'column' : 'row',
            alignItems: bp.isSm ? 'stretch' : 'center',
            gap: bp.isXs ? 8 : 12,
            marginBottom: bp.isXs ? 14 : 20,
          }}>

            {/* Barre de recherche */}
            <div className="search-bar" style={{ flex: bp.isSm ? 'none' : 1, minWidth: 0, maxWidth: bp.isSm ? '100%' : 360 }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" style={{ flexShrink: 0 }}>
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input
                type="text"
                placeholder="Rechercher un site…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', padding: 0, flexShrink: 0 }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              )}
            </div>

            {/* Ligne chips + tri */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              flexWrap: bp.isXs ? 'wrap' : 'nowrap',
              justifyContent: bp.isXs ? 'flex-start' : 'flex-end',
            }}>
              {/* Filter chips — scroll horizontal sur xs */}
              <div style={{
                display: 'flex',
                gap: 6,
                overflowX: bp.isXs ? 'auto' : 'visible',
                paddingBottom: bp.isXs ? 2 : 0,
                flex: bp.isXs ? 1 : 'none',
                WebkitOverflowScrolling: 'touch',
              }}>
                {[
                  { key: 'all',    label: 'Tous' },
                  { key: 'green',  label: bp.isXs ? '✓' : 'Satisfaisants' },
                  { key: 'orange', label: bp.isXs ? '~' : 'Avec réserves' },
                  { key: 'red',    label: bp.isXs ? '✗' : 'Préoccupants'  },
                ].map(f => (
                  <button
                    key={f.key}
                    onClick={() => setFilter(f.key)}
                    className={`filter-chip ${filter === f.key ? (f.key === 'all' ? 'active' : `active-${f.key}`) : ''}`}
                    style={{ whiteSpace: 'nowrap', flexShrink: 0, padding: bp.isXs ? '5px 10px' : '6px 14px', fontSize: bp.isXs ? 12 : 13 }}
                  >
                    {f.key !== 'all' && (
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: f.key === 'green' ? '#22c55e' : f.key === 'orange' ? '#f97316' : '#ef4444', flexShrink: 0 }} />
                    )}
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Sélecteur de tri */}
              <select
                className="input"
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                style={{ width: 'auto', minWidth: bp.isXs ? 130 : 150, fontSize: bp.isXs ? 13 : 14, flexShrink: 0 }}
              >
                <option value="score">Par score</option>
                <option value="name">Par nom</option>
                <option value="date">Par date</option>
              </select>
            </div>
          </div>

          {/* ── Compteur résultats ────────────────────────── */}
          <div style={{ fontSize: 12, color: '#64748b', marginBottom: bp.isXs ? 12 : 16 }}>
            <span style={{ fontFamily: 'DM Mono, monospace', color: '#94a3b8', fontWeight: 600 }}>{filtered.length}</span>
            {' '}site{filtered.length !== 1 ? 's' : ''} affiché{filtered.length !== 1 ? 's' : ''}
            {filter !== 'all' && <span> · filtre actif</span>}
          </div>

          {/* ── Grille des sites ──────────────────────────── */}
          {filtered.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: gridCols, gap: bp.isXs ? 10 : 16 }}>
              {filtered.map((site, i) => (
                <SiteCard
                  key={site.id}
                  site={site}
                  index={i}
                  bp={bp}
                  onView={id => navigate(`/sites/${id}`)}
                  onCompare={id => navigate(`/compare?ids=${id},`)}
                />
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: bp.isXs ? '48px 0' : '80px 0', color: '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: 'rgba(59,130,246,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="1.5">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
              </div>
              <div style={{ fontSize: bp.isXs ? 14 : 16, fontWeight: 700, color: '#94a3b8' }}>Aucun site trouvé</div>
              <div style={{ fontSize: 13 }}>Modifiez les filtres ou la recherche</div>
            </div>
          )}

        </div>
      </main>

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </Layout>
  )
}