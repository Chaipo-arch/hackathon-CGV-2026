import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { SITES, COMPARE_DATA } from '../data/mockData'
import Layout from '../components/Layout'
import Breadcrumb from '../components/Breadcrumb'

const CATEGORIES = [
  { key: 'Données personnelles', icon: '🔒' },
  { key: 'Revente à des tiers', icon: '🤝' },
  { key: 'Clauses abusives', icon: '⚠️' },
  { key: 'Conservation des données', icon: '💾' },
  { key: 'Droits de recours', icon: '⚖️' },
]

const SEV_CONFIG = {
  high: { label: 'ÉLEVÉ', color: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)' },
  medium: { label: 'MOYEN', color: '#f97316', bg: 'rgba(249,115,22,0.08)', border: 'rgba(249,115,22,0.2)' },
  low: { label: 'FAIBLE', color: '#22c55e', bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.2)' },
  'not-found': { label: 'ABSENT', color: '#64748b', bg: 'rgba(100,116,139,0.08)', border: 'rgba(100,116,139,0.2)' },
}

const RATING_CONFIG = {
  green: { color: '#22c55e', bg: 'rgba(34,197,94,0.12)', border: 'rgba(34,197,94,0.3)' },
  orange: { color: '#f97316', bg: 'rgba(249,115,22,0.12)', border: 'rgba(249,115,22,0.3)' },
  red: { color: '#ef4444', bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.3)' },
}

function SiteSelector({ label, value, onChange, exclude }) {
  return (
    <div style={{ flex: 1, minWidth: 180, maxWidth: 280 }}>
      <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        {label}
      </label>
      <select
        className="input"
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{ width: '100%' }}
      >
        <option value="">— Choisir un site —</option>
        {SITES.filter(s => s.id !== parseInt(exclude)).map(s => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}
      </select>
    </div>
  )
}

function SeverityCell({ clause }) {
  const cfg = SEV_CONFIG[clause.severity]
  return (
    <div style={{
      background: cfg.bg,
      border: `1px solid ${cfg.border}`,
      borderRadius: 10,
      padding: '12px 14px',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
    }}>
      <span style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '3px 9px',
        borderRadius: 5,
        background: 'rgba(0,0,0,0.2)',
        border: `1px solid ${cfg.border}`,
        fontSize: 10,
        fontWeight: 700,
        color: cfg.color,
        letterSpacing: '0.6px',
        fontFamily: 'DM Mono, monospace',
        alignSelf: 'flex-start',
      }}>
        {cfg.label}
      </span>
      <span style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.55 }}>
        {clause.text}
      </span>
    </div>
  )
}

function ScorePill({ score, rating }) {
  const c = RATING_CONFIG[rating]
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '10px',
      background: c.bg,
      border: `1px solid ${c.border}`,
      borderRadius: 10,
      fontFamily: 'DM Mono, monospace',
      fontWeight: 800,
      fontSize: 22,
      color: c.color,
      gap: 4,
    }}>
      {score}
      <span style={{ fontSize: 13, fontWeight: 500, color: c.color + 'aa', marginTop: 2 }}>/100</span>
    </div>
  )
}

export default function Compare() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const idsParam = searchParams.get('ids')
  const initIds = idsParam ? idsParam.split(',') : ['', '']

  const [site1Id, setSite1Id] = useState(initIds[0] || '')
  const [site2Id, setSite2Id] = useState(initIds[1] || '')
  const [compared, setCompared] = useState(false)

  const site1 = SITES.find(s => s.id === parseInt(site1Id))
  const site2 = SITES.find(s => s.id === parseInt(site2Id))
  const data = COMPARE_DATA

  const canCompare = site1Id && site2Id && site1Id !== site2Id

  return (
    <Layout>
      <div className="container" style={{ padding: '24px 24px 0' }}>
        <Breadcrumb items={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Comparer' },
        ]} />
      </div>

      <main style={{ flex: 1, paddingBottom: 64 }}>
        <div className="container">

          {/* ── Header ── */}
          <div style={{ marginBottom: 28 }}>
            <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round">
                <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18" />
              </svg>
              Comparer des sites
            </h1>
            <p className="page-subtitle">Sélectionnez 2 sites pour comparer leurs CGV côte à côte</p>
          </div>

          {/* ── Site selectors ── */}
          <div className="card" style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
              <SiteSelector
                label="Site 1"
                value={site1Id}
                onChange={setSite1Id}
                exclude={site2Id}
              />

              {/* VS divider */}
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: 36, height: 36, borderRadius: 8,
                background: 'rgba(59,130,246,0.1)',
                border: '1px solid rgba(59,130,246,0.2)',
                color: '#3b82f6',
                fontWeight: 800, fontSize: 12,
                flexShrink: 0, marginBottom: 2,
                fontFamily: 'DM Mono, monospace',
              }}>
                VS
              </div>

              <SiteSelector
                label="Site 2"
                value={site2Id}
                onChange={setSite2Id}
                exclude={site1Id}
              />

              <div style={{ marginLeft: 'auto', display: 'flex', gap: 10, alignItems: 'flex-end' }}>
                {compared && (
                  <button
                    className="btn btn-ghost"
                    onClick={() => setCompared(false)}
                    style={{ color: '#64748b', marginBottom: 2 }}
                  >
                    Modifier
                  </button>
                )}
                <button
                  className="btn btn-primary"
                  onClick={() => { if (canCompare) setCompared(true) }}
                  disabled={!canCompare}
                  style={{ marginBottom: 2 }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                  </svg>
                  Comparer
                </button>
              </div>
            </div>
          </div>

          {/* ── Comparison — DESKTOP : table / MOBILE : cards ── */}
          {compared && (
            <div className="fade-in">

              {/* ── VERSION DESKTOP (≥ 768px) ── */}
              <div className="compare-desktop">
                <div style={{ borderRadius: 14, border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                    <thead>
                      <tr>
                        <th style={{
                          padding: '16px 20px', background: '#0d1117',
                          borderBottom: '1px solid rgba(255,255,255,0.07)',
                          textAlign: 'left', color: '#64748b',
                          fontSize: 11, fontWeight: 600,
                          textTransform: 'uppercase', letterSpacing: '0.5px',
                          width: 200, minWidth: 160,
                        }}>
                          Catégorie
                        </th>
                        {[
                          { siteData: data.sites[0], siteName: site1?.name || data.sites[0].name },
                          { siteData: data.sites[1], siteName: site2?.name || data.sites[1].name },
                        ].map(({ siteData, siteName }, i) => {
                          const rc = RATING_CONFIG[siteData.rating]
                          return (
                            <th key={i} style={{
                              padding: '16px 20px', background: '#0d1117',
                              borderBottom: '1px solid rgba(255,255,255,0.07)',
                              textAlign: 'left',
                            }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <div style={{
                                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  width: 40, height: 40, borderRadius: 10,
                                  background: rc.bg, border: `1px solid ${rc.border}`,
                                  fontFamily: 'DM Mono, monospace', fontWeight: 800,
                                  fontSize: 15, color: rc.color, flexShrink: 0,
                                }}>
                                  {siteData.score}
                                </div>
                                <span style={{ color: '#e8edf5', fontWeight: 700, fontSize: 14 }}>
                                  {siteName}
                                </span>
                              </div>
                            </th>
                          )
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {CATEGORIES.map((cat, i) => {
                        const c1 = data.sites[0].clauses[i]
                        const c2 = data.sites[1].clauses[i]
                        return (
                          <tr key={cat.key} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                          >
                            <td style={{ padding: '14px 20px', fontWeight: 600, color: '#94a3b8', fontSize: 13, verticalAlign: 'middle' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span>{cat.icon}</span><span>{cat.key}</span>
                              </div>
                            </td>
                            <td style={{ padding: '12px 14px', verticalAlign: 'top' }}><SeverityCell clause={c1} /></td>
                            <td style={{ padding: '12px 14px', verticalAlign: 'top' }}><SeverityCell clause={c2} /></td>
                          </tr>
                        )
                      })}
                      {/* Score global */}
                      <tr style={{ background: 'rgba(59,130,246,0.04)', borderTop: '2px solid rgba(59,130,246,0.15)' }}>
                        <td style={{ padding: '16px 20px', fontWeight: 800, color: '#e8edf5', fontSize: 13 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span>🏆</span><span>Score Global</span></div>
                        </td>
                        <td style={{ padding: '12px 14px' }}><ScorePill score={data.sites[0].score} rating={data.sites[0].rating} /></td>
                        <td style={{ padding: '12px 14px' }}><ScorePill score={data.sites[1].score} rating={data.sites[1].rating} /></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* ── VERSION MOBILE (< 768px) ── */}
              <div className="compare-mobile">

                {/* En-têtes des sites */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
                  {[
                    { siteData: data.sites[0], siteName: site1?.name || data.sites[0].name },
                    { siteData: data.sites[1], siteName: site2?.name || data.sites[1].name },
                  ].map(({ siteData, siteName }, i) => {
                    const rc = RATING_CONFIG[siteData.rating]
                    return (
                      <div key={i} style={{
                        background: rc.bg, border: `1px solid ${rc.border}`,
                        borderRadius: 12, padding: '12px',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                      }}>
                        <span style={{
                          fontFamily: 'DM Mono, monospace', fontWeight: 800,
                          fontSize: 22, color: rc.color,
                        }}>
                          {siteData.score}<span style={{ fontSize: 12, fontWeight: 500 }}>/100</span>
                        </span>
                        <span style={{ fontSize: 13, fontWeight: 700, color: '#e8edf5', textAlign: 'center' }}>
                          {siteName}
                        </span>
                      </div>
                    )
                  })}
                </div>

                {/* Cards par catégorie */}
                {CATEGORIES.map((cat, i) => {
                  const c1 = data.sites[0].clauses[i]
                  const c2 = data.sites[1].clauses[i]
                  return (
                    <div key={cat.key} style={{
                      background: '#131823',
                      border: '1px solid rgba(255,255,255,0.07)',
                      borderRadius: 12,
                      marginBottom: 12,
                      overflow: 'hidden',
                    }}>
                      {/* Titre catégorie */}
                      <div style={{
                        padding: '10px 14px',
                        borderBottom: '1px solid rgba(255,255,255,0.07)',
                        display: 'flex', alignItems: 'center', gap: 8,
                        fontWeight: 700, fontSize: 13, color: '#94a3b8',
                        background: '#0d1117',
                      }}>
                        <span>{cat.icon}</span>
                        <span>{cat.key}</span>
                      </div>
                      {/* Deux colonnes */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
                        <div style={{ padding: '10px', borderRight: '1px solid rgba(255,255,255,0.07)' }}>
                          <SeverityCell clause={c1} />
                        </div>
                        <div style={{ padding: '10px' }}>
                          <SeverityCell clause={c2} />
                        </div>
                      </div>
                    </div>
                  )
                })}

                {/* Score global mobile */}
                <div style={{
                  background: 'rgba(59,130,246,0.04)',
                  border: '1px solid rgba(59,130,246,0.15)',
                  borderRadius: 12, overflow: 'hidden',
                }}>
                  <div style={{
                    padding: '10px 14px',
                    borderBottom: '1px solid rgba(59,130,246,0.15)',
                    display: 'flex', alignItems: 'center', gap: 8,
                    fontWeight: 800, fontSize: 13, color: '#e8edf5',
                    background: '#0d1117',
                  }}>
                    <span>🏆</span><span>Score Global</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
                    <div style={{ padding: '10px', borderRight: '1px solid rgba(59,130,246,0.1)' }}>
                      <ScorePill score={data.sites[0].score} rating={data.sites[0].rating} />
                    </div>
                    <div style={{ padding: '10px' }}>
                      <ScorePill score={data.sites[1].score} rating={data.sites[1].rating} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Légende + actions */}
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                marginTop: 20, flexWrap: 'wrap', gap: 16,
              }}>
                <div className="compare-legend" style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
                  {Object.entries(SEV_CONFIG).map(([key, cfg]) => (
                    <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <div style={{ width: 10, height: 10, borderRadius: 3, background: cfg.color + '30', border: `1px solid ${cfg.color}60` }} />
                      <span style={{ fontSize: 12, color: '#64748b' }}>
                        {cfg.label.charAt(0) + cfg.label.slice(1).toLowerCase()} —{' '}
                        {key === 'high' ? 'Préoccupant' : key === 'medium' ? 'À surveiller' : key === 'low' ? 'Standard' : 'Non trouvé'}
                      </span>
                    </div>
                  ))}
                </div>
                <button
                  className="btn btn-ghost compare-modify-btn"
                  style={{ color: '#3b82f6' }}
                  onClick={() => setCompared(false)}
                >
                  Modifier la sélection
                </button>
              </div>

            </div>
          )}

          {/* ── Empty state ── */}
          {!compared && (
            <div style={{
              textAlign: 'center',
              padding: '80px 20px',
              color: '#64748b',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 16,
            }}>
              <div style={{
                width: 72, height: 72, borderRadius: 20,
                background: 'rgba(59,130,246,0.06)',
                border: '1px solid rgba(59,130,246,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 30,
              }}>
                ⚖️
              </div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#94a3b8' }}>
                Sélectionnez 2 sites à comparer
              </div>
              <div style={{ fontSize: 14, maxWidth: 380, lineHeight: 1.6 }}>
                Choisissez les sites dans les listes ci-dessus puis cliquez sur{' '}
                <strong style={{ color: '#3b82f6' }}>Comparer</strong>
              </div>
            </div>
          )}

        </div>
      </main>
    </Layout>
  )
}