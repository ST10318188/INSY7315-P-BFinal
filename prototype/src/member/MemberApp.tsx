import { useState } from 'react'
import { classes, workoutHistory, members } from '../mockData'
import type { WorkoutEntry, EquipmentStatus } from '../mockData'
import HomeTab from './HomeTab'
import ClassesTab from './ClassesTab'
import ScanTab from './ScanTab'
import ProgressTab from './ProgressTab'
import ProfileTab from './ProfileTab'

export type Tab = 'home' | 'classes' | 'scan' | 'progress' | 'profile'

// Per-tab screen identifiers
export type HomeScreen    = 'home' | 'occupancy'
export type ClassesScreen = 'list' | 'detail' | 'confirmed' | 'bookings'
export type ScanScreen    = 'scan' | 'granted' | 'refused' | 'equip-tag' | 'fault' | 'fault-done'
export type ProgressScreen = 'main' | 'log' | 'goals' | 'challenges' | 'challenge'
export type ProfileScreen = 'main' | 'membership'

// Mutable class data (tracks bookings)
export interface ClassState {
  booked: number
  capacity: number
}

export interface AppState {
  // Nav
  tab: Tab
  homeScreen: HomeScreen
  classesScreen: ClassesScreen
  selectedClassId: string | null
  scanScreen: ScanScreen
  progressScreen: ProgressScreen
  selectedChallengeId: string | null
  profileScreen: ProfileScreen

  // Data
  equipmentStatus: Record<string, EquipmentStatus>
  classStates: Record<string, ClassState>
  memberBookings: string[]
  memberWaitlist: Record<string, number>
  workouts: WorkoutEntry[]
  membershipStatus: 'Active' | 'Pending'
  renewalRef: string | null
  joinedChallenges: string[]
  faultTicketId: string | null
}

function buildInitialClassStates(): Record<string, ClassState> {
  const s: Record<string, ClassState> = {}
  for (const c of classes) {
    s[c.id] = { booked: c.booked, capacity: c.capacity }
  }
  return s
}

export default function MemberApp({ equipmentStatus }: { equipmentStatus: Record<string, EquipmentStatus> }) {
  const member = members.find(m => m.name === 'Thabo Dlamini')!

  const [state, setState] = useState<AppState>({
    tab: 'home',
    homeScreen: 'home',
    classesScreen: 'list',
    selectedClassId: null,
    scanScreen: 'scan',
    progressScreen: 'main',
    selectedChallengeId: null,
    profileScreen: 'main',

    equipmentStatus,
    classStates: buildInitialClassStates(),
    memberBookings: ['cls-3'],
    memberWaitlist: { 'cls-2': 3 },
    workouts: [...workoutHistory],
    membershipStatus: member.status as 'Active' | 'Pending',
    renewalRef: null,
    joinedChallenges: ['ch1'],
    faultTicketId: null,
  })

  function patch(partial: Partial<AppState>) {
    setState(s => ({ ...s, ...partial }))
  }

  // Sync equipmentStatus prop into state when it changes (cross-role repair)
  if (state.equipmentStatus !== equipmentStatus) {
    setState(s => ({ ...s, equipmentStatus }))
  }

  // Navigation helpers
  function switchTab(tab: Tab, options?: Partial<AppState>) {
    patch({ tab, ...options })
  }

  function goHome()       { patch({ homeScreen: 'home' }) }
  function goOccupancy()  { patch({ homeScreen: 'occupancy' }) }

  function goClassList()  { patch({ classesScreen: 'list', selectedClassId: null }) }
  function goClassDetail(id: string) { patch({ classesScreen: 'detail', selectedClassId: id }) }
  function goBookingConfirmed(id: string) { patch({ classesScreen: 'confirmed', selectedClassId: id }) }
  function goMyBookings() { patch({ classesScreen: 'bookings' }) }

  function bookClass(id: string) {
    patch({
      classStates: {
        ...state.classStates,
        [id]: { ...state.classStates[id], booked: state.classStates[id].booked + 1 },
      },
      memberBookings: [...state.memberBookings, id],
    })
    goBookingConfirmed(id)
  }

  function joinWaitlist(id: string) {
    const pos = Object.keys(state.memberWaitlist).length + 4
    patch({ memberWaitlist: { ...state.memberWaitlist, [id]: pos } })
    goBookingConfirmed(id)
  }

  function cancelBooking(id: string) {
    patch({
      classStates: {
        ...state.classStates,
        [id]: { ...state.classStates[id], booked: Math.max(0, state.classStates[id].booked - 1) },
      },
      memberBookings: state.memberBookings.filter(b => b !== id),
      memberWaitlist: Object.fromEntries(Object.entries(state.memberWaitlist).filter(([k]) => k !== id)),
    })
  }

  function goScan()       { patch({ scanScreen: 'scan' }) }
  function goGranted()    { patch({ scanScreen: 'granted' }) }
  function goRefused()    { patch({ scanScreen: 'refused' }) }
  function goEquipTag()   { patch({ scanScreen: 'equip-tag' }) }
  function goFaultForm()  { patch({ scanScreen: 'fault' }) }
  function submitFault()  { patch({ scanScreen: 'fault-done', faultTicketId: 'MT-3082' }) }

  function goProgressMain()  { patch({ progressScreen: 'main' }) }
  function goLogWorkout()    { patch({ progressScreen: 'log' }) }
  function goGoals()         { patch({ progressScreen: 'goals' }) }
  function goChallenges()    { patch({ progressScreen: 'challenges' }) }
  function goChallengeDetail(id: string) { patch({ progressScreen: 'challenge', selectedChallengeId: id }) }

  function saveWorkout(w: WorkoutEntry) {
    patch({ workouts: [w, ...state.workouts], progressScreen: 'main' })
  }

  function joinChallenge(id: string) {
    if (!state.joinedChallenges.includes(id)) {
      patch({ joinedChallenges: [...state.joinedChallenges, id] })
    }
  }

  function goProfileMain()  { patch({ profileScreen: 'main' }) }
  function goMembership()   { patch({ profileScreen: 'membership' }) }

  function requestRenewal() {
    const ref = 'REN-' + Math.floor(Math.random() * 9000 + 1000)
    patch({ membershipStatus: 'Pending', renewalRef: ref })
  }

  const TAB_ITEMS: { id: Tab; label: string; icon: string }[] = [
    { id: 'home',     label: 'Home',     icon: '⌂' },
    { id: 'classes',  label: 'Classes',  icon: '◈' },
    { id: 'scan',     label: 'Scan',     icon: '⬡' },
    { id: 'progress', label: 'Progress', icon: '▲' },
    { id: 'profile',  label: 'Profile',  icon: '◉' },
  ]

  const tabProps = { state, member }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--chalk)' }}>
      {/* Screen area */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {state.tab === 'home' && (
          <HomeTab
            {...tabProps}
            onOccupancy={goOccupancy}
            onBack={goHome}
            onScanEnter={() => switchTab('scan', { scanScreen: 'scan' })}
            onLogWorkout={() => switchTab('progress', { progressScreen: 'log' })}
          />
        )}
        {state.tab === 'classes' && (
          <ClassesTab
            {...tabProps}
            onClassDetail={goClassDetail}
            onBack={goClassList}
            onBookingConfirmed={goBookingConfirmed}
            onMyBookings={goMyBookings}
            onBackFromBookings={goClassList}
            bookClass={bookClass}
            joinWaitlist={joinWaitlist}
            cancelBooking={cancelBooking}
          />
        )}
        {state.tab === 'scan' && (
          <ScanTab
            {...tabProps}
            onGranted={goGranted}
            onRefused={goRefused}
            onBack={goScan}
            onEquipTag={goEquipTag}
            onFaultForm={goFaultForm}
            onSubmitFault={submitFault}
            onRenewal={() => { patch({ tab: 'profile', profileScreen: 'membership' }) }}
          />
        )}
        {state.tab === 'progress' && (
          <ProgressTab
            {...tabProps}
            onLog={goLogWorkout}
            onGoals={goGoals}
            onChallenges={goChallenges}
            onChallengeDetail={goChallengeDetail}
            onBack={goProgressMain}
            onBackFromChallenge={goChallenges}
            saveWorkout={saveWorkout}
            joinChallenge={joinChallenge}
          />
        )}
        {state.tab === 'profile' && (
          <ProfileTab
            {...tabProps}
            onMembership={goMembership}
            onBack={goProfileMain}
            requestRenewal={requestRenewal}
          />
        )}
      </div>

      {/* Tab bar */}
      <div
        style={{
          background: 'var(--paper)',
          borderTop: '1px solid rgba(107,122,118,0.18)',
          display: 'flex',
          flexShrink: 0,
          paddingBottom: 6,
        }}
      >
        {TAB_ITEMS.map(item => {
          const active = state.tab === item.id
          return (
            <button
              key={item.id}
              onClick={() => switchTab(item.id)}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 2,
                padding: '8px 4px 2px',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              {/* Scan tab gets a pill */}
              {item.id === 'scan' ? (
                <div
                  style={{
                    width: 44,
                    height: 28,
                    borderRadius: 14,
                    background: active ? 'var(--court)' : 'var(--ink)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 14,
                    color: '#fff',
                    marginTop: -10,
                    boxShadow: '0 2px 8px rgba(15,34,29,0.25)',
                  }}
                >
                  {item.icon}
                </div>
              ) : (
                <span style={{ fontSize: 18, color: active ? 'var(--court)' : 'var(--slate)', lineHeight: 1 }}>
                  {item.icon}
                </span>
              )}
              <span
                style={{
                  fontFamily: 'Inter',
                  fontSize: 10,
                  fontWeight: active ? 600 : 400,
                  color: active ? 'var(--court)' : 'var(--slate)',
                }}
              >
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
