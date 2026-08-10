import { useState } from 'react'
import type { AppState } from './MemberApp'
import type { Member, WorkoutEntry, Exercise } from '../mockData'
import { fitnessGoals, challenges, weeklySessionData } from '../mockData'
import {
  AppBar, Card, PrimaryBtn, SecondaryBtn, GhostBtn,
  SectionTitle, Label, Divider, Scrollable, BarChart,
} from './shared'

interface Props {
  state: AppState
  member: Member
  onLog: () => void
  onGoals: () => void
  onChallenges: () => void
  onChallengeDetail: (id: string) => void
  onBack: () => void
  onBackFromChallenge: () => void
  saveWorkout: (w: WorkoutEntry) => void
  joinChallenge: (id: string) => void
}

export default function ProgressTab(props: Props) {
  const { state } = props
  if (state.progressScreen === 'log')       return <LogWorkout {...props} />
  if (state.progressScreen === 'goals')     return <FitnessGoals {...props} />
  if (state.progressScreen === 'challenges') return <Challenges {...props} />
  if (state.progressScreen === 'challenge' && state.selectedChallengeId) {
    return <ChallengeDetail {...props} challengeId={state.selectedChallengeId} />
  }
  return <ProgressMain {...props} />
}

// ── Progress main ─────────────────────────────────────────────────────────────

function ProgressMain({ state, onLog, onGoals, onChallenges }: Props) {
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
            marginBottom: 4,
          }}
        >
          EMERIS
        </div>
        <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>
          Your progress
        </div>
      </div>

      <Scrollable style={{ padding: '16px 16px 24px' }}>

        {/* Quick stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
          <StatCard label="Workouts logged" value={String(state.workouts.length)} sub="all time" />
          <StatCard label="This week" value={String(weeklySessionData[weeklySessionData.length - 1].sessions)} sub="sessions" />
        </div>

        {/* Sessions per week chart */}
        <Card style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <Label>Sessions per week</Label>
            <GhostBtn onClick={onGoals} style={{ fontSize: 12 }}>
              Goals →
            </GhostBtn>
          </div>
          <BarChart
            data={weeklySessionData}
            valueKey="sessions"
            labelKey="week"
            height={80}
            accent="var(--court)"
            highlight={weeklySessionData.length - 1}
          />
        </Card>

        {/* Log a workout CTA */}
        <PrimaryBtn onClick={onLog} style={{ marginBottom: 16 }}>
          + Log a workout
        </PrimaryBtn>

        {/* Challenges */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <SectionTitle style={{ margin: 0 }}>Challenges</SectionTitle>
          <GhostBtn onClick={onChallenges} style={{ fontSize: 12 }}>All →</GhostBtn>
        </div>
        {challenges.slice(0, 2).map(ch => (
          <Card
            key={ch.id}
            style={{ marginBottom: 8, cursor: 'pointer' }}
            onClick={onChallenges}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1, marginRight: 10 }}>
                <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 15, color: 'var(--ink)' }}>
                  {ch.name}
                </div>
                <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginTop: 2 }}>
                  Closes {ch.closes} · {ch.participants} participants
                </div>
              </div>
              {state.joinedChallenges.includes(ch.id) && (
                <div style={{ background: 'rgba(27,77,66,0.08)', border: '1px solid rgba(27,77,66,0.2)', borderRadius: 20, padding: '2px 8px', fontFamily: 'Inter', fontSize: 11, fontWeight: 600, color: 'var(--pine)', whiteSpace: 'nowrap', flexShrink: 0 }}>
                  Joined
                </div>
              )}
            </div>
          </Card>
        ))}

        {/* Workout history */}
        <SectionTitle style={{ marginTop: 20 }}>Recent workouts</SectionTitle>
        {state.workouts.map(w => (
          <WorkoutCard key={w.id} workout={w} />
        ))}
      </Scrollable>
    </div>
  )
}

// ── Log workout ───────────────────────────────────────────────────────────────

const WORKOUT_TYPES = ['Strength', 'Cardio', 'HIIT', 'Yoga', 'Flexibility', 'Sport']

interface ExerciseDraft {
  name: string
  sets: string
  reps: string
  weight: string
}

function LogWorkout({ onBack, saveWorkout }: Props) {
  const today = '10 Aug 2026'
  const [type, setType] = useState('')
  const [exercises, setExercises] = useState<ExerciseDraft[]>([{ name: '', sets: '3', reps: '10', weight: '0' }])
  const [notes, setNotes] = useState('')
  const [saved, setSaved] = useState(false)

  function addExercise() {
    setExercises(prev => [...prev, { name: '', sets: '3', reps: '10', weight: '0' }])
  }

  function updateExercise(i: number, field: keyof ExerciseDraft, value: string) {
    setExercises(prev => prev.map((ex, idx) => idx === i ? { ...ex, [field]: value } : ex))
  }

  function removeExercise(i: number) {
    setExercises(prev => prev.filter((_, idx) => idx !== i))
  }

  function save() {
    const id = 'w-' + Date.now()
    const parsed: Exercise[] = exercises
      .filter(e => e.name.trim())
      .map(e => ({
        name: e.name,
        sets: parseInt(e.sets) || 1,
        reps: parseInt(e.reps) || 1,
        weight: parseFloat(e.weight) || 0,
      }))
    const entry: WorkoutEntry = {
      id,
      date: today,
      type: type || 'Strength',
      exercises: parsed,
      notes,
    }
    setSaved(true)
    setTimeout(() => saveWorkout(entry), 500)
  }

  const canSave = type && exercises.some(e => e.name.trim())

  if (saved) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', alignItems: 'center', justifyContent: 'center', padding: '0 24px', background: 'var(--chalk)' }}>
        <div style={{ fontSize: 52, marginBottom: 16 }}>✓</div>
        <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 22, color: 'var(--ink)', textAlign: 'center' }}>
          Workout saved!
        </div>
        <div style={{ fontFamily: 'Inter', fontSize: 14, color: 'var(--slate)', marginTop: 8, textAlign: 'center' }}>
          Adding to your progress…
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar title="Log a workout" subtitle={today} onBack={onBack} pine={false} />
      <Scrollable style={{ padding: '16px 16px 32px' }}>

        {/* Type chips */}
        <Card style={{ marginBottom: 14 }}>
          <Label style={{ marginBottom: 10 }}>Workout type</Label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {WORKOUT_TYPES.map(t => (
              <button
                key={t}
                onClick={() => setType(t)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 20,
                  border: '1px solid',
                  borderColor: type === t ? 'var(--court)' : 'rgba(107,122,118,0.25)',
                  background: type === t ? 'var(--court)' : 'transparent',
                  color: type === t ? '#fff' : 'var(--slate)',
                  fontFamily: 'Inter',
                  fontSize: 13,
                  fontWeight: type === t ? 600 : 400,
                  cursor: 'pointer',
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </Card>

        {/* Exercises */}
        <SectionTitle>Exercises</SectionTitle>
        {exercises.map((ex, i) => (
          <Card key={i} style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <input
                value={ex.name}
                onChange={e => updateExercise(i, 'name', e.target.value)}
                placeholder="Exercise name"
                style={inputStyle}
              />
              {exercises.length > 1 && (
                <button
                  onClick={() => removeExercise(i)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--flag)', cursor: 'pointer', fontSize: 18, padding: '0 4px', flexShrink: 0 }}
                >
                  ×
                </button>
              )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
              <MiniField label="Sets" value={ex.sets} onChange={v => updateExercise(i, 'sets', v)} />
              <MiniField label="Reps" value={ex.reps} onChange={v => updateExercise(i, 'reps', v)} />
              <MiniField label="kg" value={ex.weight} onChange={v => updateExercise(i, 'weight', v)} />
            </div>
          </Card>
        ))}

        <button
          onClick={addExercise}
          style={{
            width: '100%',
            padding: '11px',
            background: 'transparent',
            border: '1.5px dashed rgba(107,122,118,0.3)',
            borderRadius: 10,
            fontFamily: 'Inter',
            fontSize: 14,
            fontWeight: 600,
            color: 'var(--court)',
            cursor: 'pointer',
            marginBottom: 14,
          }}
        >
          + Add exercise
        </button>

        {/* Notes */}
        <Card style={{ marginBottom: 20 }}>
          <Label style={{ marginBottom: 8 }}>Notes</Label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="How did the session go? Any PRs?"
            rows={3}
            style={{ ...inputStyle, resize: 'none', height: 'auto' }}
          />
        </Card>

        <PrimaryBtn onClick={save} disabled={!canSave}>
          Save workout
        </PrimaryBtn>
      </Scrollable>
    </div>
  )
}

// ── Fitness goals ─────────────────────────────────────────────────────────────

function FitnessGoals({ onBack, state }: Props) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar title="Fitness goals" onBack={onBack} pine={false} />
      <Scrollable style={{ padding: '16px 16px 32px' }}>

        {fitnessGoals.map(g => {
          const pct = Math.min(100, Math.round(g.current / g.target * 100))
          return (
            <Card key={g.id} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div>
                  <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 15, color: 'var(--ink)' }}>
                    {g.name}
                  </div>
                  <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginTop: 2 }}>
                    Target: {g.target} {g.unit}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 22, color: pct >= 100 ? 'var(--pine)' : 'var(--court)' }}>
                    {g.current}
                  </div>
                  <div style={{ fontFamily: 'Inter', fontSize: 11, color: 'var(--slate)' }}>
                    / {g.target} {g.unit}
                  </div>
                </div>
              </div>
              <div style={{ height: 7, background: 'rgba(107,122,118,0.13)', borderRadius: 4, overflow: 'hidden', marginBottom: 4 }}>
                <div
                  style={{
                    height: '100%',
                    width: `${pct}%`,
                    background: pct >= 100 ? 'var(--pine)' : 'var(--court)',
                    borderRadius: 4,
                    transition: 'width 0.4s ease',
                  }}
                />
              </div>
              <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)' }}>
                {pct}% of goal {pct >= 100 ? '✓' : ''}
              </div>
            </Card>
          )
        })}

        {/* Sessions chart */}
        <SectionTitle style={{ marginTop: 16 }}>Sessions per week</SectionTitle>
        <Card>
          <BarChart
            data={weeklySessionData}
            valueKey="sessions"
            labelKey="week"
            height={100}
            accent="var(--court)"
            highlight={weeklySessionData.length - 1}
          />
          <div style={{ fontFamily: 'Inter', fontSize: 11, color: 'var(--slate)', marginTop: 8, textAlign: 'center' }}>
            Yellow = current week
          </div>
        </Card>
      </Scrollable>
    </div>
  )
}

// ── Challenges ────────────────────────────────────────────────────────────────

function Challenges({ state, onBack, onChallengeDetail, joinChallenge }: Props) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar title="Challenges" onBack={onBack} pine={false} />
      <Scrollable style={{ padding: '16px 16px 32px' }}>
        {challenges.map(ch => {
          const joined = state.joinedChallenges.includes(ch.id)
          return (
            <Card
              key={ch.id}
              style={{ marginBottom: 12, cursor: 'pointer' }}
              onClick={() => onChallengeDetail(ch.id)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 17, color: 'var(--ink)', flex: 1, marginRight: 8 }}>
                  {ch.name}
                </div>
                {joined && (
                  <div style={{ background: 'rgba(27,77,66,0.08)', border: '1px solid rgba(27,77,66,0.2)', borderRadius: 20, padding: '2px 9px', fontFamily: 'Inter', fontSize: 11, fontWeight: 600, color: 'var(--pine)', flexShrink: 0 }}>
                    Joined
                  </div>
                )}
              </div>
              <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--slate)', marginBottom: 10, lineHeight: 1.45 }}>
                {ch.description}
              </div>
              <Divider style={{ marginBottom: 10 }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)' }}>
                  Closes {ch.closes} · {ch.participants} participants
                </div>
                {!joined && (
                  <button
                    onClick={e => { e.stopPropagation(); joinChallenge(ch.id) }}
                    style={{
                      background: 'var(--court)',
                      border: 'none',
                      borderRadius: 8,
                      padding: '5px 14px',
                      fontFamily: 'Inter',
                      fontSize: 13,
                      fontWeight: 600,
                      color: '#fff',
                      cursor: 'pointer',
                    }}
                  >
                    Join
                  </button>
                )}
              </div>
            </Card>
          )
        })}
      </Scrollable>
    </div>
  )
}

// ── Challenge detail ──────────────────────────────────────────────────────────

function ChallengeDetail({ state, onBackFromChallenge, joinChallenge, challengeId }: Props & { challengeId: string }) {
  const ch = challenges.find(c => c.id === challengeId)!
  const joined = state.joinedChallenges.includes(ch.id)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppBar title={ch.name} onBack={onBackFromChallenge} pine={false} />
      <Scrollable style={{ padding: '16px 16px 32px' }}>

        <Card style={{ marginBottom: 14 }}>
          <div style={{ fontFamily: 'Inter', fontSize: 14, color: 'var(--ink)', lineHeight: 1.55, marginBottom: 12 }}>
            {ch.description}
          </div>
          <Divider style={{ marginBottom: 10 }} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <MetaItem label="Closes" value={ch.closes} />
            <MetaItem label="Participants" value={String(ch.participants)} />
          </div>
        </Card>

        <Card style={{ marginBottom: 14 }}>
          <Label style={{ marginBottom: 10 }}>Rules</Label>
          <p style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--ink)', lineHeight: 1.6, margin: 0 }}>
            {ch.rules}
          </p>
        </Card>

        <SectionTitle>Leaderboard</SectionTitle>
        <Card style={{ marginBottom: 20 }}>
          {ch.leaderboard.map((entry, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                borderBottom: i < ch.leaderboard.length - 1 ? '1px solid rgba(107,122,118,0.08)' : 'none',
                background: entry.me ? 'rgba(47,107,255,0.04)' : 'transparent',
                margin: entry.me ? '0 -16px' : '0',
                padding: entry.me ? '9px 16px' : '9px 0',
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: i === 0 ? '#FFD700' : i === 1 ? '#C0C0C0' : i === 2 ? '#CD7F32' : 'rgba(107,122,118,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'Archivo',
                  fontWeight: 700,
                  fontSize: 12,
                  color: i < 3 ? 'var(--ink)' : 'var(--slate)',
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </div>
              <div style={{ flex: 1 }}>
                <span style={{ fontFamily: 'Inter', fontWeight: entry.me ? 700 : 500, fontSize: 14, color: entry.me ? 'var(--court)' : 'var(--ink)' }}>
                  {entry.name}
                </span>
                {entry.me && <span style={{ fontFamily: 'Inter', fontSize: 11, color: 'var(--court)', marginLeft: 6 }}>You</span>}
              </div>
              <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 15, color: 'var(--ink)' }}>
                {entry.score}
              </div>
            </div>
          ))}
        </Card>

        {joined ? (
          <div
            style={{
              background: 'rgba(27,77,66,0.08)',
              border: '1px solid rgba(27,77,66,0.2)',
              borderRadius: 10,
              padding: '13px 16px',
              textAlign: 'center',
              fontFamily: 'Inter',
              fontSize: 15,
              fontWeight: 600,
              color: 'var(--pine)',
            }}
          >
            ✓ You have joined this challenge
          </div>
        ) : (
          <PrimaryBtn onClick={() => joinChallenge(ch.id)}>
            Join this challenge
          </PrimaryBtn>
        )}
      </Scrollable>
    </div>
  )
}

// ── Shared sub-components ─────────────────────────────────────────────────────

function StatCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div style={{ background: 'var(--paper)', borderRadius: 12, padding: '12px 14px', boxShadow: '0 1px 4px rgba(15,34,29,0.08), 0 0 0 1px rgba(107,122,118,0.12)' }}>
      <Label style={{ marginBottom: 4 }}>{label}</Label>
      <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 28, color: 'var(--ink)', lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginTop: 2 }}>{sub}</div>
    </div>
  )
}

function WorkoutCard({ workout }: { workout: WorkoutEntry }) {
  return (
    <Card style={{ marginBottom: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
        <div>
          <div style={{ fontFamily: 'Archivo', fontWeight: 700, fontSize: 15, color: 'var(--ink)' }}>
            {workout.type}
          </div>
          <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginTop: 1 }}>
            {workout.date}
          </div>
        </div>
        <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)' }}>
          {workout.exercises.length} exercises
        </div>
      </div>
      {workout.exercises.slice(0, 2).map((ex, i) => (
        <div key={i} style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginTop: 2 }}>
          {ex.name}{ex.weight > 0 ? ` · ${ex.sets}×${ex.reps} @ ${ex.weight}kg` : ` · ${ex.sets}×${ex.reps}`}
        </div>
      ))}
      {workout.exercises.length > 2 && (
        <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginTop: 2 }}>
          +{workout.exercises.length - 2} more
        </div>
      )}
      {workout.notes && (
        <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--slate)', marginTop: 6, fontStyle: 'italic' }}>
          "{workout.notes}"
        </div>
      )}
    </Card>
  )
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontFamily: 'Inter', fontSize: 11, fontWeight: 600, color: 'var(--slate)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 2 }}>
        {label}
      </div>
      <div style={{ fontFamily: 'Inter', fontSize: 14, color: 'var(--ink)', fontWeight: 500 }}>
        {value}
      </div>
    </div>
  )
}

function MiniField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <div style={{ fontFamily: 'Inter', fontSize: 10, fontWeight: 600, color: 'var(--slate)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>
        {label}
      </div>
      <input
        type="number"
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
          width: '100%',
          padding: '7px 8px',
          borderRadius: 7,
          border: '1px solid rgba(107,122,118,0.25)',
          fontFamily: 'Inter',
          fontSize: 14,
          color: 'var(--ink)',
          background: 'var(--chalk)',
          outline: 'none',
          boxSizing: 'border-box',
          textAlign: 'center',
        }}
      />
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: 8,
  border: '1px solid rgba(107,122,118,0.25)',
  fontFamily: 'Inter',
  fontSize: 14,
  color: 'var(--ink)',
  background: 'var(--chalk)',
  outline: 'none',
  boxSizing: 'border-box',
}
