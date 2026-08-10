// Shared UI primitives for the Member mobile app

export function AppBar({
  title,
  subtitle,
  onBack,
  right,
  pine,
}: {
  title: string
  subtitle?: string
  onBack?: () => void
  right?: React.ReactNode
  pine?: boolean
}) {
  return (
    <div
      style={{
        background: pine !== false ? 'var(--pine)' : 'var(--paper)',
        paddingTop: 44,
        paddingBottom: 12,
        paddingLeft: onBack ? 8 : 20,
        paddingRight: 16,
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        flexShrink: 0,
        borderBottom: pine === false ? '1px solid rgba(107,122,118,0.15)' : 'none',
        position: 'relative',
      }}
    >
      {/* Tiny wordmark in notch zone */}
      <div
        style={{
          position: 'absolute',
          top: 10,
          right: 14,
          fontFamily: 'Archivo, sans-serif',
          fontWeight: 700,
          fontSize: 9,
          letterSpacing: '0.14em',
          color: pine !== false ? 'rgba(255,255,255,0.3)' : 'rgba(15,34,29,0.22)',
          pointerEvents: 'none',
        }}
      >
        EMERIS
      </div>
      {onBack && (
        <button
          onClick={onBack}
          style={{
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            padding: '8px 10px',
            color: pine !== false ? '#fff' : 'var(--court)',
            fontSize: 20,
            lineHeight: 1,
            flexShrink: 0,
          }}
          aria-label="Go back"
        >
          ‹
        </button>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontFamily: 'Archivo',
            fontWeight: 700,
            fontSize: 17,
            color: pine !== false ? '#fff' : 'var(--ink)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div style={{ fontFamily: 'Inter', fontSize: 12, color: pine !== false ? 'rgba(255,255,255,0.6)' : 'var(--slate)', marginTop: 1 }}>
            {subtitle}
          </div>
        )}
      </div>
      {right && <div style={{ flexShrink: 0 }}>{right}</div>}
    </div>
  )
}

export function EmerisBar({ name, right }: { name: string; right?: React.ReactNode }) {
  return (
    <div
      style={{
        background: 'var(--pine)',
        paddingTop: 44,
        paddingBottom: 14,
        paddingLeft: 20,
        paddingRight: 20,
        flexShrink: 0,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
      }}
    >
      <div>
        <div
          style={{
            fontFamily: 'Archivo',
            fontWeight: 700,
            fontSize: 22,
            color: '#fff',
            letterSpacing: '0.12em',
            borderBottom: '1px solid rgba(255,255,255,0.35)',
            paddingBottom: 2,
            display: 'inline-block',
          }}
        >
          EMERIS
        </div>
        <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 4 }}>
          Good morning, {name.split(' ')[0]}
        </div>
      </div>
      {right ?? <Avatar name={name} />}
    </div>
  )
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const initials = name.split(' ').map((w: string) => w[0]).join('').slice(0, 2)
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.15)',
        border: '1.5px solid rgba(255,255,255,0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Archivo',
        fontWeight: 700,
        fontSize: Math.round(size * 0.36),
        color: '#fff',
        letterSpacing: '0.04em',
        flexShrink: 0,
      }}
    >
      {initials}
    </div>
  )
}

export function Card({ children, style, onClick }: { children: React.ReactNode; style?: React.CSSProperties; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: 'var(--paper)',
        borderRadius: 12,
        padding: '14px 16px',
        boxShadow: '0 1px 4px rgba(15,34,29,0.08), 0 0 0 1px rgba(107,122,118,0.12)',
        cursor: onClick ? 'pointer' : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  )
}

export function PrimaryBtn({ children, onClick, style, disabled }: { children: React.ReactNode; onClick?: () => void; style?: React.CSSProperties; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: '100%',
        padding: '13px 16px',
        background: disabled ? 'rgba(107,122,118,0.2)' : 'var(--court)',
        border: 'none',
        borderRadius: 10,
        fontFamily: 'Inter',
        fontSize: 15,
        fontWeight: 600,
        color: disabled ? 'var(--slate)' : '#fff',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'opacity 0.15s',
        ...style,
      }}
    >
      {children}
    </button>
  )
}

export function SecondaryBtn({ children, onClick, style }: { children: React.ReactNode; onClick?: () => void; style?: React.CSSProperties }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: '100%',
        padding: '12px 16px',
        background: 'transparent',
        border: '1px solid rgba(107,122,118,0.3)',
        borderRadius: 10,
        fontFamily: 'Inter',
        fontSize: 15,
        fontWeight: 600,
        color: 'var(--ink)',
        cursor: 'pointer',
        ...style,
      }}
    >
      {children}
    </button>
  )
}

export function GhostBtn({ children, onClick, style }: { children: React.ReactNode; onClick?: () => void; style?: React.CSSProperties }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: 'transparent',
        border: 'none',
        fontFamily: 'Inter',
        fontSize: 14,
        fontWeight: 600,
        color: 'var(--court)',
        cursor: 'pointer',
        padding: '4px 0',
        ...style,
      }}
    >
      {children}
    </button>
  )
}

export function SectionTitle({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div
      style={{
        fontFamily: 'Archivo',
        fontWeight: 700,
        fontSize: 13,
        color: 'var(--slate)',
        textTransform: 'uppercase' as const,
        letterSpacing: '0.08em',
        marginBottom: 8,
        ...style,
      }}
    >
      {children}
    </div>
  )
}

export function Label({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div
      style={{
        fontFamily: 'Inter',
        fontSize: 11,
        fontWeight: 600,
        color: 'var(--slate)',
        textTransform: 'uppercase' as const,
        letterSpacing: '0.08em',
        ...style,
      }}
    >
      {children}
    </div>
  )
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, { bg: string; text: string; border: string }> = {
    Active:    { bg: 'rgba(27,77,66,0.09)',  text: 'var(--pine)',  border: 'rgba(27,77,66,0.22)' },
    Suspended: { bg: 'rgba(200,66,47,0.09)', text: 'var(--flag)',  border: 'rgba(200,66,47,0.28)' },
    Pending:   { bg: 'rgba(255,197,61,0.14)', text: '#7A5900',    border: 'rgba(255,197,61,0.45)' },
  }
  const c = map[status] ?? map.Active
  return (
    <span
      style={{
        display: 'inline-flex',
        background: c.bg,
        border: `1px solid ${c.border}`,
        borderRadius: 20,
        padding: '3px 10px',
        fontFamily: 'Inter',
        fontSize: 12,
        fontWeight: 600,
        color: c.text,
        whiteSpace: 'nowrap' as const,
      }}
    >
      {status}
    </span>
  )
}

export function Divider({ style }: { style?: React.CSSProperties }) {
  return <div style={{ height: 1, background: 'rgba(107,122,118,0.13)', ...style }} />
}

export function Scrollable({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{ flex: 1, overflowY: 'auto', ...style }}>
      {children}
    </div>
  )
}

export function BarChart({
  data,
  valueKey,
  labelKey,
  height = 80,
  accent = 'var(--court)',
  highlight,
}: {
  data: Record<string, unknown>[]
  valueKey: string
  labelKey: string
  height?: number
  accent?: string
  highlight?: number
}) {
  const max = Math.max(...data.map(d => d[valueKey] as number))
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height }}>
      {data.map((d, i) => {
        const pct = ((d[valueKey] as number) / max) * 100
        const isHi = highlight === i
        return (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
            <div
              style={{
                width: '100%',
                height: `${(height - 20) * pct / 100}px`,
                background: isHi ? 'var(--lane)' : accent,
                borderRadius: '2px 2px 0 0',
                opacity: isHi ? 1 : 0.7,
                transition: 'height 0.3s ease',
              }}
            />
            <div style={{ fontFamily: 'Inter', fontSize: 9, color: 'var(--slate)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'clip', maxWidth: '100%', textAlign: 'center' }}>
              {d[labelKey] as string}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function occupancyLabel(pct: number): { label: string; color: string } {
  if (pct < 35) return { label: 'Quiet', color: 'var(--pine)' }
  if (pct < 60) return { label: 'Moderately busy', color: 'var(--court)' }
  if (pct < 80) return { label: 'Busy', color: '#C47800' }
  return { label: 'Very busy', color: 'var(--flag)' }
}
