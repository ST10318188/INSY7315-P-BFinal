import { useState, useEffect } from "react"
import {
  members,
  classes,
  facility,
  managementStats,
  signedInUsers,
} from "../mockData"
import type { MemberStatus, MemberType, EquipmentStatus } from "../mockData"
import Dashboard from "./Dashboard"
import Members from "./Members"
import Renewals from "./Renewals"
import Occupancy from "./Occupancy"
import Announcements from "./Announcements"

// ── Exported types used by section components ─────────────────────────────────

export type Breakpoint = "mobile" | "tablet" | "desktop"

export interface HistoryEntry {
  date: string
  change: string
  administrator: string
  reason: string
}

export interface RenewalRequest {
  id: string
  memberId: string
  name: string
  type: MemberType
  requestDate: string
  currentExpiry: string | null
  membershipType: string
}

export interface SentAnnouncement {
  id: string
  title: string
  audience: string
  sentAt: string
  recipients: number
}

// ── Responsive hook ───────────────────────────────────────────────────────────

function useBreakpoint(): Breakpoint {
  const get = (): Breakpoint => {
    const w = window.innerWidth
    if (w <= 480) return "mobile"
    if (w <= 900) return "tablet"
    return "desktop"
  }
  const [bp, setBp] = useState<Breakpoint>(get)
  useEffect(() => {
    const h = () => setBp(get())
    window.addEventListener("resize", h)
    return () => window.removeEventListener("resize", h)
  }, [])
  return bp
}

// ── Nav config ────────────────────────────────────────────────────────────────

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: "▦" },
  { id: "members", label: "Members", icon: "⊡" },
  { id: "renewals", label: "Renewals", icon: "↻" },
  { id: "classes", label: "Classes", icon: "◈" },
  { id: "instructors", label: "Instructors", icon: "◎" },
  { id: "occupancy", label: "Occupancy", icon: "⬡" },
  { id: "equipment", label: "Equipment", icon: "⚙" },
  { id: "tickets", label: "Tickets", icon: "◌" },
  { id: "announcements", label: "Announcements", icon: "▷" },
  { id: "reports", label: "Reports", icon: "▤" },
  { id: "access-logs", label: "Access logs", icon: "☰" },
  { id: "roles", label: "Roles", icon: "◑" },
  { id: "settings", label: "Settings", icon: "✦" },
] as const

type NavId = (typeof NAV)[number]["id"]

const PLACEHOLDER_SECTIONS: NavId[] = [
  "classes",
  "instructors",
  "equipment",
  "tickets",
  "reports",
  "access-logs",
  "roles",
  "settings",
]

// ── Initial data ──────────────────────────────────────────────────────────────

const ADMIN = signedInUsers.Administrator

const INITIAL_STATUSES: Record<string, MemberStatus> = Object.fromEntries(
  members.map((m) => [m.id, m.status])
)

const INITIAL_EXPIRIES: Record<string, string | undefined> = Object.fromEntries(
  members.map((m) => [m.id, m.expires])
)

const INITIAL_HISTORIES: Record<string, HistoryEntry[]> = {
  "2024118834": [
    {
      date: "1 Feb 2024",
      change: "Activated",
      administrator: ADMIN,
      reason: "New student registration",
    },
  ],
  "2023094412": [
    {
      date: "1 Sep 2023",
      change: "Activated",
      administrator: ADMIN,
      reason: "New student registration",
    },
    {
      date: "15 Mar 2026",
      change: "Suspended",
      administrator: ADMIN,
      reason: "Payment overdue",
    },
  ],
  "40219": [
    {
      date: "15 Jan 2022",
      change: "Activated",
      administrator: ADMIN,
      reason: "Staff registration",
    },
    {
      date: "15 Jan 2023",
      change: "Renewed",
      administrator: ADMIN,
      reason: "Annual renewal",
    },
    {
      date: "15 Jan 2024",
      change: "Renewed",
      administrator: ADMIN,
      reason: "Annual renewal",
    },
    {
      date: "15 Jan 2025",
      change: "Renewed",
      administrator: ADMIN,
      reason: "Annual renewal",
    },
  ],
  "2025007731": [
    {
      date: "3 Feb 2025",
      change: "Registered",
      administrator: ADMIN,
      reason: "New student registration",
    },
  ],
  "2024076650": [
    {
      date: "1 Mar 2024",
      change: "Activated",
      administrator: ADMIN,
      reason: "New student registration",
    },
  ],
}

const INITIAL_RENEWALS: RenewalRequest[] = [
  {
    id: "REN-2841",
    memberId: "2025007731",
    name: "Liam Mbeki",
    type: "Student",
    requestDate: "10 Aug 2026",
    currentExpiry: null,
    membershipType: "Student Annual",
  },
  {
    id: "REN-2838",
    memberId: "2024076650",
    name: "Priya Naidoo",
    type: "Student",
    requestDate: "9 Aug 2026",
    currentExpiry: "15 Aug 2026",
    membershipType: "Student Annual",
  },
]

const INITIAL_ANNOUNCEMENTS: SentAnnouncement[] = [
  {
    id: "ann-1",
    title: "Gym closed 9 Aug — public holiday",
    audience: "All members",
    sentAt: "7 Aug 2026",
    recipients: 1284,
  },
  {
    id: "ann-2",
    title: "New Yoga class added — Wednesday 17:00",
    audience: "All members",
    sentAt: "4 Aug 2026",
    recipients: 1284,
  },
  {
    id: "ann-3",
    title: "Reminder: renewal for August expiries",
    audience: "Students",
    sentAt: "1 Aug 2026",
    recipients: 847,
  },
]

// ── Admin state ───────────────────────────────────────────────────────────────

interface AdminState {
  activeSection: NavId
  drawerOpen: boolean
  selectedMemberId: string | null
  memberStatuses: Record<string, MemberStatus>
  memberExpiries: Record<string, string | undefined>
  statusHistories: Record<string, HistoryEntry[]>
  renewalQueue: RenewalRequest[]
  occupancyThreshold: number
  sentAnnouncements: SentAnnouncement[]
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function nowStr() {
  return new Date().toLocaleString("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function yearFromNow() {
  const d = new Date()
  d.setFullYear(d.getFullYear() + 1)
  return d.toLocaleDateString("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

// ── Main component ────────────────────────────────────────────────────────────

export default function AdminApp({
  equipmentStatus: _equipmentStatus,
  outOfServiceCount,
}: {
  equipmentStatus: Record<string, EquipmentStatus>
  outOfServiceCount: number
}) {
  const bp = useBreakpoint()

  const [state, setState] = useState<AdminState>({
    activeSection: "dashboard",
    drawerOpen: false,
    selectedMemberId: null,
    memberStatuses: { ...INITIAL_STATUSES },
    memberExpiries: { ...INITIAL_EXPIRIES },
    statusHistories: JSON.parse(JSON.stringify(INITIAL_HISTORIES)),
    renewalQueue: [...INITIAL_RENEWALS],
    occupancyThreshold: facility.alertThreshold,
    sentAnnouncements: [...INITIAL_ANNOUNCEMENTS],
  })

  function patch(p: Partial<AdminState>) {
    setState((s) => ({ ...s, ...p }))
  }

  function nav(section: NavId) {
    patch({ activeSection: section, drawerOpen: false, selectedMemberId: null })
  }

  function addHistory(memberId: string, entry: HistoryEntry) {
    return {
      ...state.statusHistories,
      [memberId]: [...(state.statusHistories[memberId] || []), entry],
    }
  }

  function suspendMember(memberId: string, reason: string) {
    patch({
      memberStatuses: { ...state.memberStatuses, [memberId]: "Suspended" },
      statusHistories: addHistory(memberId, {
        date: nowStr(),
        change: "Suspended",
        administrator: ADMIN,
        reason,
      }),
    })
  }

  function reactivateMember(memberId: string) {
    patch({
      memberStatuses: { ...state.memberStatuses, [memberId]: "Active" },
      statusHistories: addHistory(memberId, {
        date: nowStr(),
        change: "Reactivated",
        administrator: ADMIN,
        reason: "Manual reactivation",
      }),
    })
  }

  function extendMember(memberId: string) {
    const newExpiry = yearFromNow()
    patch({
      memberExpiries: { ...state.memberExpiries, [memberId]: newExpiry },
      statusHistories: addHistory(memberId, {
        date: nowStr(),
        change: "Extended",
        administrator: ADMIN,
        reason: `Expiry extended to ${newExpiry}`,
      }),
    })
  }

  function approveRenewal(reqId: string) {
    const req = state.renewalQueue.find((r) => r.id === reqId)
    if (!req) return
    const newExpiry = yearFromNow()
    setState((s) => ({
      ...s,
      renewalQueue: s.renewalQueue.filter((r) => r.id !== reqId),
      memberStatuses: { ...s.memberStatuses, [req.memberId]: "Active" },
      memberExpiries: { ...s.memberExpiries, [req.memberId]: newExpiry },
      statusHistories: {
        ...s.statusHistories,
        [req.memberId]: [
          ...(s.statusHistories[req.memberId] || []),
          {
            date: nowStr(),
            change: "Renewed",
            administrator: ADMIN,
            reason: `Renewal approved, expires ${newExpiry}`,
          },
        ],
      },
    }))
  }

  function declineRenewal(reqId: string) {
    patch({ renewalQueue: state.renewalQueue.filter((r) => r.id !== reqId) })
  }

  function saveThreshold(t: number) {
    patch({ occupancyThreshold: t })
  }

  function sendAnnouncement(ann: SentAnnouncement) {
    patch({ sentAnnouncements: [ann, ...state.sentAnnouncements] })
  }

  // ── Sidebar ─────────────────────────────────────────────────────────────────

  const sidebarWidth =
    bp === "desktop" ? 220 : bp === "tablet" ? 64 : 260
  const iconOnly = bp === "tablet"

  const SidebarContent = (
    <div
      style={{
        width: sidebarWidth,
        minWidth: sidebarWidth,
        background: "var(--pine)",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflowY: "auto",
        overflowX: "hidden",
        flexShrink: 0,
      }}
    >
      {/* Wordmark */}
      <div
        style={{
          padding: iconOnly ? "18px 0" : "18px 16px",
          display: "flex",
          alignItems: "center",
          gap: 10,
          justifyContent: iconOnly ? "center" : "flex-start",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: 9,
            background: "var(--court)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <span
            style={{
              color: "#fff",
              fontFamily: "Archivo, sans-serif",
              fontWeight: 700,
              fontSize: 15,
            }}
          >
            E
          </span>
        </div>
        {!iconOnly && (
          <span
            style={{
              fontFamily: "Archivo, sans-serif",
              fontWeight: 700,
              fontSize: 17,
              color: "#fff",
              letterSpacing: "-0.01em",
            }}
          >
            Emeris
          </span>
        )}
      </div>

      {/* Admin info */}
      {!iconOnly && (
        <div
          style={{
            padding: "12px 16px 10px",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              fontSize: 9,
              color: "rgba(255,255,255,0.45)",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              marginBottom: 2,
            }}
          >
            Administrator
          </div>
          <div
            style={{
              fontSize: 12,
              color: "rgba(255,255,255,0.8)",
              fontWeight: 500,
            }}
          >
            {ADMIN}
          </div>
        </div>
      )}

      {/* Nav items */}
      <nav style={{ flex: 1, padding: "6px 0", overflowY: "auto" }}>
        {NAV.map((item) => {
          const active = state.activeSection === item.id
          return (
            <button
              key={item.id}
              onClick={() => nav(item.id)}
              title={iconOnly ? item.label : undefined}
              style={{
                display: "flex",
                alignItems: "center",
                gap: iconOnly ? 0 : 10,
                width: "100%",
                padding: iconOnly ? "11px 0" : "10px 16px",
                justifyContent: iconOnly ? "center" : "flex-start",
                background: active
                  ? "rgba(255,255,255,0.11)"
                  : "transparent",
                border: "none",
                borderLeft: active
                  ? "3px solid var(--court)"
                  : "3px solid transparent",
                cursor: "pointer",
                transition: "background 0.15s",
              }}
            >
              <span
                style={{
                  fontSize: 15,
                  color: active ? "#fff" : "rgba(255,255,255,0.55)",
                  lineHeight: 1,
                  flexShrink: 0,
                }}
              >
                {item.icon}
              </span>
              {!iconOnly && (
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: active ? 600 : 400,
                    color: active ? "#fff" : "rgba(255,255,255,0.68)",
                    letterSpacing: "0.01em",
                    fontFamily: "Inter, sans-serif",
                  }}
                >
                  {item.label}
                </span>
              )}
            </button>
          )
        })}
      </nav>
    </div>
  )

  // ── Section content ──────────────────────────────────────────────────────────

  const activeNav = NAV.find((n) => n.id === state.activeSection)

  function SectionContent() {
    const s = state.activeSection

    if (s === "dashboard") {
      return (
        <Dashboard
          bp={bp}
          managementStats={{
            ...managementStats,
            outOfService: outOfServiceCount,
          }}
          classes={classes}
        />
      )
    }

    if (s === "members") {
      return (
        <Members
          bp={bp}
          members={members}
          selectedMemberId={state.selectedMemberId}
          memberStatuses={state.memberStatuses}
          memberExpiries={state.memberExpiries}
          statusHistories={state.statusHistories}
          onOpen={(id) => patch({ selectedMemberId: id })}
          onBack={() => patch({ selectedMemberId: null })}
          suspendMember={suspendMember}
          reactivateMember={reactivateMember}
          extendMember={extendMember}
        />
      )
    }

    if (s === "renewals") {
      return (
        <Renewals
          bp={bp}
          renewalQueue={state.renewalQueue}
          memberStatuses={state.memberStatuses}
          memberExpiries={state.memberExpiries}
          approveRenewal={approveRenewal}
          declineRenewal={declineRenewal}
        />
      )
    }

    if (s === "occupancy") {
      return (
        <Occupancy
          bp={bp}
          threshold={state.occupancyThreshold}
          saveThreshold={saveThreshold}
        />
      )
    }

    if (s === "announcements") {
      return (
        <Announcements
          bp={bp}
          sentAnnouncements={state.sentAnnouncements}
          sendAnnouncement={sendAnnouncement}
        />
      )
    }

    if (PLACEHOLDER_SECTIONS.includes(s)) {
      const item = NAV.find((n) => n.id === s)!
      return (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            height: "100%",
            minHeight: 400,
            gap: 10,
            padding: 40,
            textAlign: "center",
          }}
        >
          <span style={{ fontSize: 44, opacity: 0.2 }}>{item.icon}</span>
          <div
            style={{
              fontFamily: "Archivo, sans-serif",
              fontWeight: 700,
              fontSize: 20,
              color: "var(--ink)",
            }}
          >
            {item.label}
          </div>
          <div
            style={{
              fontSize: 13,
              color: "var(--slate)",
              maxWidth: 300,
              lineHeight: 1.6,
            }}
          >
            This section is in development and will be available in the next
            release.
          </div>
        </div>
      )
    }

    return null
  }

  // ── Layout ───────────────────────────────────────────────────────────────────

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        background: "var(--chalk)",
        fontFamily: "Inter, sans-serif",
        overflow: "hidden",
      }}
    >
      {/* Mobile overlay */}
      {state.drawerOpen && bp === "mobile" && (
        <div
          onClick={() => patch({ drawerOpen: false })}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.45)",
            zIndex: 199,
          }}
        />
      )}

      {/* Sidebar: persistent on desktop + tablet, drawer on mobile */}
      {bp !== "mobile" && SidebarContent}

      {bp === "mobile" && state.drawerOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            height: "100vh",
            zIndex: 200,
          }}
        >
          {SidebarContent}
        </div>
      )}

      {/* Main area */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          overflow: "hidden",
        }}
      >
        {/* Mobile top bar */}
        {bp === "mobile" && (
          <div
            style={{
              height: 52,
              background: "var(--pine)",
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "0 16px",
              flexShrink: 0,
            }}
          >
            <button
              onClick={() => patch({ drawerOpen: !state.drawerOpen })}
              style={{
                background: "transparent",
                border: "none",
                color: "#fff",
                fontSize: 20,
                cursor: "pointer",
                lineHeight: 1,
                padding: 0,
              }}
            >
              ☰
            </button>
            <span
              style={{
                fontFamily: "Archivo, sans-serif",
                fontWeight: 700,
                fontSize: 16,
                color: "#fff",
              }}
            >
              {activeNav?.label ?? "Emeris"}
            </span>
          </div>
        )}

        {/* Content area */}
        <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden" }}>
          <SectionContent />
        </div>
      </div>
    </div>
  )
}
