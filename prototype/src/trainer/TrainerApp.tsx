import { useState } from 'react'
import { classes, classAttendees, equipment, members } from '../mockData'
import type { ClassAttendee } from '../mockData'
import { AppBar, EmerisBar, Card, PrimaryBtn, SecondaryBtn, Label, SectionTitle, Divider, Scrollable, Avatar, StatusPill } from '../member/shared'

const TRAINER = 'Kabelo Mokoena'
const MY_CLASSES = classes.filter(c => c.trainer === TRAINER)
const TODAY_CLASSES = MY_CLASSES.filter(c => c.day === 'Mon')

type Tab = 'home' | 'classes' | 'members' | 'profile'

type HomeScreen   = 'home' | 'register' | 'register-saved'
type ClassScreen  = 'list' | 'detail'

interface RegisterEntry { attendee: ClassAttendee; status: 'present' | 'absent' | null }

interface State {
  tab: Tab
  homeScreen: HomeScreen
  classScreen: ClassScreen
  selectedClassId: string | null
  registerData: Record<string, Record<string, 'present' | 'absent' | null>>
  savedRegisters: Record<string, { presentCount: number; absentCount: number; savedAt: string }>
}

export default function TrainerApp() {
  const [state, setState] = useState<State>({
    tab: 'home',
    homeScreen: 'home',
    classScreen: 'list',
    selectedClassId: null,
    registerData: {},
    savedRegisters: {},
  })

  function patch(p: Partial<State>) { setState(s => ({ ...s, ...p })) }

  function openRegister(classId: string) {
    if (!state.registerData[classId]) {
      const attendees = classAttendees[classId] ?? []
      const initial: Record<string, 'present' | 'absent' | null> = {}
      attendees.forEach(a => { initial[a.id] = null })
      patch({ homeScreen: 'register', selectedClassId: classId, registerData: { ...state.registerData, [classId]: initial } })
    } else {
      patch({ homeScreen: 'register', selectedClassId: classId })
    }
  }

  function setAttendance(classId: string, attendeeId: string, status: 'present' | 'absent') {
    const prev = state.registerData[classId] ?? {}
    patch({ registerData: { ...state.registerData, [classId]: { ...prev, [attendeeId]: status } } })
  }

  function saveRegister(classId: string) {
    const reg = state.registerData[classId] ?? {}
    const vals = Object.values(reg)
    const presentCount = vals.filter(v => v === 'present').length
    const absentCount  = vals.filter(v => v === 'absent').length
    const now = new Date().toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })
    patch({
      homeScreen: 'register-saved',
      savedRegisters: { ...state.savedRegisters, [classId]: { presentCount, absentCount, savedAt: `10 Aug 2026 · ${now}` } },
    })
  }

  const TABS: { id: Tab; label: string; icon: string }[] = [
    { id: 'home',    label: 'Home',    icon: '⌂' },
    { id: 'classes', label: 'Classes', icon: '◈' },
    { id: 'members', label: 'Members', icon: '◉' },
    { id: 'profile', label: 'Profile', icon: '▦' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--chalk)' }}>
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>

        {/* ── Home tab ─────────────────────────────────────────────────────── */}
        {state.tab === 'home' && state.homeScreen === 'home' && (
          <TrainerHome
            state={state}
            onRegister={openRegister}
            onClassDetail={id => patch({ tab: 'classes', classScreen: 'detail', selectedClassId: id })}
          />
        )}
        {state.tab === 'home' && state.homeScreen === 'register' && state.selectedClassId && (
          <ClassRegister
            classId={state.selectedClassId}
            registerData={state.registerData}
            onBack={() => patch({ homeScreen: 'home' })}
            onSetAttendance={setAttendance}
            onSave={saveRegister}
          />
        )}
        {state.tab === 'home' && state.homeScreen === 'register-saved' && state.selectedClassId && (
          <RegisterSaved
            classId={state.selectedClassId}
            savedRegisters={state.savedRegisters}
            onDone={() => patch({ homeScreen: 'home' })}
          />
        )}

        {/* ── Classes tab ───────────────────────────────────────────────────── */}
        {state.tab === 'classes' && state.classScreen === 'list' && (
          <MyClasses state={state} onDetail={id => patch({ classScreen: 'detail', selectedClassId: id })} onRegister={openRegister} />
        )}
        {state.tab === 'classes' && state.classScreen === 'detail' && state.selectedClassId && (
          <ClassDetail
            classId={state.selectedClassId}
            state={state}
            onBack={() => patch({ classScreen: 'list' })}
            onRegister={id => { patch({ tab: 'home', classScreen: 'list' }); openRegister(id) }}
          />
        )}

        {/* ── Members tab ───────────────────────────────────────────────────── */}
        {state.tab === 'members' && <MembersTab />}

        {/* ── Profile tab ───────────────────────────────────────────────────── */}
        {state.tab === 'profile' && <TrainerProfile />}
      </div>

      {/* Tab bar */}
      <div style={{ background: 'var(--paper)', borderTop: '1px solid rgba(107,122,118,0.18)', display: 'flex', flexShrink: 0, paddingBottom: 6 }}>
        {TABS.map(item => {
          const active = state.tab === item.id
          return (
            <button
              key={item.id}
              onClick={() => patch({ tab: item.id, homeScreen: 'home', classScreen: 'list' })}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '8px 4px 2px', background: 'transparent', border: 'none', cursor: 'pointer' }}
            >
              <span style={{ fontSize: 18, color: active ? 'var(--court)' : 'var(--slate)', lineHeight: 1 }}>{item.icon}</span>
              <span style={{ fontFamily: 'Inter', fontSize: 10, fontWeight: active ? 600 : 400, color: active ? 'var(--court)' : 'var(--slate)' }}>
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ── Trainer home ──────────────────────────────────────────────────────────────

function TrainerHome({ state, onRegister, onClassDetail }: { state: State; onRegister: (id: string) => void; onClassDetail: (id: string) => void }) {
  const nextClass = TODAY_CLASSES[0]
  const allMyClasses = MY_CLASSES

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ background: 'var(--pine)', paddingTop: 44, paddingBottom: 14, paddingLeft: 20, paddingRight: 20, flexShrink: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 22, color: '#fff', letterSpacing: '0.12em', borderBottom: '1px solid rgba(255,255,255,0.35)', paddingBottom: 2, display: 'inline-block' }}>
              EMERIS
            </div>
            <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 4 }}>
              Trainer — {TRAINER.split(' ')[0]}
            </div>
          </div>
          <Avatar name={TRAINER} />
        </div>
      </div>

      <Scrollable style={{ padding: '16px 16px 24px' }}>

        {/* Today's classes */}
        <SectionTitle>Today — Mon 10 Aug</SectionTitle>

        {TODAY_CLASSES.length === 0 && (
          <Card style={{ marginBottom: 14 }}>
            <div style={{ fontFamily: 'Inter', fontSize: 14, color: 'var(--slate)', textAlign: 'center', padding: '8px 0' }}>
              No classes scheduled today
            </div>
          </Card>
        )}

        {TODAY_CLASSES.map((cls, i) => {
          const isNext = i === 0
          return (
            <Card key={cls.id} style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div>
                  <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 17, color: 'var(--ink)' }}>{cls.name}</div>
                  <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--slate)', marginTop: 2 }}>
                    {cls.time} · {cls.duration} · {cls.location}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 22, color: 'var(--ink)' }}>{cls.booked}</div>
                  <div style={{ fontFamily: 'Inter', fontSize: 11, color: 'var(--slate)' }}>/ {cls.capacity}</div>
                </div>
              </div>
              <CapBar booked={cls.booked} capacity={cls.capacity} />
              {isNext && (
                <PrimaryBtn onClick={() => onRegister(cls.id)} style={{ marginTop: 12 }}>
                  Take register
                </PrimaryBtn>
              )}
              {state.savedRegisters[cls.id] && (
                <div style={{ marginTop: 8, fontFamily: 'Inter', fontSize: 12, color: 'var(--pine)', fontWeight: 600 }}>
                  ✓ Register saved · {state.savedRegisters[cls.id].presentCount} present
                </div>
              )}
            </Card>
          )
        })}

        {/* This week's other classes */}
        <SectionTitle style={{ marginTop: 12 }}>This week</SectionTitle>
        {allMyClasses.filter(c => c.day !== 'Mon').map(cls => (
          <Card key={cls.id} style={{ marginBottom: 8, padding: '11px 14px', cursor: 'pointer' }} onClick={() => onClassDetail(cls.id)}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: 14, color: 'var(--ink)' }}>{cls.name}</div>
                <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginTop: 1 }}>
                  {cls.day} {cls.time} · {cls.location}
                </div>
              </div>
              <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 15, color: 'var(--ink)' }}>
                {cls.booked}/{cls.capacity}
              </div>
            </div>
          </Card>
        ))}

        {/* Equipment alerts */}
        {equipment.filter(e => e.status !== 'In service').length > 0 && (
          <>
            <SectionTitle style={{ marginTop: 16 }}>Equipment alerts</SectionTitle>
            {equipment.filter(e => e.status !== 'In service').map(eq => (
              <div
                key={eq.id}
                style={{
                  background: 'var(--paper)',
                  borderRadius: 10,
                  padding: '10px 14px',
                  marginBottom: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  boxShadow: '0 1px 4px rgba(15,34,29,0.06), 0 0 0 1px rgba(107,122,118,0.1)',
                }}
              >
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: eq.status === 'Out of service' ? 'var(--flag)' : 'var(--lane)', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: 13, color: 'var(--ink)' }}>{eq.name}</div>
                  <div style={{ fontFamily: 'Inter', fontSize: 11, color: 'var(--slate)' }}>{eq.zone}</div>
                </div>
                <div style={{ fontFamily: 'Inter', fontSize: 11, fontWeight: 600, color: eq.status === 'Out of service' ? 'var(--flag)' : 'var(--lane)' }}>
                  {eq.status}
                </div>
              </div>
            ))}
          </>
        )}
      </Scrollable>
    </div>
  )
}

// ── My classes ────────────────────────────────────────────────────────────────

function MyClasses({ state, onDetail, onRegister }: { state: State; onDetail: (id: string) => void; onRegister: (id: string) => void }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar title="My classes" subtitle="Week of 10 Aug 2026" />
      <Scrollable style={{ padding: '16px 16px 24px' }}>
        {MY_CLASSES.map(cls => {
          const full = cls.booked >= cls.capacity
          const pct = Math.round(cls.booked / cls.capacity * 100)
          const saved = state.savedRegisters[cls.id]
          return (
            <Card key={cls.id} style={{ marginBottom: 12, cursor: 'pointer' }} onClick={() => onDetail(cls.id)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 17, color: 'var(--ink)' }}>{cls.name}</div>
                    {full && <Chip label="Full" color="var(--lane)" />}
                  </div>
                  <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--slate)', marginTop: 2 }}>
                    {cls.day} {cls.time} · {cls.duration} · {cls.location}
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 22, color: full ? 'var(--lane)' : 'var(--ink)' }}>{cls.booked}</div>
                  <div style={{ fontFamily: 'Inter', fontSize: 11, color: 'var(--slate)' }}>/ {cls.capacity}</div>
                </div>
              </div>
              <CapBar booked={cls.booked} capacity={cls.capacity} />
              {saved ? (
                <div style={{ marginTop: 10, fontFamily: 'Inter', fontSize: 12, color: 'var(--pine)', fontWeight: 600 }}>
                  ✓ Register saved · {saved.presentCount} present, {saved.absentCount} absent
                </div>
              ) : (
                <button
                  onClick={e => { e.stopPropagation(); onRegister(cls.id) }}
                  style={{
                    marginTop: 10,
                    background: 'transparent',
                    border: '1px solid rgba(107,122,118,0.25)',
                    borderRadius: 8,
                    padding: '6px 14px',
                    fontFamily: 'Inter',
                    fontSize: 13,
                    fontWeight: 600,
                    color: 'var(--court)',
                    cursor: 'pointer',
                  }}
                >
                  Take register
                </button>
              )}
            </Card>
          )
        })}
      </Scrollable>
    </div>
  )
}

// ── Class detail ──────────────────────────────────────────────────────────────

function ClassDetail({ classId, state, onBack, onRegister }: { classId: string; state: State; onBack: () => void; onRegister: (id: string) => void }) {
  const cls = classes.find(c => c.id === classId)!
  const attendees = classAttendees[classId] ?? []
  const pct = Math.round(cls.booked / cls.capacity * 100)
  const saved = state.savedRegisters[classId]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar title={cls.name} subtitle={`${cls.day} ${cls.date} · ${cls.time}`} onBack={onBack} pine={false} />
      <Scrollable style={{ padding: '16px 16px 28px' }}>
        <Card style={{ marginBottom: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            <MF label="Venue" value={cls.location} />
            <MF label="Duration" value={cls.duration} />
            <MF label="Capacity" value={`${cls.booked}/${cls.capacity}`} />
            <MF label="Fill rate" value={`${pct}%`} />
          </div>
          <Divider style={{ marginBottom: 10 }} />
          <CapBar booked={cls.booked} capacity={cls.capacity} />
        </Card>

        <Card style={{ marginBottom: 14 }}>
          <Label style={{ marginBottom: 8 }}>About this class</Label>
          <p style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--ink)', lineHeight: 1.55, margin: 0 }}>{cls.description}</p>
        </Card>

        {attendees.length > 0 && (
          <Card style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <Label>Attendees ({attendees.length})</Label>
            </div>
            {attendees.slice(0, 5).map(a => (
              <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid rgba(107,122,118,0.08)' }}>
                <span style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--ink)' }}>{a.name}</span>
                <span style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)' }}>{a.type}</span>
              </div>
            ))}
            {attendees.length > 5 && (
              <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', paddingTop: 7 }}>
                +{attendees.length - 5} more registered
              </div>
            )}
          </Card>
        )}

        {saved ? (
          <div style={{ background: 'rgba(27,77,66,0.08)', border: '1px solid rgba(27,77,66,0.2)', borderRadius: 10, padding: '13px 16px', textAlign: 'center', fontFamily: 'Inter', fontSize: 14, fontWeight: 600, color: 'var(--pine)' }}>
            ✓ Register saved — {saved.presentCount} present, {saved.absentCount} absent
          </div>
        ) : (
          <PrimaryBtn onClick={() => onRegister(classId)}>Take register</PrimaryBtn>
        )}
      </Scrollable>
    </div>
  )
}

// ── Class register ────────────────────────────────────────────────────────────

function ClassRegister({ classId, registerData, onBack, onSetAttendance, onSave }: {
  classId: string
  registerData: Record<string, Record<string, 'present' | 'absent' | null>>
  onBack: () => void
  onSetAttendance: (classId: string, attendeeId: string, status: 'present' | 'absent') => void
  onSave: (classId: string) => void
}) {
  const cls = classes.find(c => c.id === classId)!
  const attendees = classAttendees[classId] ?? []
  const reg = registerData[classId] ?? {}
  const markedCount = Object.values(reg).filter(v => v !== null).length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar
        title="Class register"
        subtitle={`${cls.name} · ${cls.time} · ${cls.location}`}
        onBack={onBack}
        pine={false}
        right={
          <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)' }}>
            {markedCount}/{attendees.length}
          </div>
        }
      />
      <Scrollable style={{ padding: '12px 16px 12px' }}>
        {attendees.map((a, i) => {
          const status = reg[a.id] ?? null
          return (
            <div
              key={a.id}
              style={{
                background: 'var(--paper)',
                borderRadius: 10,
                padding: '11px 14px',
                marginBottom: 6,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                boxShadow: '0 1px 3px rgba(15,34,29,0.05), 0 0 0 1px rgba(107,122,118,0.1)',
                borderLeft: `3px solid ${status === 'present' ? 'var(--pine)' : status === 'absent' ? 'var(--flag)' : 'transparent'}`,
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: 'rgba(107,122,118,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'Archivo',
                  fontWeight: 700,
                  fontSize: 11,
                  color: 'var(--slate)',
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: 14, color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {a.name}
                </div>
                <div style={{ fontFamily: 'Inter', fontSize: 11, color: 'var(--slate)', marginTop: 1 }}>{a.type}</div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                <ToggleBtn
                  label="P"
                  active={status === 'present'}
                  activeColor="var(--pine)"
                  onClick={() => onSetAttendance(classId, a.id, 'present')}
                />
                <ToggleBtn
                  label="A"
                  active={status === 'absent'}
                  activeColor="var(--flag)"
                  onClick={() => onSetAttendance(classId, a.id, 'absent')}
                />
              </div>
            </div>
          )
        })}
      </Scrollable>
      <div style={{ padding: '12px 16px 16px', background: 'var(--paper)', borderTop: '1px solid rgba(107,122,118,0.13)', flexShrink: 0 }}>
        <div style={{ display: 'flex', gap: 16, marginBottom: 10 }}>
          <RegisterStat label="Present" value={Object.values(reg).filter(v => v === 'present').length} color="var(--pine)" />
          <RegisterStat label="Absent"  value={Object.values(reg).filter(v => v === 'absent').length}  color="var(--flag)" />
          <RegisterStat label="Unmarked" value={Object.values(reg).filter(v => v === null).length}    color="var(--slate)" />
        </div>
        <PrimaryBtn onClick={() => onSave(classId)}>Save register</PrimaryBtn>
      </div>
    </div>
  )
}

// ── Register saved ────────────────────────────────────────────────────────────

function RegisterSaved({ classId, savedRegisters, onDone }: {
  classId: string
  savedRegisters: Record<string, { presentCount: number; absentCount: number; savedAt: string }>
  onDone: () => void
}) {
  const cls = classes.find(c => c.id === classId)!
  const saved = savedRegisters[classId]!

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar title="Register saved" pine={false} />
      <Scrollable style={{ padding: '32px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'rgba(27,77,66,0.1)', border: '2px solid rgba(27,77,66,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, margin: '0 auto 16px' }}>
            ✓
          </div>
          <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 22, color: 'var(--ink)' }}>Register captured</div>
          <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--slate)', marginTop: 6 }}>Attendance has been recorded</div>
        </div>

        <Card style={{ marginBottom: 20 }}>
          <SectionTitle style={{ marginBottom: 12 }}>Summary</SectionTitle>
          <DRow label="Class" value={cls.name} />
          <DRow label="Date" value={`${cls.day} ${cls.date}`} />
          <DRow label="Time" value={cls.time} />
          <DRow label="Venue" value={cls.location} />
          <DRow label="Present" value={String(saved.presentCount)} bold color="var(--pine)" />
          <DRow label="Absent"  value={String(saved.absentCount)}  bold color="var(--flag)" />
          <DRow label="Captured at" value={saved.savedAt} />
        </Card>

        <PrimaryBtn onClick={onDone}>Back to home</PrimaryBtn>
      </Scrollable>
    </div>
  )
}

// ── Members tab ───────────────────────────────────────────────────────────────

function MembersTab() {
  // Deduplicated member list across Kabelo's classes
  const seen = new Set<string>()
  const allAttendees: ClassAttendee[] = []
  for (const cls of MY_CLASSES) {
    const list = classAttendees[cls.id] ?? []
    for (const a of list) {
      if (!seen.has(a.id)) {
        seen.add(a.id)
        allAttendees.push(a)
      }
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar title="Members" subtitle={`${allAttendees.length} members across my classes`} pine={false} />
      <Scrollable style={{ padding: '12px 16px 24px' }}>
        {MY_CLASSES.map(cls => (
          <div key={cls.id} style={{ marginBottom: 18 }}>
            <SectionTitle style={{ marginBottom: 8 }}>{cls.name} — {cls.day} {cls.time}</SectionTitle>
            {(classAttendees[cls.id] ?? []).map(a => {
              const m = members.find(x => x.id === a.id)
              return (
                <div key={a.id} style={{ background: 'var(--paper)', borderRadius: 10, padding: '10px 14px', marginBottom: 5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 3px rgba(15,34,29,0.05), 0 0 0 1px rgba(107,122,118,0.1)' }}>
                  <div>
                    <div style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: 14, color: 'var(--ink)' }}>{a.name}</div>
                    <div style={{ fontFamily: 'Inter', fontSize: 11, color: 'var(--slate)', marginTop: 1 }}>{a.id} · {a.type}</div>
                  </div>
                  {m && <StatusPill status={m.status} />}
                </div>
              )
            })}
          </div>
        ))}
      </Scrollable>
    </div>
  )
}

// ── Trainer profile ───────────────────────────────────────────────────────────

function TrainerProfile() {
  const [confirming, setConfirming] = useState(false)
  const [signedOut, setSignedOut] = useState(false)

  if (signedOut) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', alignItems: 'center', justifyContent: 'center', padding: 32, textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 16, opacity: 0.18 }}>◉</div>
        <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 18, color: 'var(--ink)', marginBottom: 8 }}>Signed out</div>
        <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--slate)', lineHeight: 1.6 }}>
          You have been signed out of Emeris.<br />Use the role switcher to sign in again.
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ background: 'var(--pine)', paddingTop: 44, paddingBottom: 20, paddingLeft: 20, paddingRight: 20, flexShrink: 0 }}>
        <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 22, color: '#fff', letterSpacing: '0.12em', borderBottom: '1px solid rgba(255,255,255,0.35)', paddingBottom: 2, display: 'inline-block', marginBottom: 16 }}>
          EMERIS
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', border: '2px solid rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Archivo', fontWeight: 700, fontSize: 20, color: '#fff' }}>
            KM
          </div>
          <div>
            <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 18, color: '#fff' }}>{TRAINER}</div>
            <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>Fitness Trainer</div>
          </div>
        </div>
      </div>
      <Scrollable style={{ padding: '16px 16px 32px' }}>
        <Card style={{ marginBottom: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <MF label="Classes this week" value={String(MY_CLASSES.length)} />
            <MF label="Total students" value="28" />
            <MF label="Avg fill rate" value={`${Math.round(MY_CLASSES.reduce((a, c) => a + c.booked / c.capacity, 0) / MY_CLASSES.length * 100)}%`} />
            <MF label="Specialisation" value="HIIT · Strength" />
          </div>
        </Card>
        {confirming ? (
          <Card style={{ marginTop: 8 }}>
            <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--ink)', marginBottom: 14, textAlign: 'center' }}>
              Sign out of Emeris?
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => setSignedOut(true)}
                style={{ flex: 1, padding: '10px', borderRadius: 9, border: 'none', background: 'var(--flag)', color: '#fff', fontFamily: 'Inter', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
              >
                Yes, sign out
              </button>
              <button
                onClick={() => setConfirming(false)}
                style={{ flex: 1, padding: '10px', borderRadius: 9, border: '1.5px solid rgba(107,122,118,0.3)', background: 'transparent', color: 'var(--slate)', fontFamily: 'Inter', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
              >
                Cancel
              </button>
            </div>
          </Card>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            style={{ width: '100%', marginTop: 16, padding: '12px', background: 'transparent', border: 'none', fontFamily: 'Inter', fontSize: 14, fontWeight: 600, color: 'var(--flag)', cursor: 'pointer', textAlign: 'center' }}
          >
            Sign out
          </button>
        )}
      </Scrollable>
    </div>
  )
}

// ── Shared sub-components ─────────────────────────────────────────────────────

function CapBar({ booked, capacity }: { booked: number; capacity: number }) {
  const pct = Math.round(booked / capacity * 100)
  const full = booked >= capacity
  return (
    <div style={{ height: 5, background: 'rgba(107,122,118,0.13)', borderRadius: 3, overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${pct}%`, background: full ? 'var(--lane)' : 'var(--court)', borderRadius: 3 }} />
    </div>
  )
}

function Chip({ label, color }: { label: string; color: string }) {
  return (
    <div style={{ background: 'rgba(255,197,61,0.1)', border: '1px solid rgba(255,197,61,0.35)', borderRadius: 6, padding: '2px 8px', fontFamily: 'Inter', fontSize: 11, fontWeight: 600, color }}>
      {label}
    </div>
  )
}

function ToggleBtn({ label, active, activeColor, onClick }: { label: string; active: boolean; activeColor: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: 34,
        height: 34,
        borderRadius: 8,
        border: `1.5px solid ${active ? activeColor : 'rgba(107,122,118,0.25)'}`,
        background: active ? activeColor : 'transparent',
        color: active ? '#fff' : 'var(--slate)',
        fontFamily: 'Archivo',
        fontWeight: 700,
        fontSize: 13,
        cursor: 'pointer',
        transition: 'all 0.15s',
      }}
    >
      {label}
    </button>
  )
}

function RegisterStat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{ flex: 1, textAlign: 'center' }}>
      <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 24, color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontFamily: 'Inter', fontSize: 11, color: 'var(--slate)', marginTop: 2 }}>{label}</div>
    </div>
  )
}

function MF({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontFamily: 'Inter', fontSize: 11, fontWeight: 600, color: 'var(--slate)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 3 }}>{label}</div>
      <div style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: 14, color: 'var(--ink)' }}>{value}</div>
    </div>
  )
}

function DRow({ label, value, bold, color }: { label: string; value: string; bold?: boolean; color?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(107,122,118,0.08)' }}>
      <span style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--slate)' }}>{label}</span>
      <span style={{ fontFamily: 'Inter', fontSize: 13, color: color ?? 'var(--ink)', fontWeight: bold ? 700 : 500 }}>{value}</span>
    </div>
  )
}
