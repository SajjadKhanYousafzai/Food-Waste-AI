import { useState, useEffect } from 'react'
import { Clock, Calendar, Activity } from 'lucide-react'
import { formatTimeOnly, formatNiceDate, getShiftInfo, getTodayDateString } from '../lib/dateUtils'

interface LiveClockBadgeProps {
  compact?: boolean
  showShift?: boolean
}

export default function LiveClockBadge({ compact = false, showShift = true }: LiveClockBadgeProps) {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const shift = getShiftInfo(now)
  const todayStr = getTodayDateString()

  if (compact) {
    return (
      <div
        title={`Live Operation: ${shift.shiftName} (${shift.description})`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: 8,
          padding: '5px 12px',
          fontSize: 12,
          color: '#e2e8f0',
        }}
      >
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: '#10b981',
            boxShadow: '0 0 8px #10b981',
            display: 'inline-block',
          }}
        />
        <Calendar size={13} style={{ color: '#94a3b8' }} />
        <span style={{ fontWeight: 600 }}>{formatNiceDate(todayStr)}</span>
        <span style={{ color: '#64748b' }}>•</span>
        <Clock size={13} style={{ color: '#94a3b8' }} />
        <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#38bdf8' }}>
          {formatTimeOnly(now)}
        </span>
      </div>
    )
  }

  return (
    <div
      className="live-clock-badge"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 12,
        background: 'rgba(15, 23, 42, 0.75)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        backdropFilter: 'blur(12px)',
        borderRadius: 10,
        padding: '6px 14px',
        fontSize: 12,
        color: '#f8fafc',
        flexShrink: 0,
      }}
    >
      <div className="live-clock-badge-date" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: '#10b981',
            boxShadow: '0 0 8px #10b981',
            animation: 'pulse 2s infinite',
          }}
        />
        <Calendar size={13} style={{ color: '#34d399' }} />
        <span style={{ fontWeight: 600, letterSpacing: '0.2px' }}>{formatNiceDate(todayStr)}</span>
      </div>

      <div className="live-clock-badge-sep" style={{ color: '#475569', fontSize: 10 }}>|</div>

      <div className="live-clock-badge-time" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <Clock size={13} style={{ color: '#38bdf8' }} />
        <span
          style={{
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            fontWeight: 700,
            color: '#38bdf8',
            letterSpacing: '0.5px',
          }}
        >
          {formatTimeOnly(now)}
        </span>
      </div>

      {showShift && (
        <>
          <div className="live-clock-badge-sep live-clock-badge-shift" style={{ color: '#475569', fontSize: 10 }}>|</div>
          <div
            className="live-clock-badge-shift"
            title={`Active Operational Shift: ${shift.description}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              background: shift.badgeBg,
              color: shift.badgeColor,
              padding: '2px 8px',
              borderRadius: 6,
              fontWeight: 600,
              fontSize: 11,
            }}
          >
            <Activity size={12} />
            <span>{shift.shiftName}</span>
          </div>
        </>
      )}
    </div>
  )
}

