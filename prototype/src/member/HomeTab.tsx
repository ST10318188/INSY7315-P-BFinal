import type { AppState } from './MemberApp'
import type { Member } from '../mockData'
import { classes, facility, areaOccupancy, hourlyOccupancy } from '../mockData'
import {
  EmerisBar, AppBar, Card, SectionTitle, Label, StatusPill,
  Scrollable, occupancyLabel, BarChart,
} from './shared'

interface Props {
  state: AppState
  member: Member
  onOccupancy: () => void
  onBack: () => void
  onScanEnter: () => void
  onLogWorkout: () => void
}

export default function HomeTab(props: Props) {
  if (props.state.homeScreen === 'occupancy') return <OccupancyDetail {...props} />
  return <HomeScreen {...props} />
}

function HomeScreen({ state, member, onOccupancy, onScanEnter, onLogWorkout }: Props) {
  const pct = Math.round((facility.current / facility.capacity) * 100)
  const occ = occupancyLabel(pct)

  const nextClass = classes.find(c => state.memberBookings.includes(c.id))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <EmerisBar name={member.name} />
      <Scrollable style={{ padding: '16px 16px 24px' }}>

        {/* Announcement strip */}
        <div
          style={{
            background: 'rgba(255,197,61,0.1)',
            border: '1px solid rgba(255,197,61,0.4)',
            borderRadius: 10,
            padding: '9px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 14,
          }}
        >
          <span style={{ fontSize: 14, flexShrink: 0 }}>📢</span>
          <span style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--ink)', fontWeight: 500 }}>
            Gym closed 9 Aug — public holiday
          </span>
        </div>

        {/* Membership card */}
        <Card style={{ marginBottom: 12, background: 'var(--pine)', boxShadow: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 17, color: '#fff' }}>
                {member.name}
              </div>
              <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>
                {member.id} · {member.type}
              </div>
            </div>
            <MemberStatusPill status={state.membershipStatus} />
          </div>
          {member.expires && (
            <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 10, paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
              Expires {member.expires}
            </div>
          )}
        </Card>

        {/* Occupancy */}
        <Card style={{ marginBottom: 12, cursor: 'pointer' }} onClick={onOccupancy}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <Label>Gym now</Label>
            <span style={{ fontFamily: 'Inter', fontSize: 11, color: 'var(--court)' }}>Details →</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div
              style={{
                fontFamily: 'Archivo',
                fontWeight: 700,
                fontSize: 22,
                color: occ.color,
              }}
            >
              {occ.label}
            </div>
          </div>
          <OccupancyBar pct={pct} color={occ.color} />
        </Card>

        {/* Next booked class */}
        {nextClass && (
          <>
            <SectionTitle>Next class</SectionTitle>
            <Card style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ textAlign: 'center', width: 44, flexShrink: 0 }}>
                  <div style={{ fontFamily: 'Inter', fontSize: 11, fontWeight: 600, color: 'var(--slate)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    {nextClass.day}
                  </div>
                  <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 17, color: 'var(--ink)' }}>
                    {nextClass.time}
                  </div>
                </div>
                <div style={{ width: 1, height: 36, background: 'rgba(107,122,118,0.2)', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 15, color: 'var(--ink)' }}>
                    {nextClass.name}
                  </div>
                  <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginTop: 1 }}>
                    {nextClass.location} · {nextClass.trainer.split(' ')[0]}
                  </div>
                </div>
                <span
                  style={{
                    background: 'rgba(47,107,255,0.08)',
                    border: '1px solid rgba(47,107,255,0.2)',
                    borderRadius: 6,
                    padding: '2px 8px',
                    fontFamily: 'Inter',
                    fontSize: 11,
                    fontWeight: 600,
                    color: 'var(--court)',
                    flexShrink: 0,
                  }}
                >
                  Booked
                </span>
              </div>
            </Card>
          </>
        )}

        {/* Quick actions */}
        <SectionTitle>Quick actions</SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
          <QuickAction
            icon="⬡"
            label="Scan to enter"
            sub="Open your QR code"
            onClick={onScanEnter}
            accent
          />
          <QuickAction
            icon="▲"
            label="Log a workout"
            sub="Record today's session"
            onClick={onLogWorkout}
          />
        </div>
      </Scrollable>
    </div>
  )
}

// ── Occupancy detail ──────────────────────────────────────────────────────────

function OccupancyDetail({ onBack }: Props) {
  const pct = Math.round((facility.current / facility.capacity) * 100)
  const occ = occupancyLabel(pct)
  const currentHour = 10 // demo: 10am
  const hiBar = currentHour - 6

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar title="Live occupancy" onBack={onBack} />
      <Scrollable style={{ padding: '16px 16px 32px' }}>

        {/* Big occupancy indicator */}
        <Card style={{ marginBottom: 14, textAlign: 'center', padding: '24px 20px' }}>
          <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 44, color: occ.color, lineHeight: 1 }}>
            {occ.label}
          </div>
          <div style={{ fontFamily: 'Inter', fontSize: 14, color: 'var(--slate)', marginTop: 6, marginBottom: 16 }}>
            {pct}% of capacity in use right now
          </div>
          <OccupancyBar pct={pct} color={occ.color} />
        </Card>

        {/* Area breakdown */}
        <SectionTitle>By area</SectionTitle>
        {areaOccupancy.map(area => {
          const al = occupancyLabel(area.pct)
          return (
            <Card key={area.area} style={{ marginBottom: 8, padding: '11px 14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <div>
                  <div style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: 14, color: 'var(--ink)' }}>
                    {area.area}
                  </div>
                  <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginTop: 1 }}>
                    {area.status}
                  </div>
                </div>
                <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 17, color: al.color }}>
                  {al.label}
                </div>
              </div>
              <OccupancyBar pct={area.pct} color={al.color} thin />
            </Card>
          )
        })}

        {/* Typical day chart */}
        <SectionTitle style={{ marginTop: 20 }}>Typical day</SectionTitle>
        <Card>
          <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginBottom: 12 }}>
            Busiest times based on historical data
          </div>
          <BarChart
            data={hourlyOccupancy}
            valueKey="pct"
            labelKey="label"
            height={100}
            accent="var(--court)"
            highlight={hiBar}
          />
          <div style={{ fontFamily: 'Inter', fontSize: 11, color: 'var(--slate)', marginTop: 8, textAlign: 'center' }}>
            Yellow bar = current hour
          </div>
        </Card>
      </Scrollable>
    </div>
  )
}

// ── Local components ──────────────────────────────────────────────────────────

function OccupancyBar({ pct, color, thin }: { pct: number; color: string; thin?: boolean }) {
  return (
    <div style={{ height: thin ? 4 : 7, background: 'rgba(107,122,118,0.13)', borderRadius: 4, overflow: 'hidden' }}>
      <div
        style={{
          height: '100%',
          width: `${pct}%`,
          background: color,
          borderRadius: 4,
          transition: 'width 0.4s ease',
        }}
      />
    </div>
  )
}

function MemberStatusPill({ status }: { status: string }) {
  const map: Record<string, { bg: string; text: string }> = {
    Active:  { bg: 'rgba(255,255,255,0.15)', text: '#fff' },
    Pending: { bg: 'rgba(255,197,61,0.25)',  text: 'var(--lane)' },
  }
  const c = map[status] ?? map.Active
  return (
    <span
      style={{
        background: c.bg,
        borderRadius: 20,
        padding: '3px 10px',
        fontFamily: 'Inter',
        fontSize: 12,
        fontWeight: 600,
        color: c.text,
      }}
    >
      {status}
    </span>
  )
}

function QuickAction({ icon, label, sub, onClick, accent }: {
  icon: string; label: string; sub: string; onClick: () => void; accent?: boolean
}) {
  return (
    <button
      onClick={onClick}
      style={{
        background: accent ? 'var(--court)' : 'var(--paper)',
        border: accent ? 'none' : '1px solid rgba(107,122,118,0.2)',
        borderRadius: 12,
        padding: '14px 14px',
        cursor: 'pointer',
        textAlign: 'left',
        boxShadow: accent ? '0 2px 8px rgba(47,107,255,0.25)' : '0 1px 4px rgba(15,34,29,0.06)',
      }}
    >
      <div style={{ fontSize: 22, color: accent ? '#fff' : 'var(--ink)', marginBottom: 6 }}>{icon}</div>
      <div style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: 14, color: accent ? '#fff' : 'var(--ink)' }}>
        {label}
      </div>
      <div style={{ fontFamily: 'Inter', fontSize: 12, color: accent ? 'rgba(255,255,255,0.7)' : 'var(--slate)', marginTop: 2 }}>
        {sub}
      </div>
    </button>
  )
}
