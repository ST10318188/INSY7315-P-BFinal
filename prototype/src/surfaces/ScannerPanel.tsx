import { useState, useEffect } from 'react'
import type { MockData } from './types'

type ScanState = 'idle' | 'granted' | 'refused'

interface Demo {
  id: string
  name: string
  sub: string
  result: ScanState
}

const DEMOS: Demo[] = [
  { id: 'thabo', name: 'Thabo Dlamini', sub: 'Student · Active', result: 'granted' },
  { id: 'nomsa', name: 'Nomsa Khumalo', sub: 'Student · Suspended', result: 'refused' },
]

function getTime() {
  return new Date().toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })
}

export default function ScannerPanel({ data }: { data: MockData }) {
  const [scanState, setScanState] = useState<ScanState>('idle')
  const [scannedName, setScannedName] = useState('')
  const [entryTime, setEntryTime] = useState('')
  const [countdown, setCountdown] = useState(5)
  const [scanKey, setScanKey] = useState(0)
  const [clock, setClock] = useState(getTime)

  // Live clock
  useEffect(() => {
    const id = setInterval(() => setClock(getTime()), 15000)
    return () => clearInterval(id)
  }, [])

  // Auto-return to idle after 5s
  useEffect(() => {
    if (scanKey === 0) return
    setCountdown(5)
    const cid = setInterval(() => setCountdown(c => Math.max(0, c - 1)), 1000)
    const tid = setTimeout(() => setScanState('idle'), 5000)
    return () => { clearInterval(cid); clearTimeout(tid) }
  }, [scanKey])

  function trigger(demo: Demo) {
    setScannedName(demo.name)
    setEntryTime(new Date().toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
    setScanState(demo.result)
    setScanKey(k => k + 1)
  }

  const occ = data.facility.current
  const cap = data.facility.capacity
  const occPct = Math.round(occ / cap * 100)
  const nearCap = occ >= data.facility.alertThreshold
  const bg = scanState === 'refused' ? 'var(--flag)' : 'var(--pine)'

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'var(--ink)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px 28px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 1040,
          height: 560,
          display: 'flex',
          borderRadius: 16,
          overflow: 'hidden',
          boxShadow: '0 16px 56px rgba(0,0,0,0.55)',
        }}
      >
        {/* ── Left: state display ─────────────────────────────────────────── */}
        <div
          style={{
            flex: 1,
            background: bg,
            display: 'flex',
            flexDirection: 'column',
            transition: 'background 0.25s ease',
          }}
        >
          {/* Header bar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '20px 28px',
              borderBottom: '1px solid rgba(255,255,255,0.08)',
              flexShrink: 0,
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: 'Archivo, sans-serif',
                  fontWeight: 700,
                  fontSize: 20,
                  color: 'var(--paper)',
                  letterSpacing: '0.14em',
                  borderBottom: '1px solid rgba(255,255,255,0.3)',
                  paddingBottom: 2,
                  display: 'inline-block',
                }}
              >
                EMERIS
              </div>
              <div
                style={{
                  fontSize: 10,
                  color: 'rgba(255,255,255,0.4)',
                  fontFamily: 'Inter, sans-serif',
                  marginTop: 4,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                }}
              >
                Turnstile access terminal
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div
                style={{
                  fontFamily: 'Archivo, sans-serif',
                  fontWeight: 700,
                  fontSize: 28,
                  color: 'var(--paper)',
                  letterSpacing: '0.02em',
                  lineHeight: 1,
                }}
              >
                {clock}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: 'rgba(255,255,255,0.4)',
                  fontFamily: 'Inter, sans-serif',
                  marginTop: 4,
                }}
              >
                10 August 2026
              </div>
            </div>
          </div>

          {/* Central content */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '28px 56px',
              textAlign: 'center',
            }}
          >
            {scanState === 'idle' && <IdleView />}
            {scanState === 'granted' && (
              <GrantedView
                name={scannedName}
                entryTime={entryTime}
                occ={occ}
                cap={cap}
                occPct={occPct}
                nearCap={nearCap}
              />
            )}
            {scanState === 'refused' && <RefusedView />}
          </div>

          {/* Countdown bar */}
          {scanState !== 'idle' && (
            <div style={{ padding: '0 28px 22px', flexShrink: 0 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 7,
                }}
              >
                <span
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: 11,
                    color: 'rgba(255,255,255,0.35)',
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                  }}
                >
                  Returning to idle
                </span>
                <span
                  style={{
                    fontFamily: 'Archivo, sans-serif',
                    fontWeight: 700,
                    fontSize: 12,
                    color: 'rgba(255,255,255,0.45)',
                  }}
                >
                  {countdown}s
                </span>
              </div>
              <div
                style={{
                  height: 3,
                  borderRadius: 2,
                  background: 'rgba(255,255,255,0.1)',
                  overflow: 'hidden',
                }}
              >
                <div
                  key={scanKey}
                  style={{
                    height: '100%',
                    background: 'rgba(255,255,255,0.4)',
                    borderRadius: 2,
                    animation: 'scanner-countdown 5s linear forwards',
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* ── Right: demo panel ───────────────────────────────────────────── */}
        <div
          style={{
            width: 282,
            background: 'var(--ink)',
            display: 'flex',
            flexDirection: 'column',
            borderLeft: '1px solid rgba(255,255,255,0.05)',
          }}
        >
          {/* Panel header */}
          <div
            style={{
              padding: '20px 20px 14px',
              borderBottom: '1px solid rgba(255,255,255,0.05)',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                fontSize: 9,
                fontWeight: 700,
                fontFamily: 'Inter, sans-serif',
                color: 'rgba(255,255,255,0.28)',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
              }}
            >
              Simulate scan
            </div>
          </div>

          {/* Demo buttons */}
          <div
            style={{
              padding: '14px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              flex: 1,
            }}
          >
            {DEMOS.map(d => {
              const active = scanState === d.result && scannedName === d.name
              return (
                <button
                  key={d.id}
                  onClick={() => trigger(d)}
                  style={{
                    background: active ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.025)',
                    border: `1px solid ${active ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.06)'}`,
                    borderRadius: 10,
                    padding: '12px 14px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      flexShrink: 0,
                      marginTop: 5,
                      background: d.result === 'granted' ? 'var(--court)' : 'var(--flag)',
                    }}
                  />
                  <div>
                    <div
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 600,
                        fontSize: 14,
                        color: 'var(--paper)',
                      }}
                    >
                      {d.name}
                    </div>
                    <div
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: 11,
                        color: 'rgba(255,255,255,0.38)',
                        marginTop: 2,
                      }}
                    >
                      {d.sub}
                    </div>
                    <div
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: 11,
                        fontWeight: 600,
                        color: d.result === 'granted' ? 'var(--court)' : 'var(--flag)',
                        marginTop: 5,
                      }}
                    >
                      {d.result === 'granted' ? '→ Entry allowed' : '→ Entry refused'}
                    </div>
                  </div>
                </button>
              )
            })}

            {scanState !== 'idle' && (
              <button
                onClick={() => setScanState('idle')}
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: 10,
                  padding: '7px 14px',
                  cursor: 'pointer',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 12,
                  color: 'rgba(255,255,255,0.28)',
                  textAlign: 'center',
                  marginTop: 2,
                }}
              >
                Reset to idle
              </button>
            )}
          </div>

          {/* Live stats */}
          <div
            style={{
              borderTop: '1px solid rgba(255,255,255,0.05)',
              padding: '14px 18px 22px',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 8,
              }}
            >
              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: 'rgba(255,255,255,0.32)' }}>
                Occupancy
              </span>
              <span
                style={{
                  fontFamily: 'Archivo, sans-serif',
                  fontWeight: 700,
                  fontSize: 12,
                  color: nearCap ? 'var(--lane)' : 'rgba(255,255,255,0.52)',
                }}
              >
                {occ} / {cap}
              </span>
            </div>
            <div
              style={{
                height: 4,
                borderRadius: 2,
                background: 'rgba(255,255,255,0.06)',
                overflow: 'hidden',
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${occPct}%`,
                  borderRadius: 2,
                  background: nearCap ? 'var(--lane)' : 'var(--court)',
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: 'rgba(255,255,255,0.32)' }}>
                Check-ins today
              </span>
              <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 11, color: 'rgba(255,255,255,0.52)' }}>
                {data.managementStats.checkInsToday}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: 'rgba(255,255,255,0.32)' }}>
                Terminal status
              </span>
              <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 11, color: 'var(--court)' }}>
                Online
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── State views ───────────────────────────────────────────────────────────────

function IdleView() {
  return (
    <>
      <div style={{ position: 'relative', width: 112, height: 112, marginBottom: 28 }}>
        {[
          { top: 0, left: 0, borderTop: '3px solid rgba(255,255,255,0.65)', borderLeft: '3px solid rgba(255,255,255,0.65)', borderTopLeftRadius: 8 },
          { top: 0, right: 0, borderTop: '3px solid rgba(255,255,255,0.65)', borderRight: '3px solid rgba(255,255,255,0.65)', borderTopRightRadius: 8 },
          { bottom: 0, left: 0, borderBottom: '3px solid rgba(255,255,255,0.65)', borderLeft: '3px solid rgba(255,255,255,0.65)', borderBottomLeftRadius: 8 },
          { bottom: 0, right: 0, borderBottom: '3px solid rgba(255,255,255,0.65)', borderRight: '3px solid rgba(255,255,255,0.65)', borderBottomRightRadius: 8 },
        ].map((s, i) => (
          <div key={i} style={{ position: 'absolute', width: 22, height: 22, ...s }} />
        ))}
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'rgba(255,255,255,0.2)' }} />
        </div>
      </div>

      <div
        style={{
          fontFamily: 'Archivo, sans-serif',
          fontWeight: 700,
          fontSize: 30,
          color: 'var(--paper)',
          letterSpacing: '0.01em',
          marginBottom: 12,
          lineHeight: 1.2,
        }}
      >
        Scan your code to enter
      </div>
      <div
        style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: 15,
          color: 'rgba(255,255,255,0.45)',
          lineHeight: 1.65,
        }}
      >
        Hold your QR code or membership card<br />to the reader below
      </div>
    </>
  )
}

function GrantedView({
  name, entryTime, occ, cap, occPct, nearCap,
}: {
  name: string; entryTime: string; occ: number; cap: number; occPct: number; nearCap: boolean
}) {
  return (
    <>
      <div
        style={{
          width: 80, height: 80, borderRadius: '50%',
          background: 'rgba(255,255,255,0.12)',
          border: '2px solid rgba(255,255,255,0.28)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 20, fontSize: 36, color: 'var(--paper)', lineHeight: 1,
        }}
      >
        ✓
      </div>
      <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 700, fontSize: 11, color: 'rgba(255,255,255,0.55)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 10 }}>
        Entry granted
      </div>
      <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 700, fontSize: 30, color: 'var(--paper)', marginBottom: 6, lineHeight: 1.15 }}>
        {name}
      </div>
      <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 15, color: 'rgba(255,255,255,0.55)', marginBottom: 28 }}>
        Entry at {entryTime}
      </div>
      <div
        style={{
          width: '100%', maxWidth: 280,
          background: 'rgba(255,255,255,0.08)',
          borderRadius: 12, padding: '12px 18px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: 'rgba(255,255,255,0.45)' }}>Current occupancy</span>
          <span style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 700, fontSize: 13, color: nearCap ? 'var(--lane)' : 'var(--paper)' }}>
            {occ} / {cap}
          </span>
        </div>
        <div style={{ height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${occPct}%`, borderRadius: 2, background: nearCap ? 'var(--lane)' : 'var(--court)' }} />
        </div>
      </div>
    </>
  )
}

function RefusedView() {
  return (
    <>
      <div
        style={{
          width: 80, height: 80, borderRadius: '50%',
          background: 'rgba(255,255,255,0.1)',
          border: '2px solid rgba(255,255,255,0.22)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 20, fontSize: 36, color: 'var(--paper)', lineHeight: 1,
        }}
      >
        ✕
      </div>
      <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 700, fontSize: 11, color: 'rgba(255,255,255,0.55)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 10 }}>
        Entry refused
      </div>
      <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 700, fontSize: 28, color: 'var(--paper)', marginBottom: 12, lineHeight: 1.2 }}>
        Membership suspended
      </div>
      <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 15, color: 'rgba(255,255,255,0.65)', lineHeight: 1.65, maxWidth: 340 }}>
        Please see the gym office for assistance.
      </div>
    </>
  )
}
