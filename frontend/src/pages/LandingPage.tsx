import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { ShieldCheck, Store, ArrowRight, TrendingDown, Sparkles, CheckCircle2 } from 'lucide-react'

export default function LandingPage() {
  const { loginAsRole } = useAuth()
  const navigate = useNavigate()

  const handleAdminEnter = () => {
    loginAsRole('admin')
    navigate('/admin/dashboard')
  }

  const handleRestaurantEnter = () => {
    loginAsRole('restaurant', 'restaurant43@wastewatch.io')
    navigate('/restaurant/dashboard')
  }

  return (
    <div className="landing-page" style={{ minHeight: '100vh', background: 'radial-gradient(ellipse at 50% 10%, rgba(16,185,129,0.15) 0%, #030712 70%)', color: '#f8fafc', overflowX: 'hidden' }}>
      {/* Top Navbar */}
      <nav className="landing-nav" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 48px', borderBottom: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 22, fontWeight: 700, letterSpacing: '-0.5px' }}>
          <span style={{ fontSize: 26 }}>🌿</span>
          <span style={{ background: 'linear-gradient(135deg, #34d399, #10b981)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            WasteWatch
          </span>
          <span style={{ fontSize: 11, background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.3)', padding: '2px 8px', borderRadius: 999, fontWeight: 600 }}>
            v2.4 AI Platform
          </span>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 10, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: '#f8fafc', textDecoration: 'none', fontWeight: 600, fontSize: 14 }}>
            Sign In
          </Link>
          <button onClick={handleAdminEnter} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 22px', borderRadius: 10, background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none', color: '#ffffff', fontWeight: 600, fontSize: 14, cursor: 'pointer', boxShadow: '0 4px 14px rgba(16,185,129,0.4)' }}>
            Launch Demo <ArrowRight size={16} />
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 24px 60px', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', padding: '6px 16px', borderRadius: 999, color: '#34d399', fontSize: 13, fontWeight: 600, marginBottom: 24 }}>
          <Sparkles size={14} /> Newsvendor CR=0.75 Quantile Optimization
        </div>
        <h1 style={{ fontSize: 'clamp(36px, 6vw, 64px)', fontWeight: 800, lineHeight: 1.15, letterSpacing: '-1.5px', marginBottom: 24, maxWidth: 900, margin: '0 auto 24px' }}>
          Predict Restaurant Demand. <br />
          <span style={{ background: 'linear-gradient(135deg, #34d399 0%, #06b6d4 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Slash Food Waste by 71%.
          </span>
        </h1>
        <p style={{ fontSize: 18, color: '#94a3b8', maxWidth: 680, margin: '0 auto 48px', lineHeight: 1.6 }}>
          Dual-portal food waste intelligence network: Executive oversight across 77 locations with AI daily prep recommendations for kitchen managers.
        </p>

        {/* Dual Portal Gateway Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24, maxWidth: 880, margin: '0 auto 64px', textAlign: 'left' }}>
          {/* Admin Portal Card */}
          <div
            onClick={handleAdminEnter}
            style={{
              background: 'rgba(15, 23, 42, 0.75)',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              borderRadius: 20,
              padding: 32,
              cursor: 'pointer',
              transition: 'transform 0.2s, border-color 0.2s',
              boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.8)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.3)')}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: 'rgba(59, 130, 246, 0.15)', border: '1px solid rgba(59, 130, 246, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa' }}>
                <ShieldCheck size={28} />
              </div>
              <span style={{ fontSize: 12, background: 'rgba(59, 130, 246, 0.15)', color: '#93c5fd', padding: '4px 10px', borderRadius: 999, fontWeight: 600 }}>
                Executive Suite
              </span>
            </div>
            <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8, color: '#ffffff' }}>Admin Portal</h3>
            <p style={{ color: '#94a3b8', fontSize: 14, lineHeight: 1.5, marginBottom: 20 }}>
              Macro network telemetry across all 77 restaurants. Monitor waste rates, weekday anomalies, worst-performer alerts, and system-wide savings.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#60a5fa', fontWeight: 600, fontSize: 14 }}>
              Enter as Admin <ArrowRight size={16} />
            </div>
          </div>

          {/* Restaurant Portal Card */}
          <div
            onClick={handleRestaurantEnter}
            style={{
              background: 'rgba(15, 23, 42, 0.75)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              borderRadius: 20,
              padding: 32,
              cursor: 'pointer',
              transition: 'transform 0.2s, border-color 0.2s',
              boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.8)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.3)')}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399' }}>
                <Store size={28} />
              </div>
              <span style={{ fontSize: 12, background: 'rgba(16, 185, 129, 0.15)', color: '#6ee7b7', padding: '4px 10px', borderRadius: 999, fontWeight: 600 }}>
                Store Operations
              </span>
            </div>
            <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8, color: '#ffffff' }}>Restaurant #43 Manager</h3>
            <p style={{ color: '#94a3b8', fontSize: 14, lineHeight: 1.5, marginBottom: 20 }}>
              Tactical kitchen forecasting. Today’s recommendation: <strong>Prepare 412 kg</strong> (p75 band), outcome recording feedback, and calibration.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#34d399', fontWeight: 600, fontSize: 14 }}>
              Enter as Restaurant 43 <ArrowRight size={16} />
            </div>
          </div>
        </div>

        {/* Live Key Metrics Banner */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: '24px 32px' }}>
          <div>
            <div style={{ fontSize: 32, fontWeight: 800, color: '#34d399' }}>77</div>
            <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Active Restaurants</div>
          </div>
          <div>
            <div style={{ fontSize: 32, fontWeight: 800, color: '#60a5fa' }}>33.56 kg</div>
            <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Avg Daily Waste</div>
          </div>
          <div>
            <div style={{ fontSize: 32, fontWeight: 800, color: '#f59e0b' }}>7.03%</div>
            <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Waste Rate</div>
          </div>
          <div>
            <div style={{ fontSize: 32, fontWeight: 800, color: '#a78bfa' }}>545.8 t</div>
            <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Total Waste Prevented</div>
          </div>
        </div>
      </div>
    </div>
  )
}
