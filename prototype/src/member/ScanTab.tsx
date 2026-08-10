import { useState, useEffect } from 'react'
import type { AppState } from './MemberApp'
import type { Member } from '../mockData'
import { facility } from '../mockData'
import {
  AppBar, Card, PrimaryBtn, SecondaryBtn, GhostBtn,
  Label, SectionTitle, StatusPill, Scrollable,
} from './shared'

interface Props {
  state: AppState
  member: Member
  onGranted: () => void
  onRefused: () => void
  onBack: () => void
  onEquipTag: () => void
  onFaultForm: () => void
  onSubmitFault: () => void
  onRenewal: () => void
}

export default function ScanTab(props: Props) {
  const { state } = props
  if (state.scanScreen === 'granted')    return <AccessGranted {...props} />
  if (state.scanScreen === 'refused')    return <AccessRefused {...props} />
  if (state.scanScreen === 'equip-tag') return <EquipmentTagScan {...props} />
  if (state.scanScreen === 'fault')     return <ReportFault {...props} />
  if (state.scanScreen === 'fault-done') return <FaultConfirmed {...props} />
  return <ScanScreen {...props} />
}

// ── QR scan screen ────────────────────────────────────────────────────────────

function ScanScreen({ member, state, onGranted, onRefused, onEquipTag }: Props) {
  const [seconds, setSeconds] = useState(30)

  useEffect(() => {
    if (seconds <= 0) return
    const t = setTimeout(() => setSeconds(s => s - 1), 1000)
    return () => clearTimeout(t)
  }, [seconds])

  function regenerate() { setSeconds(30) }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div
        style={{
          background: 'var(--pine)',
          paddingTop: 44,
          paddingBottom: 14,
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
          }}
        >
          EMERIS
        </div>
        <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 4 }}>
          Member access
        </div>
      </div>

      <Scrollable style={{ padding: '16px 16px 24px' }}>

        {/* QR card */}
        <Card style={{ marginBottom: 14, textAlign: 'center', padding: '20px 16px' }}>
          <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--slate)', marginBottom: 16 }}>
            Hold this code to the scanner at the turnstile
          </div>

          {/* QR code visual */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
            <QRCodeVisual expired={seconds === 0} />
          </div>

          {/* Member identity */}
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 17, color: 'var(--ink)' }}>
              {member.name}
            </div>
            <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--slate)', marginTop: 2 }}>
              {member.id} · {member.type}
            </div>
            <div style={{ marginTop: 8 }}>
              <StatusPill status={state.membershipStatus} />
            </div>
          </div>

          {/* Countdown */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: seconds === 0 ? 'rgba(200,66,47,0.08)' : seconds <= 10 ? 'rgba(255,197,61,0.1)' : 'rgba(47,107,255,0.07)',
              border: `1px solid ${seconds === 0 ? 'rgba(200,66,47,0.3)' : seconds <= 10 ? 'rgba(255,197,61,0.35)' : 'rgba(47,107,255,0.2)'}`,
              borderRadius: 20,
              padding: '5px 14px',
              fontFamily: 'Inter',
              fontSize: 13,
              fontWeight: 600,
              color: seconds === 0 ? 'var(--flag)' : seconds <= 10 ? '#7A5900' : 'var(--court)',
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: seconds === 0 ? 'var(--flag)' : seconds <= 10 ? 'var(--lane)' : 'var(--court)',
              }}
            />
            {seconds === 0 ? 'Code expired' : `Valid for ${seconds}s`}
          </div>

          <div style={{ marginTop: 16 }}>
            <button
              onClick={regenerate}
              style={{
                background: 'transparent',
                border: '1px solid rgba(107,122,118,0.25)',
                borderRadius: 10,
                padding: '9px 20px',
                fontFamily: 'Inter',
                fontSize: 14,
                fontWeight: 600,
                color: 'var(--ink)',
                cursor: 'pointer',
              }}
            >
              Generate a new code
            </button>
          </div>
        </Card>

        {/* Demo simulation buttons */}
        <SectionTitle>Demo — simulate scan result</SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
          <SimButton label="Access granted" color="var(--pine)" onClick={onGranted} />
          <SimButton label="Access refused" color="var(--flag)" onClick={onRefused} />
        </div>

        {/* Scan equipment tag */}
        <SectionTitle>Equipment</SectionTitle>
        <button
          onClick={onEquipTag}
          style={{
            width: '100%',
            background: 'var(--paper)',
            border: '1px solid rgba(107,122,118,0.2)',
            borderRadius: 12,
            padding: '14px 16px',
            textAlign: 'left',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            boxShadow: '0 1px 4px rgba(15,34,29,0.06)',
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              background: 'rgba(107,122,118,0.1)',
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 20,
              flexShrink: 0,
            }}
          >
            ⬡
          </div>
          <div>
            <div style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: 14, color: 'var(--ink)' }}>
              Scan equipment tag
            </div>
            <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginTop: 2 }}>
              Report a fault on any equipment
            </div>
          </div>
        </button>
      </Scrollable>
    </div>
  )
}

// ── Access granted ────────────────────────────────────────────────────────────

function AccessGranted({ member, state, onBack }: Props) {
  const pct = Math.round(facility.current / facility.capacity * 100)
  const now = new Date()
  const time = now.toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--pine)' }}>
      <div style={{ paddingTop: 44, paddingLeft: 16, flexShrink: 0 }}>
        <button
          onClick={onBack}
          style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.7)', fontSize: 22, cursor: 'pointer', padding: '8px 4px' }}
        >
          ‹
        </button>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 24px 40px', textAlign: 'center' }}>
        <div
          style={{
            width: 100,
            height: 100,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.15)',
            border: '2px solid rgba(255,255,255,0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 48,
            color: '#fff',
            marginBottom: 24,
          }}
        >
          ✓
        </div>

        <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 28, color: '#fff', letterSpacing: '0.04em', marginBottom: 6 }}>
          ENTRY GRANTED
        </div>
        <div style={{ fontFamily: 'Inter', fontSize: 17, color: 'rgba(255,255,255,0.85)', marginBottom: 32 }}>
          Welcome back, {member.name.split(' ')[0]}
        </div>

        <Card style={{ width: '100%', background: 'rgba(255,255,255,0.08)', boxShadow: 'none', border: '1px solid rgba(255,255,255,0.12)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <GrantedStat label="Entry time" value={time} />
            <GrantedStat label="Access point" value="Main gate" />
            <GrantedStat label="Occupancy" value={`${pct}%`} />
          </div>
        </Card>
      </div>
    </div>
  )
}

function GrantedStat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontFamily: 'Inter', fontSize: 10, fontWeight: 600, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>
        {label}
      </div>
      <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 17, color: '#fff' }}>
        {value}
      </div>
    </div>
  )
}

// ── Access refused ────────────────────────────────────────────────────────────

function AccessRefused({ onBack, onRenewal }: Props) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#1A0A08' }}>
      <div style={{ paddingTop: 44, paddingLeft: 16, flexShrink: 0 }}>
        <button
          onClick={onBack}
          style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.5)', fontSize: 22, cursor: 'pointer', padding: '8px 4px' }}
        >
          ‹
        </button>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 24px 40px', textAlign: 'center' }}>
        <div
          style={{
            width: 100,
            height: 100,
            borderRadius: '50%',
            background: 'rgba(200,66,47,0.15)',
            border: '2px solid rgba(200,66,47,0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 48,
            color: 'var(--flag)',
            marginBottom: 24,
          }}
        >
          ✕
        </div>

        <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 28, color: 'var(--flag)', letterSpacing: '0.04em', marginBottom: 12 }}>
          ENTRY REFUSED
        </div>

        <div
          style={{
            background: 'rgba(200,66,47,0.12)',
            border: '1px solid rgba(200,66,47,0.3)',
            borderRadius: 12,
            padding: '16px 20px',
            marginBottom: 28,
            width: '100%',
          }}
        >
          <div style={{ fontFamily: 'Inter', fontSize: 14, color: 'rgba(255,255,255,0.85)', lineHeight: 1.5 }}>
            Your membership expired on <strong>31 Jul 2026</strong>.
            Please renew to access the facility.
          </div>
        </div>

        <button
          onClick={onRenewal}
          style={{
            width: '100%',
            padding: '14px 16px',
            background: 'var(--court)',
            border: 'none',
            borderRadius: 10,
            fontFamily: 'Inter',
            fontSize: 15,
            fontWeight: 600,
            color: '#fff',
            cursor: 'pointer',
          }}
        >
          Request a renewal
        </button>
      </div>
    </div>
  )
}

// ── Equipment tag scan ────────────────────────────────────────────────────────

function EquipmentTagScan({ onBack, onFaultForm }: Props) {
  const [scanned, setScanned] = useState(false)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar title="Scan equipment tag" onBack={onBack} pine={false} />
      <Scrollable style={{ padding: '16px 16px 32px' }}>

        {/* Camera placeholder */}
        <div
          style={{
            height: 240,
            background: 'var(--ink)',
            borderRadius: 16,
            marginBottom: 16,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Camera viewfinder graphic */}
          <div
            style={{
              width: 150,
              height: 150,
              border: '2px solid rgba(255,255,255,0.6)',
              borderRadius: 8,
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Corner marks */}
            {['tl', 'tr', 'bl', 'br'].map(corner => (
              <div
                key={corner}
                style={{
                  position: 'absolute',
                  width: 20,
                  height: 20,
                  borderColor: 'var(--court)',
                  borderStyle: 'solid',
                  borderWidth: 0,
                  ...(corner.includes('t') ? { top: -2, borderTopWidth: 3 } : { bottom: -2, borderBottomWidth: 3 }),
                  ...(corner.includes('l') ? { left: -2, borderLeftWidth: 3 } : { right: -2, borderRightWidth: 3 }),
                  borderRadius: corner === 'tl' ? '4px 0 0 0' : corner === 'tr' ? '0 4px 0 0' : corner === 'bl' ? '0 0 0 4px' : '0 0 4px 0',
                }}
              />
            ))}
            <span style={{ fontSize: 36, opacity: 0.4 }}>⬡</span>
          </div>
          <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'rgba(255,255,255,0.5)', marginTop: 14, textAlign: 'center' }}>
            Point camera at equipment QR tag
          </div>
        </div>

        {/* Demo: simulate a scan of Treadmill 4 */}
        {!scanned ? (
          <PrimaryBtn onClick={() => setScanned(true)}>
            Demo: scan Treadmill 4 tag
          </PrimaryBtn>
        ) : (
          <Card style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--flag)', flexShrink: 0 }} />
              <div>
                <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 15, color: 'var(--ink)' }}>
                  Treadmill 4
                </div>
                <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)' }}>
                  EQ-0142 · Cardio · Out of service
                </div>
              </div>
            </div>
            <PrimaryBtn onClick={onFaultForm}>
              Report a fault for this equipment
            </PrimaryBtn>
          </Card>
        )}
      </Scrollable>
    </div>
  )
}

// ── Report a fault ────────────────────────────────────────────────────────────

const FAULT_TYPES = ['Broken / not working', 'Unusual noise', 'Safety concern', 'Needs cleaning', 'Display fault', 'Other']

function ReportFault({ onBack, onSubmitFault }: Props) {
  const [faultTypes, setFaultTypes] = useState<string[]>([])
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function toggleType(t: string) {
    setFaultTypes(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])
  }

  function submit() {
    setSubmitting(true)
    setTimeout(() => {
      onSubmitFault()
    }, 800)
  }

  const canSubmit = faultTypes.length > 0 && description.trim().length > 3

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar title="Report a fault" onBack={onBack} pine={false} />
      <Scrollable style={{ padding: '16px 16px 32px' }}>

        {/* Pre-filled from tag */}
        <Card style={{ marginBottom: 14 }}>
          <Label style={{ marginBottom: 10 }}>Equipment details</Label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <ReadonlyField label="Name" value="Treadmill 4" />
            <ReadonlyField label="Asset tag" value="EQ-0142" />
            <ReadonlyField label="Location" value="Cardio" />
            <ReadonlyField label="Status" value="Out of service" />
          </div>
        </Card>

        {/* Fault type chips */}
        <Card style={{ marginBottom: 14 }}>
          <Label style={{ marginBottom: 10 }}>Fault type</Label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {FAULT_TYPES.map(t => {
              const active = faultTypes.includes(t)
              return (
                <button
                  key={t}
                  onClick={() => toggleType(t)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 20,
                    border: '1px solid',
                    borderColor: active ? 'var(--court)' : 'rgba(107,122,118,0.25)',
                    background: active ? 'rgba(47,107,255,0.08)' : 'transparent',
                    color: active ? 'var(--court)' : 'var(--slate)',
                    fontFamily: 'Inter',
                    fontSize: 13,
                    fontWeight: active ? 600 : 400,
                    cursor: 'pointer',
                  }}
                >
                  {t}
                </button>
              )
            })}
          </div>
        </Card>

        {/* Description */}
        <Card style={{ marginBottom: 14 }}>
          <Label style={{ marginBottom: 8 }}>Description</Label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Describe the fault in detail…"
            rows={4}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 8,
              border: '1px solid rgba(107,122,118,0.25)',
              fontFamily: 'Inter',
              fontSize: 14,
              color: 'var(--ink)',
              background: 'var(--chalk)',
              resize: 'none',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </Card>

        {/* Photo placeholder */}
        <Card style={{ marginBottom: 20 }}>
          <Label style={{ marginBottom: 8 }}>Photo (optional)</Label>
          <div
            style={{
              height: 80,
              background: 'rgba(107,122,118,0.06)',
              border: '1.5px dashed rgba(107,122,118,0.3)',
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'Inter',
              fontSize: 13,
              color: 'var(--slate)',
              cursor: 'pointer',
            }}
          >
            + Attach a photo
          </div>
        </Card>

        <PrimaryBtn onClick={submit} disabled={!canSubmit || submitting}>
          {submitting ? 'Submitting…' : 'Submit fault report'}
        </PrimaryBtn>
      </Scrollable>
    </div>
  )
}

// ── Fault confirmed ───────────────────────────────────────────────────────────

function FaultConfirmed({ state, onBack }: Props) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar title="Report submitted" onBack={onBack} pine={false} />
      <Scrollable style={{ padding: '32px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              background: 'rgba(27,77,66,0.1)',
              border: '2px solid rgba(27,77,66,0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 32,
              margin: '0 auto 16px',
            }}
          >
            ✓
          </div>
          <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 22, color: 'var(--ink)' }}>
            Fault report submitted
          </div>
          <div style={{ fontFamily: 'Inter', fontSize: 14, color: 'var(--slate)', marginTop: 6 }}>
            The maintenance team has been notified
          </div>
        </div>

        <Card style={{ marginBottom: 20 }}>
          <Label style={{ marginBottom: 12 }}>Report details</Label>
          <Row label="Ticket reference" value={state.faultTicketId ?? 'MT-3082'} bold />
          <Row label="Equipment" value="Treadmill 4" />
          <Row label="Asset tag" value="EQ-0142" />
          <Row label="Location" value="Cardio" />
          <Row label="Status" value="Open" />
          <Row label="Reported at" value="10 Aug · now" />
        </Card>

        <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--slate)', textAlign: 'center', lineHeight: 1.5 }}>
          You can track this ticket under maintenance updates. Thank you for helping keep the gym safe.
        </div>
      </Scrollable>
    </div>
  )
}

// ── Shared sub-components ─────────────────────────────────────────────────────

function QRCodeVisual({ expired }: { expired: boolean }) {
  // 21x21 QR-like pixel grid (visual placeholder)
  const pattern: number[] = [
    1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1,0,0,
    1,0,0,0,0,0,1,0,0,1,0,1,1,0,0,0,0,0,1,0,0,
    1,0,1,1,1,0,1,0,1,0,1,0,1,0,1,1,1,0,1,0,0,
    1,0,1,1,1,0,1,0,0,1,1,1,1,0,1,1,1,0,1,0,0,
    1,0,1,1,1,0,1,0,1,0,0,0,1,0,1,1,1,0,1,0,0,
    1,0,0,0,0,0,1,0,1,1,0,1,1,0,0,0,0,0,1,0,0,
    1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1,0,0,
    0,0,0,0,0,0,0,0,1,1,0,1,0,0,0,0,0,0,0,0,0,
    1,0,1,1,0,1,1,1,0,0,1,0,1,1,0,1,1,1,0,1,0,
    0,1,0,1,1,0,0,0,1,1,0,1,0,1,1,0,0,1,1,0,0,
    1,1,0,0,1,0,1,1,0,1,1,0,1,0,1,1,0,0,1,0,0,
    0,0,1,0,0,1,0,0,1,0,0,1,0,1,0,0,1,0,0,1,0,
    1,0,1,1,1,0,1,1,0,0,1,0,1,1,0,1,1,1,0,0,0,
    0,0,0,0,0,0,0,1,1,1,0,1,0,0,1,1,0,1,0,1,0,
    1,1,1,1,1,1,1,0,1,0,1,0,1,0,1,0,0,0,1,0,0,
    1,0,0,0,0,0,1,0,0,1,1,1,0,1,0,1,1,0,0,1,0,
    1,0,1,1,1,0,1,0,1,0,0,0,1,0,1,0,1,1,1,0,0,
    1,0,1,1,1,0,1,1,0,1,0,1,1,1,0,1,0,0,1,0,0,
    1,0,1,1,1,0,1,0,1,1,1,0,0,0,1,0,1,1,0,1,0,
    1,0,0,0,0,0,1,0,0,0,1,1,0,1,0,0,1,0,1,0,0,
    1,1,1,1,1,1,1,0,1,0,0,0,1,0,1,0,0,1,0,1,0,
  ]

  const size = 7
  const cols = 21

  return (
    <div
      style={{
        padding: 12,
        background: expired ? 'rgba(200,66,47,0.06)' : '#fff',
        borderRadius: 8,
        border: `1px solid ${expired ? 'rgba(200,66,47,0.25)' : 'rgba(107,122,118,0.15)'}`,
        display: 'inline-block',
        opacity: expired ? 0.5 : 1,
        filter: expired ? 'blur(1px)' : 'none',
        transition: 'all 0.3s',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, ${size}px)`,
          gap: 0,
        }}
      >
        {pattern.map((bit, i) => (
          <div
            key={i}
            style={{ width: size, height: size, background: bit ? 'var(--ink)' : 'transparent' }}
          />
        ))}
      </div>
    </div>
  )
}

function SimButton({ label, color, onClick }: { label: string; color: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '11px 12px',
        background: `${color}15`,
        border: `1px solid ${color}40`,
        borderRadius: 10,
        cursor: 'pointer',
        fontFamily: 'Inter',
        fontSize: 13,
        fontWeight: 600,
        color,
        textAlign: 'center',
      }}
    >
      {label}
    </button>
  )
}

function ReadonlyField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontFamily: 'Inter', fontSize: 11, fontWeight: 600, color: 'var(--slate)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 3 }}>
        {label}
      </div>
      <div style={{ fontFamily: 'Inter', fontSize: 14, color: 'var(--ink)', fontWeight: 500 }}>
        {value}
      </div>
    </div>
  )
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(107,122,118,0.08)' }}>
      <span style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--slate)' }}>{label}</span>
      <span style={{ fontFamily: 'Inter', fontSize: 13, color: bold ? 'var(--court)' : 'var(--ink)', fontWeight: bold ? 700 : 500 }}>{value}</span>
    </div>
  )
}
