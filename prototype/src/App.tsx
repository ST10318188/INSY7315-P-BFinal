import { useState } from 'react'
import type { Role, EquipmentStatus } from './mockData'
import {
  members, classes, equipment, tickets,
  facility, managementStats, signedInUsers,
  thaboBookings, thaboWaitlist,
} from './mockData'
import MemberApp from './member/MemberApp'
import TrainerApp from './trainer/TrainerApp'
import MaintenanceApp from './maintenance/MaintenanceApp'
import AdminApp from './admin/AdminApp'
import ScannerPanel from './surfaces/ScannerPanel'

const ROLES: Role[] = ['Member', 'Trainer', 'Maintenance', 'Administrator', 'Scanner']

// Shared state that crosses role boundaries
export interface SharedState {
  equipmentStatus: Record<string, EquipmentStatus>
}

export default function App() {
  const [role, setRole] = useState<Role>('Member')

  // ── Shared mutable state ────────────────────────────────────────────────
  const [equipmentStatus, setEquipmentStatus] = useState<Record<string, EquipmentStatus>>(
    () => Object.fromEntries(equipment.map(e => [e.id, e.status]))
  )

  function returnEquipmentToService(equipmentId: string) {
    setEquipmentStatus(s => ({ ...s, [equipmentId]: 'In service' }))
  }

  // Computed: live out-of-service count (used by Admin)
  const outOfServiceCount = Object.values(equipmentStatus).filter(s => s === 'Out of service').length

  const mockData = {
    members, classes, equipment, tickets,
    facility, managementStats, signedInUsers,
    thaboBookings, thaboWaitlist,
    equipmentStatus,
    outOfServiceCount,
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--chalk)', position: 'relative' }}>
      {/* ── Demo role switcher ─────────────────────────────────────────────── */}
      <div
        style={{
          position: 'fixed',
          top: 16,
          right: 16,
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: '#fff',
          border: '1.5px solid rgba(107,122,118,0.35)',
          borderRadius: 10,
          padding: '7px 12px',
          boxShadow: '0 2px 12px rgba(15,34,29,0.12)',
          fontFamily: 'Inter, sans-serif',
          fontSize: 12,
          color: 'var(--slate)',
        }}
      >
        <span style={{ fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--slate)' }}>
          Demo: view as
        </span>
        <div style={{ display: 'flex', gap: 4 }}>
          {ROLES.map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 12,
                fontWeight: role === r ? 600 : 400,
                padding: '4px 10px',
                borderRadius: 6,
                border: role === r ? '1.5px solid var(--court)' : '1.5px solid transparent',
                background: role === r ? 'var(--court)' : 'transparent',
                color: role === r ? '#fff' : 'var(--ink)',
                cursor: 'pointer',
                transition: 'all 0.15s',
                whiteSpace: 'nowrap',
              }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* ── Surface render ─────────────────────────────────────────────────── */}
      {role === 'Member' && (
        <PhoneFrame>
          <MemberApp equipmentStatus={equipmentStatus} />
        </PhoneFrame>
      )}
      {role === 'Trainer' && (
        <PhoneFrame>
          <TrainerApp />
        </PhoneFrame>
      )}
      {role === 'Maintenance' && (
        <PhoneFrame>
          <MaintenanceApp
            equipmentStatus={equipmentStatus}
            returnEquipmentToService={returnEquipmentToService}
          />
        </PhoneFrame>
      )}
      {role === 'Administrator' && (
        <AdminApp equipmentStatus={equipmentStatus} outOfServiceCount={outOfServiceCount} />
      )}
      {role === 'Scanner' && (
        <ScannerPanel data={mockData} />
      )}
    </div>
  )
}

// ── Phone frame wrapper ───────────────────────────────────────────────────────

function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 16px 32px',
      }}
    >
      <div
        style={{
          width: 390,
          height: 844,
          background: 'var(--chalk)',
          borderRadius: 44,
          boxShadow: '0 0 0 10px #1a1a1a, 0 0 0 12px #333, 0 24px 64px rgba(0,0,0,0.35)',
          overflow: 'hidden',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Notch */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 120,
            height: 30,
            background: '#1a1a1a',
            borderBottomLeftRadius: 18,
            borderBottomRightRadius: 18,
            zIndex: 20,
          }}
        />
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {children}
        </div>
      </div>
    </div>
  )
}
