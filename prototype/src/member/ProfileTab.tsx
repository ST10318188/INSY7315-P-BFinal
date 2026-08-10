import type { AppState } from './MemberApp'
import type { Member } from '../mockData'
import { AppBar, Card, PrimaryBtn, GhostBtn, Label, Divider, Scrollable, StatusPill } from './shared'

interface Props {
  state: AppState
  member: Member
  onMembership: () => void
  onBack: () => void
  requestRenewal: () => void
}

export default function ProfileTab(props: Props) {
  if (props.state.profileScreen === 'membership') {
    return <MembershipDetails {...props} />
  }
  return <ProfileMain {...props} />
}

// ── Profile main ──────────────────────────────────────────────────────────────

function ProfileMain({ member, state, onMembership }: Props) {
  const initials = member.name.split(' ').map(w => w[0]).join('').slice(0, 2)

  const menuItems = [
    { label: 'Membership details', sub: `${state.membershipStatus} · ${member.type}`, onClick: onMembership, badge: state.membershipStatus !== 'Active' ? state.membershipStatus : undefined },
    { label: 'My bookings', sub: `${state.memberBookings.length} upcoming`, onClick: () => {}, badge: undefined },
    { label: 'Notifications', sub: 'Manage alerts and reminders', onClick: () => {}, badge: undefined },
    { label: 'Help & support', sub: 'FAQs and contact', onClick: () => {}, badge: undefined },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div
        style={{
          background: 'var(--pine)',
          paddingTop: 44,
          paddingBottom: 20,
          paddingLeft: 20,
          paddingRight: 20,
          flexShrink: 0,
        }}
      >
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
            marginBottom: 16,
          }}
        >
          EMERIS
        </div>

        {/* Avatar + name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.15)',
              border: '2px solid rgba(255,255,255,0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'Archivo',
              fontWeight: 700,
              fontSize: 20,
              color: '#fff',
            }}
          >
            {initials}
          </div>
          <div>
            <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 18, color: '#fff' }}>
              {member.name}
            </div>
            <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>
              {member.id} · {member.type}
            </div>
          </div>
        </div>
      </div>

      <Scrollable style={{ padding: '16px 16px 32px' }}>

        {/* Membership status card */}
        <Card style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <Label>Membership status</Label>
            <StatusPill status={state.membershipStatus} />
          </div>
          {member.expires && (
            <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--slate)' }}>
              {state.membershipStatus === 'Pending' ? 'Renewal pending' : `Valid until ${member.expires}`}
            </div>
          )}
        </Card>

        {/* Quick stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 16 }}>
          <MiniStat label="Workouts" value={String(state.workouts.length)} />
          <MiniStat label="Booked" value={String(state.memberBookings.length)} />
          <MiniStat label="Challenges" value={String(state.joinedChallenges.length)} />
        </div>

        {/* Menu items */}
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          {menuItems.map((item, i) => (
            <div key={i}>
              <button
                onClick={item.onClick}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '14px 16px',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: 14, color: 'var(--ink)' }}>
                    {item.label}
                  </div>
                  <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginTop: 1 }}>
                    {item.sub}
                  </div>
                </div>
                {item.badge && (
                  <div
                    style={{
                      background: item.badge === 'Pending' ? 'rgba(255,197,61,0.12)' : 'rgba(200,66,47,0.08)',
                      border: `1px solid ${item.badge === 'Pending' ? 'rgba(255,197,61,0.4)' : 'rgba(200,66,47,0.25)'}`,
                      borderRadius: 20,
                      padding: '2px 8px',
                      fontFamily: 'Inter',
                      fontSize: 11,
                      fontWeight: 600,
                      color: item.badge === 'Pending' ? '#7A5900' : 'var(--flag)',
                      flexShrink: 0,
                    }}
                  >
                    {item.badge}
                  </div>
                )}
                <span style={{ color: 'var(--slate)', fontSize: 16, flexShrink: 0 }}>›</span>
              </button>
              {i < menuItems.length - 1 && <Divider />}
            </div>
          ))}
        </Card>

        {/* Sign out */}
        <button
          style={{
            width: '100%',
            marginTop: 20,
            padding: '12px',
            background: 'transparent',
            border: 'none',
            fontFamily: 'Inter',
            fontSize: 14,
            fontWeight: 600,
            color: 'var(--flag)',
            cursor: 'pointer',
            textAlign: 'center',
          }}
        >
          Sign out
        </button>
      </Scrollable>
    </div>
  )
}

// ── Membership details ────────────────────────────────────────────────────────

function MembershipDetails({ member, state, onBack, requestRenewal }: Props) {
  const renewed = state.membershipStatus === 'Pending' && state.renewalRef !== null
  const isPending = state.membershipStatus === 'Pending'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar title="Membership details" onBack={onBack} pine={false} />
      <Scrollable style={{ padding: '16px 16px 32px' }}>

        <Card style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Label>Status</Label>
            <StatusPill status={state.membershipStatus} />
          </div>
          <Divider style={{ marginBottom: 12 }} />
          <Row label="Membership type" value={member.type} />
          <Row label="Start date" value={member.startDate ?? '—'} />
          <Row label="Expiry date" value={member.expires ?? '—'} />
          <Row label="Member ID" value={member.id} />
        </Card>

        {/* Renewal reference if pending */}
        {state.renewalRef && (
          <Card style={{ marginBottom: 14, background: 'rgba(47,107,255,0.05)', border: '1px solid rgba(47,107,255,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ fontSize: 20 }}>✓</div>
              <div>
                <div style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: 14, color: 'var(--ink)' }}>
                  Renewal request submitted
                </div>
                <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--court)', fontWeight: 700, marginTop: 2 }}>
                  Ref: {state.renewalRef}
                </div>
                <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginTop: 2 }}>
                  The membership office will be in touch within 2 working days.
                </div>
              </div>
            </div>
          </Card>
        )}

        {!state.renewalRef && (
          <PrimaryBtn onClick={requestRenewal}>
            Request a renewal
          </PrimaryBtn>
        )}

        {/* What this means */}
        <Card style={{ marginTop: 16 }}>
          <Label style={{ marginBottom: 8 }}>Membership benefits</Label>
          {['Full access to all gym areas', 'Unlimited class bookings', 'Access to campus sport facilities', 'Progress tracking and challenges'].map((b, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '6px 0', borderBottom: i < 3 ? '1px solid rgba(107,122,118,0.08)' : 'none' }}>
              <span style={{ color: 'var(--pine)', flexShrink: 0, marginTop: 1 }}>✓</span>
              <span style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--ink)' }}>{b}</span>
            </div>
          ))}
        </Card>
      </Scrollable>
    </div>
  )
}

// ── Local components ──────────────────────────────────────────────────────────

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ background: 'var(--paper)', borderRadius: 10, padding: '10px 12px', boxShadow: '0 1px 4px rgba(15,34,29,0.06), 0 0 0 1px rgba(107,122,118,0.1)', textAlign: 'center' }}>
      <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 22, color: 'var(--ink)', lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontFamily: 'Inter', fontSize: 11, color: 'var(--slate)', marginTop: 3 }}>
        {label}
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '9px 0', borderBottom: '1px solid rgba(107,122,118,0.08)' }}>
      <span style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--slate)' }}>{label}</span>
      <span style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--ink)', fontWeight: 500 }}>{value}</span>
    </div>
  )
}
