import { useState } from 'react'
import type { AppState } from './MemberApp'
import type { Member, GymClass } from '../mockData'
import { classes, thaboPastBookings } from '../mockData'
import {
  AppBar, Card, PrimaryBtn, SecondaryBtn, GhostBtn,
  SectionTitle, Label, Divider, Scrollable,
} from './shared'

interface Props {
  state: AppState
  member: Member
  onClassDetail: (id: string) => void
  onBack: () => void
  onBookingConfirmed: (id: string) => void
  onMyBookings: () => void
  onBackFromBookings: () => void
  bookClass: (id: string) => void
  joinWaitlist: (id: string) => void
  cancelBooking: (id: string) => void
}

const DAYS = ['All', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri']

export default function ClassesTab(props: Props) {
  const { state } = props
  if (state.classesScreen === 'detail' && state.selectedClassId) {
    return <ClassDetail {...props} classId={state.selectedClassId} />
  }
  if (state.classesScreen === 'confirmed' && state.selectedClassId) {
    return <BookingConfirmed {...props} classId={state.selectedClassId} />
  }
  if (state.classesScreen === 'bookings') {
    return <MyBookings {...props} />
  }
  return <ClassList {...props} />
}

// ── Classes list ──────────────────────────────────────────────────────────────

function ClassList({ state, onClassDetail, onMyBookings }: Props) {
  const [day, setDay] = useState('All')
  const [query, setQuery] = useState('')

  const filtered = classes.filter(c => {
    const matchDay = day === 'All' || c.day === day
    const matchQ = c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.trainer.toLowerCase().includes(query.toLowerCase()) ||
      c.location.toLowerCase().includes(query.toLowerCase())
    return matchDay && matchQ
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div
        style={{
          background: 'var(--pine)',
          paddingTop: 44,
          paddingBottom: 12,
          paddingLeft: 20,
          paddingRight: 20,
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div
            style={{
              fontFamily: 'Archivo',
              fontWeight: 700,
              fontSize: 22,
              color: '#fff',
              letterSpacing: '0.12em',
              borderBottom: '1px solid rgba(255,255,255,0.35)',
              paddingBottom: 2,
            }}
          >
            EMERIS
          </div>
          <GhostBtn
            onClick={onMyBookings}
            style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: 600 }}
          >
            My bookings
          </GhostBtn>
        </div>

        {/* Search */}
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search classes…"
          style={{
            width: '100%',
            padding: '9px 14px',
            borderRadius: 10,
            border: '1px solid rgba(255,255,255,0.15)',
            background: 'rgba(255,255,255,0.1)',
            color: '#fff',
            fontFamily: 'Inter',
            fontSize: 14,
            boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Day filter chips */}
      <div
        style={{
          display: 'flex',
          gap: 6,
          padding: '10px 16px',
          background: 'var(--paper)',
          borderBottom: '1px solid rgba(107,122,118,0.12)',
          flexShrink: 0,
          overflowX: 'auto',
        }}
      >
        {DAYS.map(d => (
          <button
            key={d}
            onClick={() => setDay(d)}
            style={{
              padding: '5px 14px',
              borderRadius: 20,
              border: '1px solid',
              borderColor: day === d ? 'var(--court)' : 'rgba(107,122,118,0.25)',
              background: day === d ? 'var(--court)' : 'transparent',
              color: day === d ? '#fff' : 'var(--slate)',
              fontFamily: 'Inter',
              fontSize: 13,
              fontWeight: day === d ? 600 : 400,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            {d}
          </button>
        ))}
      </div>

      {/* Class rows */}
      <Scrollable style={{ padding: '12px 16px 24px' }}>
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 16px' }}>
            <div style={{ fontSize: 28, marginBottom: 10, opacity: 0.2 }}>◈</div>
            <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 15, color: 'var(--ink)', marginBottom: 6 }}>
              No classes found
            </div>
            <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--slate)', marginBottom: 18, lineHeight: 1.5 }}>
              Try a different day or clear your search<br />to see all available classes.
            </div>
            <button
              onClick={() => { setQuery(''); setDay('All') }}
              style={{
                padding: '8px 22px',
                borderRadius: 20,
                border: '1.5px solid var(--court)',
                background: 'transparent',
                color: 'var(--court)',
                fontFamily: 'Inter',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Show all classes
            </button>
          </div>
        )}
        {filtered.map(cls => {
          const cs = state.classStates[cls.id]
          const full = cs.booked >= cs.capacity
          const booked = state.memberBookings.includes(cls.id)
          const waitlisted = cls.id in state.memberWaitlist
          const remaining = cs.capacity - cs.booked

          return (
            <div
              key={cls.id}
              onClick={() => onClassDetail(cls.id)}
              style={{
                background: 'var(--paper)',
                borderRadius: 12,
                padding: '13px 14px',
                marginBottom: 8,
                boxShadow: '0 1px 4px rgba(15,34,29,0.06), 0 0 0 1px rgba(107,122,118,0.1)',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                {/* Time column */}
                <div style={{ width: 50, flexShrink: 0 }}>
                  <div style={{ fontFamily: 'Inter', fontSize: 10, fontWeight: 600, color: 'var(--slate)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    {cls.day}
                  </div>
                  <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 15, color: 'var(--ink)' }}>
                    {cls.time}
                  </div>
                  <div style={{ fontFamily: 'Inter', fontSize: 11, color: 'var(--slate)' }}>
                    {cls.duration}
                  </div>
                </div>

                <div style={{ width: 1, height: 44, background: 'rgba(107,122,118,0.18)', flexShrink: 0, alignSelf: 'center' }} />

                {/* Class info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 15, color: 'var(--ink)' }}>
                    {cls.name}
                  </div>
                  <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginTop: 1 }}>
                    {cls.trainer} · {cls.location}
                  </div>
                </div>

                {/* Status */}
                <div style={{ flexShrink: 0, textAlign: 'right' }}>
                  {booked ? (
                    <Chip label="Booked" color="var(--court)" />
                  ) : waitlisted ? (
                    <Chip label={`Wait #${state.memberWaitlist[cls.id]}`} color="var(--lane)" />
                  ) : full ? (
                    <Chip label="Full" color="var(--flag)" />
                  ) : (
                    <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)' }}>
                      {remaining} left
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </Scrollable>
    </div>
  )
}

// ── Class detail ──────────────────────────────────────────────────────────────

function ClassDetail({ state, onBack, bookClass, joinWaitlist }: Props & { classId: string }) {
  const cls = classes.find(c => c.id === state.selectedClassId)!
  const cs = state.classStates[cls.id]
  const full = cs.booked >= cs.capacity
  const booked = state.memberBookings.includes(cls.id)
  const waitlisted = cls.id in state.memberWaitlist
  const remaining = cs.capacity - cs.booked

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar title={cls.name} subtitle={`${cls.day} ${cls.date} · ${cls.time}`} onBack={onBack} />
      <Scrollable style={{ padding: '16px 16px 32px' }}>

        {/* Meta card */}
        <Card style={{ marginBottom: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <MetaField label="Instructor" value={cls.trainer} />
            <MetaField label="Venue" value={cls.location} />
            <MetaField label="Start time" value={cls.time} />
            <MetaField label="Duration" value={cls.duration} />
          </div>
          <Divider style={{ margin: '12px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <MetaField label="Places" value={full ? 'Class full' : `${remaining} of ${cs.capacity} left`} />
            {full && cs.capacity > 0 && (
              <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--lane)', fontWeight: 600 }}>
                Waiting list open
              </div>
            )}
          </div>
        </Card>

        {/* Fill bar */}
        <Card style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <Label>Capacity</Label>
            <span style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 15, color: full ? 'var(--lane)' : 'var(--ink)' }}>
              {cs.booked}/{cs.capacity}
            </span>
          </div>
          <div style={{ height: 6, background: 'rgba(107,122,118,0.13)', borderRadius: 3, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${Math.round(cs.booked / cs.capacity * 100)}%`, background: full ? 'var(--lane)' : 'var(--court)', borderRadius: 3 }} />
          </div>
        </Card>

        {/* Description */}
        <Card style={{ marginBottom: 20 }}>
          <Label style={{ marginBottom: 8 }}>About this class</Label>
          <p style={{ fontFamily: 'Inter', fontSize: 14, color: 'var(--ink)', lineHeight: 1.55, margin: 0 }}>
            {cls.description}
          </p>
        </Card>

        {/* CTA */}
        {booked ? (
          <div
            style={{
              background: 'rgba(27,77,66,0.08)',
              border: '1px solid rgba(27,77,66,0.2)',
              borderRadius: 10,
              padding: '14px 16px',
              textAlign: 'center',
              fontFamily: 'Inter',
              fontSize: 15,
              fontWeight: 600,
              color: 'var(--pine)',
            }}
          >
            ✓ You are booked into this class
          </div>
        ) : waitlisted ? (
          <div
            style={{
              background: 'rgba(255,197,61,0.1)',
              border: '1px solid rgba(255,197,61,0.35)',
              borderRadius: 10,
              padding: '14px 16px',
              textAlign: 'center',
              fontFamily: 'Inter',
              fontSize: 15,
              fontWeight: 600,
              color: '#7A5900',
            }}
          >
            You are #{state.memberWaitlist[cls.id]} on the waiting list
          </div>
        ) : full ? (
          <div>
            <div
              style={{
                background: 'rgba(255,197,61,0.08)',
                border: '1px solid rgba(255,197,61,0.3)',
                borderRadius: 10,
                padding: '10px 14px',
                fontFamily: 'Inter',
                fontSize: 13,
                color: '#7A5900',
                marginBottom: 12,
              }}
            >
              This class is full. You can join the waiting list — you will be notified if a place becomes available.
            </div>
            <PrimaryBtn onClick={() => joinWaitlist(cls.id)}>
              Join the waiting list
            </PrimaryBtn>
          </div>
        ) : (
          <PrimaryBtn onClick={() => bookClass(cls.id)}>
            Book my place
          </PrimaryBtn>
        )}
      </Scrollable>
    </div>
  )
}

// ── Booking confirmed ─────────────────────────────────────────────────────────

function BookingConfirmed({ state, onBack, onMyBookings }: Props & { classId: string }) {
  const cls = classes.find(c => c.id === state.selectedClassId)!
  const isWait = state.selectedClassId ? state.selectedClassId in state.memberWaitlist && !state.memberBookings.includes(state.selectedClassId!) : false

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar title={isWait ? 'Waitlist confirmed' : 'Booking confirmed'} onBack={onBack} pine={false} />
      <Scrollable style={{ padding: '24px 16px 32px' }}>

        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              background: isWait ? 'rgba(255,197,61,0.12)' : 'rgba(47,107,255,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 32,
              margin: '0 auto 16px',
              border: `2px solid ${isWait ? 'rgba(255,197,61,0.4)' : 'rgba(47,107,255,0.25)'}`,
            }}
          >
            {isWait ? '⋯' : '✓'}
          </div>
          <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 22, color: 'var(--ink)' }}>
            {isWait ? "You're on the list" : "You're booked!"}
          </div>
          <div style={{ fontFamily: 'Inter', fontSize: 14, color: 'var(--slate)', marginTop: 6 }}>
            {isWait
              ? "We'll notify you if a place opens up"
              : 'A confirmation has been added to your bookings'}
          </div>
        </div>

        <Card style={{ marginBottom: 20 }}>
          <SectionTitle style={{ marginBottom: 12 }}>Class details</SectionTitle>
          <DetailRow label="Class" value={cls.name} />
          <DetailRow label="Day" value={`${cls.day} ${cls.date}`} />
          <DetailRow label="Time" value={cls.time} />
          <DetailRow label="Duration" value={cls.duration} />
          <DetailRow label="Venue" value={cls.location} />
          <DetailRow label="Instructor" value={cls.trainer} />
          {!isWait && (
            <DetailRow label="Cancellation cut-off" value={`${cls.day} ${cls.date} · 1 hr before`} />
          )}
        </Card>

        <GhostBtn onClick={onMyBookings} style={{ width: '100%', textAlign: 'center', padding: '12px 0' }}>
          View my bookings
        </GhostBtn>
      </Scrollable>
    </div>
  )
}

// ── My bookings ───────────────────────────────────────────────────────────────

type BookingTab = 'upcoming' | 'waitlist' | 'past'

function MyBookings({ state, onBackFromBookings, cancelBooking }: Props) {
  const [activeTab, setActiveTab] = useState<BookingTab>('upcoming')

  const upcoming = classes.filter(c => state.memberBookings.includes(c.id))
  const waitlist = classes.filter(c => c.id in state.memberWaitlist)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar title="My bookings" onBack={onBackFromBookings} pine={false} />

      {/* Tab strip */}
      <div
        style={{
          display: 'flex',
          borderBottom: '1px solid rgba(107,122,118,0.15)',
          background: 'var(--paper)',
          flexShrink: 0,
        }}
      >
        {([['upcoming', 'Upcoming'], ['waitlist', 'Waiting list'], ['past', 'Past']] as [BookingTab, string][]).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            style={{
              flex: 1,
              padding: '11px 4px',
              background: 'transparent',
              border: 'none',
              borderBottom: activeTab === id ? '2px solid var(--court)' : '2px solid transparent',
              fontFamily: 'Inter',
              fontSize: 13,
              fontWeight: activeTab === id ? 600 : 400,
              color: activeTab === id ? 'var(--court)' : 'var(--slate)',
              cursor: 'pointer',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <Scrollable style={{ padding: '16px 16px 24px' }}>
        {activeTab === 'upcoming' && (
          upcoming.length === 0 ? (
            <EmptyState message="No upcoming bookings" />
          ) : (
            upcoming.map(cls => (
              <BookingRow
                key={cls.id}
                cls={cls}
                tag="Booked"
                tagColor="var(--court)"
                onCancel={() => cancelBooking(cls.id)}
                cancelLabel="Cancel booking"
              />
            ))
          )
        )}
        {activeTab === 'waitlist' && (
          waitlist.length === 0 ? (
            <EmptyState message="No active waitlists" />
          ) : (
            waitlist.map(cls => (
              <BookingRow
                key={cls.id}
                cls={cls}
                tag={`Wait #${state.memberWaitlist[cls.id]}`}
                tagColor="var(--lane)"
                onCancel={() => cancelBooking(cls.id)}
                cancelLabel="Leave waiting list"
              />
            ))
          )
        )}
        {activeTab === 'past' && (
          thaboPastBookings.length === 0 ? (
            <EmptyState message="No past bookings" />
          ) : (
            thaboPastBookings.map(cls => (
              <div
                key={cls.id}
                style={{
                  background: 'var(--paper)',
                  borderRadius: 12,
                  padding: '13px 14px',
                  marginBottom: 8,
                  boxShadow: '0 1px 4px rgba(15,34,29,0.06), 0 0 0 1px rgba(107,122,118,0.1)',
                  opacity: 0.7,
                }}
              >
                <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 15, color: 'var(--ink)' }}>
                  {cls.name}
                </div>
                <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginTop: 2 }}>
                  {cls.day} {cls.date} · {cls.time} · {cls.location}
                </div>
              </div>
            ))
          )
        )}
      </Scrollable>
    </div>
  )
}

// ── Shared sub-components ─────────────────────────────────────────────────────

function MetaField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontFamily: 'Inter', fontSize: 11, fontWeight: 600, color: 'var(--slate)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 3 }}>
        {label}
      </div>
      <div style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: 14, color: 'var(--ink)' }}>
        {value}
      </div>
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '7px 0', borderBottom: '1px solid rgba(107,122,118,0.08)' }}>
      <span style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--slate)', flexShrink: 0, marginRight: 8 }}>{label}</span>
      <span style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--ink)', fontWeight: 500, textAlign: 'right' }}>{value}</span>
    </div>
  )
}

function Chip({ label, color }: { label: string; color: string }) {
  const alphaMap: Record<string, string> = {
    'var(--court)': 'rgba(47,107,255,0.08)',
    'var(--lane)':  'rgba(255,197,61,0.1)',
    'var(--flag)':  'rgba(200,66,47,0.08)',
  }
  const borderMap: Record<string, string> = {
    'var(--court)': 'rgba(47,107,255,0.25)',
    'var(--lane)':  'rgba(255,197,61,0.35)',
    'var(--flag)':  'rgba(200,66,47,0.25)',
  }
  return (
    <div
      style={{
        background: alphaMap[color] ?? 'rgba(107,122,118,0.1)',
        border: `1px solid ${borderMap[color] ?? 'rgba(107,122,118,0.25)'}`,
        borderRadius: 6,
        padding: '2px 8px',
        fontFamily: 'Inter',
        fontSize: 11,
        fontWeight: 600,
        color,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </div>
  )
}

function BookingRow({ cls, tag, tagColor, onCancel, cancelLabel }: {
  cls: GymClass | typeof thaboPastBookings[0]
  tag: string
  tagColor: string
  onCancel: () => void
  cancelLabel: string
}) {
  const [confirming, setConfirming] = useState(false)

  return (
    <div
      style={{
        background: 'var(--paper)',
        borderRadius: 12,
        padding: '13px 14px',
        marginBottom: 8,
        boxShadow: '0 1px 4px rgba(15,34,29,0.06), 0 0 0 1px rgba(107,122,118,0.1)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <div>
          <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 15, color: 'var(--ink)' }}>
            {cls.name}
          </div>
          <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginTop: 2 }}>
            {'day' in cls ? cls.day : ''} {'date' in cls ? cls.date : ''} · {'time' in cls ? cls.time : ''} · {'location' in cls ? cls.location : ''}
          </div>
        </div>
        <Chip label={tag} color={tagColor} />
      </div>
      {!confirming ? (
        <button
          onClick={() => setConfirming(true)}
          style={{
            background: 'transparent',
            border: 'none',
            fontFamily: 'Inter',
            fontSize: 12,
            fontWeight: 600,
            color: 'var(--flag)',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          {cancelLabel}
        </button>
      ) : (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', flex: 1 }}>
            Are you sure?
          </span>
          <button
            onClick={onCancel}
            style={{
              background: 'var(--flag)',
              border: 'none',
              borderRadius: 6,
              padding: '4px 10px',
              fontFamily: 'Inter',
              fontSize: 12,
              fontWeight: 600,
              color: '#fff',
              cursor: 'pointer',
            }}
          >
            Yes, cancel
          </button>
          <button
            onClick={() => setConfirming(false)}
            style={{
              background: 'transparent',
              border: '1px solid rgba(107,122,118,0.25)',
              borderRadius: 6,
              padding: '4px 10px',
              fontFamily: 'Inter',
              fontSize: 12,
              color: 'var(--slate)',
              cursor: 'pointer',
            }}
          >
            Keep
          </button>
        </div>
      )}
    </div>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div style={{ textAlign: 'center', padding: '48px 0', fontFamily: 'Inter', fontSize: 14, color: 'var(--slate)' }}>
      {message}
    </div>
  )
}
