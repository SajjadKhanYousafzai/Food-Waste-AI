// ── Real-Time Date, Time & Shift Management for Restaurant ERP ───────────────

export function getTodayDateString(): string {
  const d = new Date()
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getRelativeDateString(daysAgo: number): string {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function formatNiceDate(dateStr?: string): string {
  if (!dateStr) return ''
  try {
    // If it's YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      const [y, m, d] = dateStr.split('-').map(Number)
      const date = new Date(y, m - 1, d)
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    }
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  } catch {
    return dateStr
  }
}

export function formatDateTimeNice(isoOrDateStr?: string): string {
  if (!isoOrDateStr) return ''
  try {
    const d = new Date(isoOrDateStr)
    if (isNaN(d.getTime())) return isoOrDateStr
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  } catch {
    return isoOrDateStr
  }
}

export function formatTimeOnly(date: Date = new Date()): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
}

export function getShiftInfo(date: Date = new Date()): {
  shiftName: string
  badgeColor: string
  badgeBg: string
  description: string
} {
  const hour = date.getHours()
  if (hour >= 6 && hour < 11) {
    return {
      shiftName: 'Morning Prep Shift',
      badgeColor: '#38bdf8',
      badgeBg: 'rgba(56, 189, 248, 0.15)',
      description: '06:00 – 11:00',
    }
  } else if (hour >= 11 && hour < 16) {
    return {
      shiftName: 'Lunch Rush Shift',
      badgeColor: '#34d399',
      badgeBg: 'rgba(52, 211, 153, 0.15)',
      description: '11:00 – 16:00',
    }
  } else if (hour >= 16 && hour < 22) {
    return {
      shiftName: 'Dinner Service Shift',
      badgeColor: '#fbbf24',
      badgeBg: 'rgba(251, 191, 36, 0.15)',
      description: '16:00 – 22:00',
    }
  } else {
    return {
      shiftName: 'Night Audit & Closing',
      badgeColor: '#c084fc',
      badgeBg: 'rgba(192, 132, 252, 0.15)',
      description: '22:00 – 06:00',
    }
  }
}

