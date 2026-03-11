// ========== COMMISSIONS PAGE — Design system Dashboard ==========
// Header géré par le Layout principal

import Skeleton, { SkeletonTheme } from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'
import { useProducts } from '../hooks/useProducts'
import CommissionsSummary from '../components/CommissionsSummary'

const SK = ({ children }) => (
  <SkeletonTheme baseColor="#100D20" highlightColor="#1C1735" borderRadius={6} duration={1.5}>
    {children}
  </SkeletonTheme>
)

function CommissionsSkeleton() {
  return (
    <SK>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10, marginBottom:14 }}>
        {[...Array(3)].map((_, i) => (
          <div key={i} style={{ border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, background:'#0C0918', padding:'20px 18px' }}>
            <Skeleton width={110} height={9}  style={{ marginBottom:10 }} />
            <Skeleton width="65%" height={26} style={{ marginBottom:14 }} />
            <Skeleton height={1.5} />
          </div>
        ))}
      </div>
      <div style={{ border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, background:'#0C0918', overflow:'hidden' }}>
        <div style={{ padding:'16px 20px', borderBottom:'1px solid rgba(255,255,255,0.04)', display:'flex', justifyContent:'space-between' }}>
          <Skeleton width={150} height={12} />
          <Skeleton width={36} height={18} borderRadius={4} />
        </div>
        <div style={{ padding:'8px 0' }}>
          {[...Array(5)].map((_, i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 20px', gap:12 }}>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                <Skeleton width={52} height={20} borderRadius={4} />
                <div>
                  <Skeleton width={160} height={10} style={{ marginBottom:5 }} />
                  <Skeleton width={72}  height={8} />
                </div>
              </div>
              <Skeleton width={80} height={12} />
            </div>
          ))}
        </div>
      </div>
    </SK>
  )
}

export default function CommissionsPage() {
  const { commissions, loading, error, loadUserCommissions } = useProducts()

  return (
    <>
      <style>{PAGE_CSS}</style>
      <div className="cp-root">
        <main className="cp-main">

          <div className="cp-top">
            <div>
              <p className="cp-eyebrow"><span className="cp-dot" />Revenus</p>
              <h1 className="cp-title">Commissions</h1>
            </div>
            <div className="cp-actions">
              <button className="cp-refresh" onClick={loadUserCommissions} title="Rafraîchir">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M23 4v6h-6M1 20v-6h6"/>
                  <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
                </svg>
              </button>
            </div>
          </div>

          {loading && <CommissionsSkeleton />}

          {!loading && error && (
            <div className="cp-error">
              <p className="cp-error-text">{error}</p>
              <button className="cp-retry" onClick={loadUserCommissions}>Réessayer</button>
            </div>
          )}

          {!loading && !error && <CommissionsSummary commissions={commissions} />}

        </main>
      </div>
    </>
  )
}

const PAGE_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,400;700;800&display=swap');
  @keyframes cp-pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.3;transform:scale(.55)} }

  .cp-root {
    font-family: 'Bricolage Grotesque', sans-serif;
    min-height: 100vh; background: #080610; color: #fff;
    background-image:
      linear-gradient(rgba(108,63,200,0.022) 1px, transparent 1px),
      linear-gradient(90deg, rgba(108,63,200,0.022) 1px, transparent 1px);
    background-size: 40px 40px;
  }
  .cp-main { max-width:1280px; margin:0 auto; padding:34px 28px; }
  .cp-top { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:28px; }
  .cp-eyebrow { font-size:11.5px; font-weight:400; color:rgba(255,255,255,0.26); margin-bottom:5px; display:flex; align-items:center; gap:7px; font-family:'Space Mono',monospace; letter-spacing:0.02em; }
  .cp-dot { display:inline-block; width:6px; height:6px; background:#4ADE80; border-radius:50%; box-shadow:0 0 6px rgba(74,222,128,0.8); animation:cp-pulse 2.5s ease infinite; }
  .cp-title { font-size:25px; font-weight:800; color:#fff; letter-spacing:-0.035em; line-height:1; }
  .cp-actions { display:flex; align-items:center; padding-top:18px; }
  .cp-refresh { width:30px; height:30px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.07); border-radius:7px; display:flex; align-items:center; justify-content:center; cursor:pointer; color:rgba(255,255,255,0.28); transition:all 0.15s; }
  .cp-refresh:hover { background:rgba(255,255,255,0.07); color:#fff; border-color:rgba(255,255,255,0.12); }
  .cp-error { padding:56px 24px; text-align:center; border:1px solid rgba(239,68,68,0.1); border-radius:14px; background:rgba(239,68,68,0.03); display:flex; flex-direction:column; align-items:center; gap:14px; }
  .cp-error-text { font-size:11px; font-family:'Space Mono',monospace; color:rgba(239,68,68,0.5); letter-spacing:0.05em; }
  .cp-retry { padding:6px 16px; background:rgba(108,63,200,0.1); border:1px solid rgba(108,63,200,0.22); border-radius:6px; color:#A78BFA; font-size:11px; font-weight:600; font-family:'Bricolage Grotesque',sans-serif; cursor:pointer; transition:all 0.15s; }
  .cp-retry:hover { background:rgba(108,63,200,0.18); border-color:rgba(108,63,200,0.4); color:#C4B5FD; }
  @media (max-width:640px) { .cp-main { padding:18px 14px; } }
`