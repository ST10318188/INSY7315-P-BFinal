import { useState } from 'react'
import { tickets, equipment } from '../mockData'
import type { EquipmentStatus, MaintenanceTicket, TicketPriority, TicketStatus } from '../mockData'
import { AppBar, Card, PrimaryBtn, SecondaryBtn, Label, SectionTitle, Divider, Scrollable, StatusPill } from '../member/shared'

const TECH = 'Kagiso Sithole'

interface Props {
  equipmentStatus: Record<string, EquipmentStatus>
  returnEquipmentToService: (equipmentId: string) => void
}

type Tab = 'tickets' | 'equipment' | 'scan' | 'profile'
type TicketScreen = 'queue' | 'detail' | 'update' | 'repaired'

const REPAIR_STATUS_OPTIONS: TicketStatus[] = ['Open', 'In progress', 'Resolved']
const PART_OPTIONS = ['Drive belt', 'Motor brush', 'Pulley cable', 'Display unit', 'Resistance band', 'Bearing set', 'No parts required']

interface RepairRecord {
  ticketId: string
  newStatus: TicketStatus
  whatWasDone: string
  partsUsed: string[]
  dateRepaired: string
  returnToService: boolean
  savedAt: string
}

interface State {
  tab: Tab
  ticketScreen: TicketScreen
  selectedTicketId: string | null
  ticketStatuses: Record<string, TicketStatus>
  areaFilter: string
  repairRecords: Record<string, RepairRecord>
  // scan sub-screen
  scanScanned: boolean
}

export default function MaintenanceApp({ equipmentStatus, returnEquipmentToService }: Props) {
  const [state, setState] = useState<State>({
    tab: 'tickets',
    ticketScreen: 'queue',
    selectedTicketId: null,
    ticketStatuses: Object.fromEntries(tickets.map(t => [t.id, t.status])),
    areaFilter: 'All',
    repairRecords: {},
    scanScanned: false,
  })

  function patch(p: Partial<State>) { setState(s => ({ ...s, ...p })) }

  function startRepair(ticketId: string) {
    patch({
      ticketStatuses: { ...state.ticketStatuses, [ticketId]: 'In progress' },
      ticketScreen: 'update',
    })
  }

  function saveRepair(record: RepairRecord) {
    const { ticketId, returnToService, newStatus } = record
    const t = tickets.find(x => x.id === ticketId)!
    patch({
      ticketStatuses: { ...state.ticketStatuses, [ticketId]: newStatus },
      repairRecords: { ...state.repairRecords, [ticketId]: record },
      ticketScreen: 'repaired',
    })
    if (returnToService && newStatus === 'Resolved') {
      returnEquipmentToService(t.equipmentId)
    }
  }

  const TABS: { id: Tab; label: string; icon: string }[] = [
    { id: 'tickets',   label: 'Tickets',   icon: '◌' },
    { id: 'equipment', label: 'Equipment', icon: '◧' },
    { id: 'scan',      label: 'Scan',      icon: '⬡' },
    { id: 'profile',   label: 'Profile',   icon: '◉' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--chalk)' }}>
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>

        {/* ── Tickets tab ───────────────────────────────────────────────────── */}
        {state.tab === 'tickets' && state.ticketScreen === 'queue' && (
          <TicketQueue
            state={state}
            onSelectTicket={id => patch({ ticketScreen: 'detail', selectedTicketId: id })}
            onAreaFilter={a => patch({ areaFilter: a })}
          />
        )}
        {state.tab === 'tickets' && state.ticketScreen === 'detail' && state.selectedTicketId && (
          <TicketDetail
            ticket={tickets.find(t => t.id === state.selectedTicketId)!}
            state={state}
            equipmentStatus={equipmentStatus}
            onBack={() => patch({ ticketScreen: 'queue' })}
            onStartRepair={startRepair}
            onUpdate={() => patch({ ticketScreen: 'update' })}
          />
        )}
        {state.tab === 'tickets' && state.ticketScreen === 'update' && state.selectedTicketId && (
          <UpdateTicket
            ticket={tickets.find(t => t.id === state.selectedTicketId)!}
            state={state}
            onBack={() => patch({ ticketScreen: 'detail' })}
            onSave={saveRepair}
          />
        )}
        {state.tab === 'tickets' && state.ticketScreen === 'repaired' && state.selectedTicketId && (
          <RepairRecorded
            ticket={tickets.find(t => t.id === state.selectedTicketId)!}
            record={state.repairRecords[state.selectedTicketId]!}
            onDone={() => patch({ ticketScreen: 'queue' })}
          />
        )}

        {/* ── Equipment tab ─────────────────────────────────────────────────── */}
        {state.tab === 'equipment' && (
          <EquipmentList equipmentStatus={equipmentStatus} />
        )}

        {/* ── Scan tab ─────────────────────────────────────────────────────── */}
        {state.tab === 'scan' && (
          <ScanTab
            scanned={state.scanScanned}
            onScan={() => patch({ scanScanned: true })}
            onReport={() => {
              // Jump to update screen for MT-3081
              patch({ tab: 'tickets', ticketScreen: 'update', selectedTicketId: 'MT-3081', scanScanned: false })
            }}
          />
        )}

        {/* ── Profile tab ───────────────────────────────────────────────────── */}
        {state.tab === 'profile' && <MaintenanceProfile state={state} />}
      </div>

      {/* Tab bar */}
      <div style={{ background: 'var(--paper)', borderTop: '1px solid rgba(107,122,118,0.18)', display: 'flex', flexShrink: 0, paddingBottom: 6 }}>
        {TABS.map(item => {
          const active = state.tab === item.id
          const openCount = tickets.filter(t => state.ticketStatuses[t.id] !== 'Resolved').length
          return (
            <button
              key={item.id}
              onClick={() => patch({ tab: item.id, ticketScreen: 'queue' })}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '8px 4px 2px', background: 'transparent', border: 'none', cursor: 'pointer', position: 'relative' }}
            >
              <span style={{ fontSize: 18, color: active ? 'var(--court)' : 'var(--slate)', lineHeight: 1 }}>{item.icon}</span>
              <span style={{ fontFamily: 'Inter', fontSize: 10, fontWeight: active ? 600 : 400, color: active ? 'var(--court)' : 'var(--slate)' }}>
                {item.label}
              </span>
              {item.id === 'tickets' && openCount > 0 && (
                <div style={{ position: 'absolute', top: 4, right: '50%', transform: 'translateX(12px)', width: 16, height: 16, borderRadius: '50%', background: 'var(--flag)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontSize: 9, fontWeight: 700, color: '#fff' }}>
                  {openCount}
                </div>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ── Ticket queue ──────────────────────────────────────────────────────────────

type QueueTab = 'Open' | 'In progress' | 'Resolved'
const AREAS = ['All', 'Cardio', 'Weights floor']

function TicketQueue({ state, onSelectTicket, onAreaFilter }: {
  state: State
  onSelectTicket: (id: string) => void
  onAreaFilter: (a: string) => void
}) {
  const [tab, setTab] = useState<QueueTab>('Open')

  const filtered = tickets.filter(t => {
    const liveStatus = state.ticketStatuses[t.id]
    const matchTab = tab === 'Resolved' ? liveStatus === 'Resolved' : liveStatus === tab
    const matchArea = state.areaFilter === 'All' || t.zone === state.areaFilter
    return matchTab && matchArea
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ background: 'var(--pine)', paddingTop: 44, paddingBottom: 12, paddingLeft: 20, paddingRight: 20, flexShrink: 0 }}>
        <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 22, color: '#fff', letterSpacing: '0.12em', borderBottom: '1px solid rgba(255,255,255,0.35)', paddingBottom: 2, display: 'inline-block', marginBottom: 4 }}>
          EMERIS
        </div>
        <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>Maintenance — {TECH.split(' ')[0]}</div>
      </div>

      {/* Status tabs */}
      <div style={{ display: 'flex', background: 'var(--paper)', borderBottom: '1px solid rgba(107,122,118,0.13)', flexShrink: 0 }}>
        {(['Open', 'In progress', 'Resolved'] as QueueTab[]).map(t => {
          const count = tickets.filter(x => {
            const s = state.ticketStatuses[x.id]
            return t === 'Resolved' ? s === 'Resolved' : s === t
          }).length
          return (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                flex: 1,
                padding: '10px 4px',
                background: 'transparent',
                border: 'none',
                borderBottom: tab === t ? '2px solid var(--court)' : '2px solid transparent',
                fontFamily: 'Inter',
                fontSize: 12,
                fontWeight: tab === t ? 600 : 400,
                color: tab === t ? 'var(--court)' : 'var(--slate)',
                cursor: 'pointer',
              }}
            >
              {t} {count > 0 && <span style={{ fontFamily: 'Archivo', fontSize: 11, fontWeight: 700 }}>({count})</span>}
            </button>
          )
        })}
      </div>

      {/* Area filter chips */}
      <div style={{ display: 'flex', gap: 6, padding: '8px 16px', background: 'var(--chalk)', borderBottom: '1px solid rgba(107,122,118,0.1)', flexShrink: 0 }}>
        {AREAS.map(a => (
          <button
            key={a}
            onClick={() => onAreaFilter(a)}
            style={{
              padding: '4px 12px',
              borderRadius: 20,
              border: '1px solid',
              borderColor: state.areaFilter === a ? 'var(--court)' : 'rgba(107,122,118,0.25)',
              background: state.areaFilter === a ? 'var(--court)' : 'transparent',
              color: state.areaFilter === a ? '#fff' : 'var(--slate)',
              fontFamily: 'Inter',
              fontSize: 12,
              fontWeight: state.areaFilter === a ? 600 : 400,
              cursor: 'pointer',
            }}
          >
            {a}
          </button>
        ))}
      </div>

      <Scrollable style={{ padding: '12px 16px 24px' }}>
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', fontFamily: 'Inter', fontSize: 14, color: 'var(--slate)', padding: '48px 0' }}>
            No {tab.toLowerCase()} tickets{state.areaFilter !== 'All' ? ` in ${state.areaFilter}` : ''}
          </div>
        )}
        {filtered.map(t => {
          const liveStatus = state.ticketStatuses[t.id]
          return (
            <div
              key={t.id}
              onClick={() => onSelectTicket(t.id)}
              style={{
                background: 'var(--paper)',
                borderRadius: 12,
                padding: '13px 14px',
                marginBottom: 8,
                boxShadow: '0 1px 4px rgba(15,34,29,0.06), 0 0 0 1px rgba(107,122,118,0.1)',
                cursor: 'pointer',
                borderLeft: `3px solid ${t.priority === 'High' ? 'var(--flag)' : t.priority === 'Medium' ? 'var(--lane)' : 'rgba(107,122,118,0.3)'}`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                <div>
                  <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 15, color: 'var(--ink)' }}>{t.equipment}</div>
                  <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginTop: 1 }}>
                    {t.id} · {t.zone} · {t.reportedAt}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0, alignItems: 'center' }}>
                  <PriorityBadge priority={t.priority} />
                  <TicketStatusPill status={liveStatus} />
                </div>
              </div>
              <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {t.faultDescription}
              </div>
            </div>
          )
        })}
      </Scrollable>
    </div>
  )
}

// ── Ticket detail ─────────────────────────────────────────────────────────────

function TicketDetail({ ticket, state, equipmentStatus, onBack, onStartRepair, onUpdate }: {
  ticket: MaintenanceTicket
  state: State
  equipmentStatus: Record<string, EquipmentStatus>
  onBack: () => void
  onStartRepair: (id: string) => void
  onUpdate: () => void
}) {
  const liveStatus = state.ticketStatuses[ticket.id]
  const liveEquipStatus = equipmentStatus[ticket.equipmentId] ?? 'Out of service'
  const repairRecord = state.repairRecords[ticket.id]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar
        title={ticket.equipment}
        subtitle={`${ticket.id} · ${ticket.zone}`}
        onBack={onBack}
        pine={false}
        right={<PriorityBadge priority={ticket.priority} />}
      />
      <Scrollable style={{ padding: '16px 16px 32px' }}>

        {/* Status */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          <TicketStatusPill status={liveStatus} large />
          <EquipStatusTag status={liveEquipStatus} />
        </div>

        <Card style={{ marginBottom: 14 }}>
          <SectionTitle style={{ marginBottom: 10 }}>Report details</SectionTitle>
          <DRow label="Equipment" value={ticket.equipment} />
          <DRow label="Asset tag" value={ticket.equipmentId} />
          <DRow label="Location" value={ticket.zone} />
          <DRow label="Reported by" value={ticket.reportedBy} />
          <DRow label="Reported at" value={ticket.reportedAt} />
          <DRow label="Priority" value={ticket.priority} />
        </Card>

        <Card style={{ marginBottom: 20 }}>
          <Label style={{ marginBottom: 8 }}>Fault description</Label>
          <p style={{ fontFamily: 'Inter', fontSize: 14, color: 'var(--ink)', lineHeight: 1.55, margin: 0 }}>
            {ticket.faultDescription}
          </p>
        </Card>

        {repairRecord ? (
          <Card style={{ marginBottom: 14, background: 'rgba(27,77,66,0.05)', border: '1px solid rgba(27,77,66,0.18)' }}>
            <Label style={{ marginBottom: 10 }}>Repair record</Label>
            <DRow label="What was done" value={repairRecord.whatWasDone || '—'} />
            <DRow label="Parts used" value={repairRecord.partsUsed.join(', ') || 'None'} />
            <DRow label="Date repaired" value={repairRecord.dateRepaired || '—'} />
            <DRow label="Returned to service" value={repairRecord.returnToService ? 'Yes' : 'No'} />
          </Card>
        ) : liveStatus === 'Resolved' ? null : liveStatus === 'Open' ? (
          <PrimaryBtn onClick={() => onStartRepair(ticket.id)}>Start repair</PrimaryBtn>
        ) : (
          <PrimaryBtn onClick={onUpdate}>Update ticket</PrimaryBtn>
        )}
      </Scrollable>
    </div>
  )
}

// ── Update ticket ─────────────────────────────────────────────────────────────

function UpdateTicket({ ticket, state, onBack, onSave }: {
  ticket: MaintenanceTicket
  state: State
  onBack: () => void
  onSave: (r: RepairRecord) => void
}) {
  const liveStatus = state.ticketStatuses[ticket.id]
  const [newStatus, setNewStatus] = useState<TicketStatus>(liveStatus === 'Resolved' ? 'In progress' : liveStatus)
  const [whatDone, setWhatDone] = useState('')
  const [parts, setParts] = useState<string[]>([])
  const [dateRepaired, setDateRepaired] = useState('10 Aug 2026')
  const [returnToService, setReturnToService] = useState(false)

  const isRepaired = newStatus === 'Resolved'
  const canSave = whatDone.trim().length > 3

  function togglePart(p: string) {
    setParts(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p])
  }

  function submit() {
    const now = new Date().toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })
    onSave({
      ticketId: ticket.id,
      newStatus,
      whatWasDone: whatDone,
      partsUsed: parts,
      dateRepaired,
      returnToService: returnToService && isRepaired,
      savedAt: `10 Aug 2026 · ${now}`,
    })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar title="Update ticket" subtitle={`${ticket.id} · ${ticket.equipment}`} onBack={onBack} pine={false} />
      <Scrollable style={{ padding: '16px 16px 32px' }}>

        {/* Status chips */}
        <Card style={{ marginBottom: 14 }}>
          <Label style={{ marginBottom: 10 }}>Status</Label>
          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            {REPAIR_STATUS_OPTIONS.map(s => (
              <button
                key={s}
                onClick={() => { setNewStatus(s); if (s !== 'Resolved') setReturnToService(false) }}
                style={{
                  padding: '6px 14px',
                  borderRadius: 20,
                  border: '1px solid',
                  borderColor: newStatus === s ? statusColor(s) : 'rgba(107,122,118,0.25)',
                  background: newStatus === s ? `${statusColor(s)}15` : 'transparent',
                  color: newStatus === s ? statusColor(s) : 'var(--slate)',
                  fontFamily: 'Inter',
                  fontSize: 13,
                  fontWeight: newStatus === s ? 600 : 400,
                  cursor: 'pointer',
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </Card>

        {/* What was done */}
        <Card style={{ marginBottom: 14 }}>
          <Label style={{ marginBottom: 8 }}>What was done</Label>
          <textarea
            value={whatDone}
            onChange={e => setWhatDone(e.target.value)}
            placeholder="Describe the repair work carried out…"
            rows={4}
            style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid rgba(107,122,118,0.25)', fontFamily: 'Inter', fontSize: 14, color: 'var(--ink)', background: 'var(--chalk)', resize: 'none', outline: 'none', boxSizing: 'border-box' }}
          />
        </Card>

        {/* Parts used */}
        <Card style={{ marginBottom: 14 }}>
          <Label style={{ marginBottom: 10 }}>Parts used</Label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {PART_OPTIONS.map(p => {
              const active = parts.includes(p)
              return (
                <button
                  key={p}
                  onClick={() => togglePart(p)}
                  style={{
                    padding: '5px 12px',
                    borderRadius: 20,
                    border: '1px solid',
                    borderColor: active ? 'var(--court)' : 'rgba(107,122,118,0.25)',
                    background: active ? 'rgba(47,107,255,0.08)' : 'transparent',
                    color: active ? 'var(--court)' : 'var(--slate)',
                    fontFamily: 'Inter',
                    fontSize: 12,
                    fontWeight: active ? 600 : 400,
                    cursor: 'pointer',
                  }}
                >
                  {p}
                </button>
              )
            })}
          </div>
        </Card>

        {/* Date repaired */}
        {isRepaired && (
          <Card style={{ marginBottom: 14 }}>
            <Label style={{ marginBottom: 8 }}>Date repaired</Label>
            <input
              value={dateRepaired}
              onChange={e => setDateRepaired(e.target.value)}
              style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid rgba(107,122,118,0.25)', fontFamily: 'Inter', fontSize: 14, color: 'var(--ink)', background: 'var(--chalk)', outline: 'none', boxSizing: 'border-box' }}
            />
          </Card>
        )}

        {/* Return to service */}
        {isRepaired && (
          <button
            onClick={() => setReturnToService(r => !r)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '14px 16px',
              background: returnToService ? 'rgba(27,77,66,0.07)' : 'var(--paper)',
              border: `1.5px solid ${returnToService ? 'rgba(27,77,66,0.35)' : 'rgba(107,122,118,0.25)'}`,
              borderRadius: 12,
              cursor: 'pointer',
              marginBottom: 20,
              textAlign: 'left',
            }}
          >
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: 6,
                border: `2px solid ${returnToService ? 'var(--pine)' : 'rgba(107,122,118,0.35)'}`,
                background: returnToService ? 'var(--pine)' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontSize: 13,
                flexShrink: 0,
                transition: 'all 0.15s',
              }}
            >
              {returnToService ? '✓' : ''}
            </div>
            <div>
              <div style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: 14, color: 'var(--ink)' }}>
                Return this equipment to service
              </div>
              <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginTop: 2 }}>
                This will mark {ticket.equipment} as In service across the platform
              </div>
            </div>
          </button>
        )}

        <PrimaryBtn onClick={submit} disabled={!canSave}>
          Save repair record
        </PrimaryBtn>
      </Scrollable>
    </div>
  )
}

// ── Repair recorded ───────────────────────────────────────────────────────────

function RepairRecorded({ ticket, record, onDone }: {
  ticket: MaintenanceTicket
  record: RepairRecord
  onDone: () => void
}) {
  // Downtime: days from reported date to repair date
  const reportedMs = new Date(ticket.reportedDate).getTime()
  const repairedMs = new Date('2026-08-10').getTime()
  const downtimeDays = Math.round((repairedMs - reportedMs) / 86400000)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar title="Repair recorded" pine={false} />
      <Scrollable style={{ padding: '28px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'rgba(27,77,66,0.1)', border: '2px solid rgba(27,77,66,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, margin: '0 auto 16px' }}>
            ✓
          </div>
          <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 22, color: 'var(--ink)' }}>Repair recorded</div>
          <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--slate)', marginTop: 6 }}>
            {record.returnToService
              ? `${ticket.equipment} is now back in service`
              : 'Ticket status has been updated'}
          </div>
        </div>

        <Card style={{ marginBottom: 14 }}>
          <SectionTitle style={{ marginBottom: 12 }}>Summary</SectionTitle>
          <DRow label="Ticket" value={ticket.id} />
          <DRow label="Equipment" value={ticket.equipment} />
          <DRow label="Asset tag" value={ticket.equipmentId} />
          <DRow label="Repair time" value={record.savedAt} />
          <DRow label="Total downtime" value={`${downtimeDays} day${downtimeDays !== 1 ? 's' : ''}`} bold />
          <DRow label="Returned to service" value={record.returnToService ? 'Yes' : 'No'} color={record.returnToService ? 'var(--pine)' : 'var(--slate)'} />
          {record.partsUsed.length > 0 && (
            <DRow label="Parts used" value={record.partsUsed.join(', ')} />
          )}
        </Card>

        {record.returnToService && (
          <div style={{ background: 'rgba(27,77,66,0.08)', border: '1px solid rgba(27,77,66,0.22)', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <span style={{ fontSize: 18, flexShrink: 0 }}>✓</span>
            <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--pine)', fontWeight: 600, lineHeight: 1.5 }}>
              {ticket.equipment} has been returned to service. The out-of-service count has been updated across the platform.
            </div>
          </div>
        )}

        <PrimaryBtn onClick={onDone}>Back to ticket queue</PrimaryBtn>
      </Scrollable>
    </div>
  )
}

// ── Equipment list ────────────────────────────────────────────────────────────

function EquipmentList({ equipmentStatus }: { equipmentStatus: Record<string, EquipmentStatus> }) {
  const zones = ['All', ...Array.from(new Set(equipment.map(e => e.zone)))]
  const [zone, setZone] = useState('All')

  const filtered = equipment.filter(e => zone === 'All' || e.zone === zone)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar title="Equipment" subtitle={`${Object.values(equipmentStatus).filter(s => s === 'Out of service').length} out of service`} pine={false} />

      <div style={{ display: 'flex', gap: 6, padding: '8px 16px', background: 'var(--paper)', borderBottom: '1px solid rgba(107,122,118,0.12)', flexShrink: 0 }}>
        {zones.map(z => (
          <button
            key={z}
            onClick={() => setZone(z)}
            style={{
              padding: '4px 12px',
              borderRadius: 20,
              border: '1px solid',
              borderColor: zone === z ? 'var(--court)' : 'rgba(107,122,118,0.25)',
              background: zone === z ? 'var(--court)' : 'transparent',
              color: zone === z ? '#fff' : 'var(--slate)',
              fontFamily: 'Inter',
              fontSize: 12,
              fontWeight: zone === z ? 600 : 400,
              cursor: 'pointer',
            }}
          >
            {z}
          </button>
        ))}
      </div>

      <Scrollable style={{ padding: '12px 16px 24px' }}>
        {filtered.map(eq => {
          const liveStatus = equipmentStatus[eq.id] ?? eq.status
          const color = liveStatus === 'Out of service' ? 'var(--flag)' : liveStatus === 'Due service' ? 'var(--lane)' : 'var(--pine)'
          return (
            <div
              key={eq.id}
              style={{
                background: 'var(--paper)',
                borderRadius: 12,
                padding: '13px 14px',
                marginBottom: 8,
                boxShadow: '0 1px 4px rgba(15,34,29,0.06), 0 0 0 1px rgba(107,122,118,0.1)',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: color, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: 14, color: 'var(--ink)' }}>{eq.name}</div>
                <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginTop: 1 }}>{eq.id} · {eq.zone}</div>
              </div>
              <div style={{ fontFamily: 'Inter', fontSize: 12, fontWeight: 600, color }}>
                {liveStatus}
              </div>
            </div>
          )
        })}
      </Scrollable>
    </div>
  )
}

// ── Scan tab ──────────────────────────────────────────────────────────────────

function ScanTab({ scanned, onScan, onReport }: { scanned: boolean; onScan: () => void; onReport: () => void }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar title="Scan equipment tag" pine={false} />
      <Scrollable style={{ padding: '16px 16px 32px' }}>
        {/* Camera placeholder */}
        <div style={{ height: 220, background: 'var(--ink)', borderRadius: 16, marginBottom: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
          <div style={{ width: 150, height: 150, border: '2px solid rgba(255,255,255,0.4)', borderRadius: 8, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {['tl', 'tr', 'bl', 'br'].map(c => (
              <div key={c} style={{ position: 'absolute', width: 20, height: 20, borderColor: 'var(--court)', borderStyle: 'solid', borderWidth: 0, ...(c.includes('t') ? { top: -2, borderTopWidth: 3 } : { bottom: -2, borderBottomWidth: 3 }), ...(c.includes('l') ? { left: -2, borderLeftWidth: 3 } : { right: -2, borderRightWidth: 3 }), borderRadius: c === 'tl' ? '4px 0 0 0' : c === 'tr' ? '0 4px 0 0' : c === 'bl' ? '0 0 0 4px' : '0 0 4px 0' }} />
            ))}
            <span style={{ fontSize: 36, opacity: 0.3 }}>⬡</span>
          </div>
          <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'rgba(255,255,255,0.5)', marginTop: 14, textAlign: 'center' }}>
            Point camera at equipment QR tag
          </div>
        </div>

        {!scanned ? (
          <PrimaryBtn onClick={onScan}>Demo: scan Treadmill 4 tag</PrimaryBtn>
        ) : (
          <Card style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--flag)', flexShrink: 0 }} />
              <div>
                <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 15, color: 'var(--ink)' }}>Treadmill 4</div>
                <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)' }}>EQ-0142 · Cardio · Out of service</div>
              </div>
            </div>
            <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginBottom: 12, paddingLeft: 18 }}>
              Open ticket: MT-3081 (High, In progress)
            </div>
            <PrimaryBtn onClick={onReport}>Update repair for this equipment</PrimaryBtn>
          </Card>
        )}
      </Scrollable>
    </div>
  )
}

// ── Maintenance profile ───────────────────────────────────────────────────────

function MaintenanceProfile({ state }: { state: State }) {
  const resolvedCount = Object.values(state.ticketStatuses).filter(s => s === 'Resolved').length
  const openCount = Object.values(state.ticketStatuses).filter(s => s !== 'Resolved').length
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
            KS
          </div>
          <div>
            <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 18, color: '#fff' }}>{TECH}</div>
            <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>Maintenance Technician</div>
          </div>
        </div>
      </div>
      <Scrollable style={{ padding: '16px 16px 32px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
          <StatCard label="Open tickets" value={String(openCount)} color={openCount > 0 ? 'var(--flag)' : 'var(--ink)'} />
          <StatCard label="Resolved" value={String(resolvedCount)} color="var(--pine)" />
        </div>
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
            style={{ width: '100%', marginTop: 8, padding: '12px', background: 'transparent', border: 'none', fontFamily: 'Inter', fontSize: 14, fontWeight: 600, color: 'var(--flag)', cursor: 'pointer', textAlign: 'center' }}
          >
            Sign out
          </button>
        )}
      </Scrollable>
    </div>
  )
}

// ── Shared sub-components ─────────────────────────────────────────────────────

function PriorityBadge({ priority }: { priority: TicketPriority }) {
  const map = {
    High:   { bg: 'rgba(200,66,47,0.1)',   text: 'var(--flag)',  border: 'rgba(200,66,47,0.3)' },
    Medium: { bg: 'rgba(255,197,61,0.12)', text: 'var(--ink)',    border: 'rgba(255,197,61,0.4)' },
    Low:    { bg: 'rgba(107,122,118,0.1)', text: 'var(--slate)', border: 'rgba(107,122,118,0.25)' },
  }
  const c = map[priority]
  return (
    <div style={{ background: c.bg, border: `1px solid ${c.border}`, borderRadius: 20, padding: '2px 9px', fontFamily: 'Inter', fontSize: 11, fontWeight: 600, color: c.text, whiteSpace: 'nowrap' }}>
      {priority}
    </div>
  )
}

function TicketStatusPill({ status, large }: { status: TicketStatus; large?: boolean }) {
  const map: Record<TicketStatus, { bg: string; text: string; border: string }> = {
    'In progress': { bg: 'rgba(47,107,255,0.08)',  text: 'var(--court)', border: 'rgba(47,107,255,0.25)' },
    'Open':        { bg: 'rgba(200,66,47,0.08)',   text: 'var(--flag)',  border: 'rgba(200,66,47,0.25)' },
    'Resolved':    { bg: 'rgba(27,77,66,0.08)',    text: 'var(--pine)',  border: 'rgba(27,77,66,0.2)' },
  }
  const c = map[status]
  return (
    <div style={{ background: c.bg, border: `1px solid ${c.border}`, borderRadius: 20, padding: large ? '4px 12px' : '2px 9px', fontFamily: 'Inter', fontSize: large ? 13 : 11, fontWeight: 600, color: c.text, whiteSpace: 'nowrap' }}>
      {status}
    </div>
  )
}

function EquipStatusTag({ status }: { status: EquipmentStatus }) {
  const color = status === 'Out of service' ? 'var(--flag)' : status === 'Due service' ? '#7A5900' : 'var(--pine)'
  const bg = status === 'Out of service' ? 'rgba(200,66,47,0.08)' : status === 'Due service' ? 'rgba(255,197,61,0.1)' : 'rgba(27,77,66,0.08)'
  return (
    <div style={{ background: bg, borderRadius: 20, padding: '4px 12px', fontFamily: 'Inter', fontSize: 13, fontWeight: 600, color }}>
      {status}
    </div>
  )
}

function DRow({ label, value, bold, color }: { label: string; value: string; bold?: boolean; color?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '8px 0', borderBottom: '1px solid rgba(107,122,118,0.08)' }}>
      <span style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--slate)', marginRight: 8, flexShrink: 0 }}>{label}</span>
      <span style={{ fontFamily: 'Inter', fontSize: 13, color: color ?? 'var(--ink)', fontWeight: bold ? 700 : 500, textAlign: 'right' }}>{value}</span>
    </div>
  )
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ background: 'var(--paper)', borderRadius: 12, padding: '12px 14px', boxShadow: '0 1px 4px rgba(15,34,29,0.08), 0 0 0 1px rgba(107,122,118,0.12)' }}>
      <div style={{ fontFamily: 'Inter', fontSize: 11, fontWeight: 600, color: 'var(--slate)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>{label}</div>
      <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 28, color, lineHeight: 1 }}>{value}</div>
    </div>
  )
}

function statusColor(s: TicketStatus): string {
  if (s === 'Resolved') return 'var(--pine)'
  if (s === 'In progress') return 'var(--court)'
  return 'var(--flag)'
}
