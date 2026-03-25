import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router'
import { SITES } from '../data/mockData'
import Layout from '../components/Layout'

const RATING_CONFIG = {
  green:  { label: 'Satisfaisant', color: '#22c55e', bg: 'rgba(34,197,94,0.1)',  border: 'rgba(34,197,94,0.25)'  },
  orange: { label: 'Avec réserves', color: '#f97316', bg: 'rgba(249,115,22,0.1)', border: 'rgba(249,115,22,0.25)' },
  red:    { label: 'Préoccupant',  color: '#ef4444', bg: 'rgba(239,68,68,0.1)',  border: 'rgba(239,68,68,0.25)'  },
}

// Severity shield icon
function ShieldIcon({ rating, size = 28 }) {
  const c = RATING_CONFIG[rating]
  const svgPaths = {
    green: <polyline points="9 12 11 14 15 10" stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>,
    orange: <><line x1="12" y1="8" x2="12" y2="13" stroke="white" strokeWidth="2.5" strokeLinecap="round"/><circle cx="12" cy="16" r="1" fill="white"/></>,
    red:    <><line x1="12" y1="8" x2="12" y2="13" stroke="white" strokeWidth="2.5" strokeLinecap="round"/><circle cx="12" cy="16" r="1" fill="white"/></>,
  }
  return (
    <div style={{
      width: size, height: size,
      borderRadius: size * 0.3,
      background: c.bg,
      border: `1px solid ${c.border}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    }}>
      <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24" fill="none" stroke={c.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        {svgPaths[rating]}
      </svg>
    </div>
  )
}

// Score ring (circular progress)
function ScoreRing({ score, rating, size = 64 }) {
  const c = RATING_CONFIG[rating]
  const radius = (size - 8) / 2
  const circ   = 2 * Math.PI * radius
  const dash   = (score / 100) * circ

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={radius} stroke="rgba(255,255,255,0.06)" strokeWidth="5" fill="none"/>
        <circle
          cx={size/2} cy={size/2} r={radius}
          stroke={c.color} strokeWidth="5" fill="none"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 4px ${c.color}60)` }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{
          fontFamily: 'DM Mono, monospace',
          fontWeight: 700,
          fontSize: size * 0.27,
          color: c.color,
          lineHeight: 1,
        }}>{score}</span>
        <span style={{ fontSize: size * 0.14, color: '#64748b', marginTop: 1 }}>/100</span>
      </div>
    </div>
  )
}

// Summary stats
// Remplace l'intégralité de la fonction StatsBar par celle-ci :

function StatsBar({ sites }) {
  const total   = sites.length
  const greens  = sites.filter(s => s.rating === 'green').length
  const oranges = sites.filter(s => s.rating === 'orange').length
  const reds    = sites.filter(s => s.rating === 'red').length

  const stats = [
    { label: 'Sites analysés', value: total,   color: '#3b82f6' },
    { label: 'Satisfaisants',  value: greens,  color: '#22c55e', dot: '#22c55e' },
    { label: 'Avec réserves',  value: oranges, color: '#f97316', dot: '#f97316' },
    { label: 'Préoccupants',   value: reds,    color: '#ef4444', dot: '#ef4444' },
  ]

  return (
    <div
      className="stats-grid"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 12,
        marginBottom: 28,
      }}
    >
      {stats.map((s, i) => (
        <div key={s.label} className="stat-card" style={{ animationDelay: `${i * 0.06}s` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            {s.dot && (
              <div style={{
                width: 8, height: 8, borderRadius: '50%',
                background: s.dot, boxShadow: `0 0 6px ${s.dot}80`,
              }} />
            )}
            <span style={{
              fontSize: 11, color: '#64748b', fontWeight: 500,
              textTransform: 'uppercase', letterSpacing: '0.5px',
            }}>
              {s.label}
            </span>
          </div>
          <div style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: 24, fontWeight: 700,
            color: s.color, letterSpacing: '-0.5px',
          }}>
            {s.value}
          </div>
        </div>
      ))}
    </div>
  )
}

// Site card
function SiteCard({ site, onView, onCompare, index }) {
  const cfg = RATING_CONFIG[site.rating]
  const highCount = site.clauses?.filter(c => c.severity === 'high').length ?? 0

  return (
    <div
      className="site-card"
      onClick={() => onView(site.id)}
      style={{ '--card-accent': cfg.color, animationDelay: `${index * 0.07}s` }}
    >
      {/* Card header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <ShieldIcon rating={site.rating} size={36} />
          <div style={{ minWidth: 0 }}>
            <div style={{
              fontSize: 14, fontWeight: 700, color: '#e8edf5',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>
              {site.name}
            </div>
            <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
              {site.analyzedAt}
            </div>
          </div>
        </div>

        {/* Checkbox compare */}
        <button
          onClick={e => { e.stopPropagation(); onCompare(site.id); }}
          style={{
            padding: '4px 10px',
            borderRadius: 6,
            border: '1px solid rgba(255,255,255,0.08)',
            background: 'rgba(255,255,255,0.04)',
            color: '#64748b',
            fontSize: 11,
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: 'DM Sans, sans-serif',
            transition: 'all 0.15s',
            flexShrink: 0,
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = '#3b82f6'; e.currentTarget.style.color = '#3b82f6'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#64748b'; }}
        >
          Comparer
        </button>
      </div>

      {/* Score ring + info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '6px 0' }}>
        <ScoreRing score={site.score} rating={site.rating} size={72} />
        <div style={{ flex: 1 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center',
            padding: '4px 10px', borderRadius: 6,
            background: cfg.bg, border: `1px solid ${cfg.border}`,
            fontSize: 11, fontWeight: 700, color: cfg.color,
            letterSpacing: '0.3px', marginBottom: 8,
            fontFamily: 'DM Mono, monospace',
          }}>
            {cfg.label.toUpperCase()}
          </div>
          {highCount > 0 && (
            <div style={{ fontSize: 12, color: '#64748b', display: 'flex', alignItems: 'center', gap: 5 }}>
              <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#ef4444' }} />
              {highCount} clause{highCount > 1 ? 's' : ''} à risque élevé
            </div>
          )}
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={e => { e.stopPropagation(); onView(site.id); }}
        style={{
          width: '100%',
          padding: '9px',
          borderRadius: 9,
          border: 'none',
          background: 'rgba(59,130,246,0.12)',
          color: '#3b82f6',
          fontFamily: 'DM Sans, sans-serif',
          fontWeight: 600,
          fontSize: 13,
          cursor: 'pointer',
          transition: 'all 0.15s',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
        }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(59,130,246,0.22)'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(59,130,246,0.12)'; }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
        </svg>
        Voir le détail
      </button>
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [search, setSearch]   = useState('')
  const [filter, setFilter]   = useState('all')
  const [sortBy, setSortBy]   = useState('score')

  const filtered = useMemo(() => {
    let s = [...SITES]
    if (search) s = s.filter(x => x.name.toLowerCase().includes(search.toLowerCase()))
    if (filter !== 'all') s = s.filter(x => x.rating === filter)
    if (sortBy === 'score')  s.sort((a, b) => b.score - a.score)
    if (sortBy === 'name')   s.sort((a, b) => a.name.localeCompare(b.name))
    if (sortBy === 'date')   s.sort((a, b) => new Date(b.analyzedAt) - new Date(a.analyzedAt))
    return s
  }, [search, filter, sortBy])

  const handleCompare = (id) => {
    navigate(`/compare?ids=${id},`)
  }

  return (
    <Layout>

      <main style={{ flex: 1, paddingBottom: 64, paddingTop: 32 }}>
        <div className="container">

          {/* ── Page header ── */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
              <div>
                <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                    <polyline points="9 22 9 12 15 12 15 22"/>
                  </svg>
                  Dashboard
                </h1>
                <p className="page-subtitle">Analyse et suivi des CGV de vos sites</p>
              </div>
              <button
                className="btn btn-primary btn-lg"
                onClick={() => navigate('/compare')}
                style={{ display: 'flex', alignItems: 'center', gap: 8 }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                Analyser un nouveau site
              </button>
            </div>
          </div>

          {/* ── Stats ── */}
          <StatsBar sites={SITES} />

          {/* ── Controls bar ── */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginBottom: 20,
            flexWrap: 'wrap',
          }}>
            {/* Search */}
            <div className="search-bar" style={{ flex: 1, minWidth: 200, maxWidth: 360 }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input
                type="text"
                placeholder="Rechercher un site…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <button onClick={() => setSearch('')} style={{ background:'none',border:'none',cursor:'pointer',color:'#64748b',display:'flex',padding:0 }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              )}
            </div>

            {/* Filter chips */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {[
                { key: 'all',    label: 'Tous' },
                { key: 'green',  label: 'Satisfaisants' },
                { key: 'orange', label: 'Avec réserves' },
                { key: 'red',    label: 'Préoccupants' },
              ].map(f => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={`filter-chip ${filter === f.key ? (f.key === 'all' ? 'active' : `active-${f.key}`) : ''}`}
                >
                  {f.key !== 'all' && (
                    <div style={{
                      width: 6, height: 6, borderRadius: '50%',
                      background: f.key === 'green' ? '#22c55e' : f.key === 'orange' ? '#f97316' : '#ef4444',
                    }} />
                  )}
                  {f.label}
                </button>
              ))}
            </div>

            {/* Sort */}
            <select
              className="input"
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              style={{ width: 'auto', minWidth: 150 }}
            >
              <option value="score">Trier par score</option>
              <option value="name">Trier par nom</option>
              <option value="date">Trier par date</option>
            </select>
          </div>

          {/* ── Result count ── */}
          <div style={{ fontSize: 12, color: '#64748b', marginBottom: 16 }}>
            <span style={{ fontFamily: 'DM Mono, monospace', color: '#94a3b8', fontWeight: 600 }}>{filtered.length}</span>
            {' '}site{filtered.length !== 1 ? 's' : ''} affiché{filtered.length !== 1 ? 's' : ''}
            {filter !== 'all' && <span> · filtre actif</span>}
          </div>

          {/* ── Site grid ── */}
          {filtered.length > 0 ? (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: 16,
            }}>
              {filtered.map((site, i) => (
                <SiteCard
                  key={site.id}
                  site={site}
                  index={i}
                  onView={id => navigate(`/sites/${id}`)}
                  onCompare={handleCompare}
                />
              ))}
            </div>
          ) : (
            <div style={{
              textAlign: 'center',
              padding: '80px 0',
              color: '#64748b',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
            }}>
              <div style={{
                width: 56, height: 56, borderRadius: 16,
                background: 'rgba(59,130,246,0.08)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="1.5">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#94a3b8' }}>Aucun site trouvé</div>
              <div style={{ fontSize: 13 }}>Modifiez les filtres ou la recherche</div>
            </div>
          )}
        </div>
      </main>
    </Layout>
  )
}