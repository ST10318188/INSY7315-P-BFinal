import { useState } from "react"
import type { Member, MemberStatus } from "../mockData"
import type { Breakpoint, HistoryEntry } from "./AdminApp"

const memberCheckIns: Record<
  string,
  Array<{ date: string; time: string; zone: string }>
> = {
  "2024118834": [
    { date: "10 Aug 2026", time: "07:14", zone: "Main entrance" },
    { date: "8 Aug 2026", time: "06:55", zone: "Main entrance" },
    { date: "6 Aug 2026", time: "07:02", zone: "Main entrance" },
    { date: "4 Aug 2026", time: "17:31", zone: "Main entrance" },
    { date: "1 Aug 2026", time: "06:48", zone: "Main entrance" },
  ],
  "2023094412": [
    { date: "14 Mar 2026", time: "09:22", zone: "Main entrance" },
    { date: "12 Mar 2026", time: "10:05", zone: "Main entrance" },
    { date: "10 Mar 2026", time: "09:58", zone: "Main entrance" },
  ],
  "40219": [
    { date: "9 Aug 2026", time: "12:33", zone: "Staff entrance" },
    { date: "7 Aug 2026", time: "12:18", zone: "Staff entrance" },
    { date: "5 Aug 2026", time: "12:41", zone: "Staff entrance" },
    { date: "3 Aug 2026", time: "12:29", zone: "Staff entrance" },
  ],
  "2025007731": [],
  "2024076650": [
    { date: "10 Aug 2026", time: "08:12", zone: "Main entrance" },
    { date: "8 Aug 2026", time: "07:58", zone: "Main entrance" },
    { date: "6 Aug 2026", time: "08:21", zone: "Main entrance" },
  ],
}

const STATUS_PILL: Record<MemberStatus, { bg: string; color: string }> = {
  Active: { bg: "rgba(47,107,255,0.1)", color: "var(--court)" },
  Suspended: { bg: "rgba(200,66,47,0.1)", color: "var(--flag)" },
  Pending: { bg: "rgba(255,197,61,0.18)", color: "#7a5600" },
}

interface Props {
  bp: Breakpoint
  members: Member[]
  selectedMemberId: string | null
  memberStatuses: Record<string, MemberStatus>
  memberExpiries: Record<string, string | undefined>
  statusHistories: Record<string, HistoryEntry[]>
  onOpen: (id: string) => void
  onBack: () => void
  suspendMember: (id: string, reason: string) => void
  reactivateMember: (id: string) => void
  extendMember: (id: string) => void
}

export default function Members({
  bp,
  members,
  selectedMemberId,
  memberStatuses,
  memberExpiries,
  statusHistories,
  onOpen,
  onBack,
  suspendMember,
  reactivateMember,
  extendMember,
}: Props) {
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState<MemberStatus | "All">("All")
  const [filterType, setFilterType] = useState<"All" | "Student" | "Staff">(
    "All"
  )

  const selected = selectedMemberId
    ? members.find((m) => m.id === selectedMemberId)
    : null

  if (selected) {
    return (
      <MemberRecord
        bp={bp}
        member={selected}
        memberStatuses={memberStatuses}
        memberExpiries={memberExpiries}
        statusHistories={statusHistories}
        onBack={onBack}
        suspendMember={suspendMember}
        reactivateMember={reactivateMember}
        extendMember={extendMember}
      />
    )
  }

  const filtered = members.filter((m) => {
    const q = search.toLowerCase()
    const nameMatch = m.name.toLowerCase().includes(q) || m.id.includes(q)
    const statusMatch =
      filterStatus === "All" || memberStatuses[m.id] === filterStatus
    const typeMatch = filterType === "All" || m.type === filterType
    return nameMatch && statusMatch && typeMatch
  })

  const p = bp === "mobile" ? 16 : 28

  return (
    <div style={{ padding: p, maxWidth: 1100 }}>
      <div style={{ marginBottom: 20 }}>
        <h1
          style={{
            fontFamily: "Archivo, sans-serif",
            fontWeight: 700,
            fontSize: 22,
            color: "var(--ink)",
            margin: "0 0 4px",
          }}
        >
          Members
        </h1>
        <p style={{ fontSize: 12, color: "var(--slate)", margin: 0 }}>
          {members.length} total members
        </p>
      </div>

      {/* Search + filters */}
      <div
        style={{
          display: "flex",
          gap: 10,
          marginBottom: 16,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or ID…"
          style={{
            flex: 1,
            minWidth: 180,
            height: 36,
            borderRadius: 8,
            border: "1.5px solid rgba(107,122,118,0.25)",
            padding: "0 12px",
            fontSize: 13,
            fontFamily: "Inter, sans-serif",
            background: "var(--paper)",
            color: "var(--ink)",
            outline: "none",
          }}
        />
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {(["All", "Active", "Suspended", "Pending"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              style={{
                padding: "5px 12px",
                borderRadius: 20,
                fontSize: 12,
                border: `1.5px solid ${filterStatus === s ? "var(--court)" : "rgba(107,122,118,0.22)"}`,
                background:
                  filterStatus === s ? "var(--court)" : "transparent",
                color: filterStatus === s ? "#fff" : "var(--slate)",
                fontWeight: filterStatus === s ? 600 : 400,
                cursor: "pointer",
                fontFamily: "Inter, sans-serif",
              }}
            >
              {s}
            </button>
          ))}
          <div
            style={{
              width: 1,
              background: "rgba(107,122,118,0.18)",
              margin: "0 2px",
            }}
          />
          {(["All", "Student", "Staff"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              style={{
                padding: "5px 12px",
                borderRadius: 20,
                fontSize: 12,
                border: `1.5px solid ${filterType === t ? "var(--ink)" : "rgba(107,122,118,0.22)"}`,
                background: filterType === t ? "var(--ink)" : "transparent",
                color: filterType === t ? "#fff" : "var(--slate)",
                fontWeight: filterType === t ? 600 : 400,
                cursor: "pointer",
                fontFamily: "Inter, sans-serif",
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Table / cards */}
      <div
        style={{
          background: "var(--paper)",
          borderRadius: 12,
          border: "1px solid rgba(107,122,118,0.12)",
          boxShadow: "0 1px 3px rgba(15,34,29,0.06)",
          overflow: "hidden",
        }}
      >
        {bp !== "mobile" ? (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                minWidth: 560,
              }}
            >
              <thead>
                <tr
                  style={{ borderBottom: "1px solid rgba(107,122,118,0.1)" }}
                >
                  {["Name", "ID", "Type", "Status", "Expires", ""].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: "10px 16px",
                        textAlign: "left",
                        fontSize: 10,
                        fontWeight: 600,
                        color: "var(--slate)",
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((m, i) => {
                  const st = memberStatuses[m.id]
                  const sc = STATUS_PILL[st]
                  return (
                    <tr
                      key={m.id}
                      style={{
                        borderBottom:
                          i < filtered.length - 1
                            ? "1px solid rgba(107,122,118,0.07)"
                            : "none",
                      }}
                    >
                      <td
                        style={{
                          padding: "11px 16px",
                          fontSize: 13,
                          fontWeight: 600,
                          color: "var(--ink)",
                        }}
                      >
                        {m.name}
                      </td>
                      <td
                        style={{
                          padding: "11px 16px",
                          fontSize: 12,
                          color: "var(--slate)",
                          fontFamily: "monospace",
                        }}
                      >
                        {m.id}
                      </td>
                      <td
                        style={{
                          padding: "11px 16px",
                          fontSize: 12,
                          color: "var(--slate)",
                        }}
                      >
                        {m.type}
                      </td>
                      <td style={{ padding: "11px 16px" }}>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "3px 8px",
                            borderRadius: 20,
                            background: sc.bg,
                            color: sc.color,
                            fontSize: 11,
                            fontWeight: 600,
                          }}
                        >
                          {st}
                        </span>
                      </td>
                      <td
                        style={{
                          padding: "11px 16px",
                          fontSize: 12,
                          color: "var(--slate)",
                        }}
                      >
                        {memberExpiries[m.id] ?? "—"}
                      </td>
                      <td style={{ padding: "11px 16px" }}>
                        <button
                          onClick={() => onOpen(m.id)}
                          style={ghostBtn}
                        >
                          Open
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div
            style={{
              padding: 12,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {filtered.map((m) => {
              const st = memberStatuses[m.id]
              const sc = STATUS_PILL[st]
              return (
                <div
                  key={m.id}
                  style={{
                    padding: "12px 14px",
                    border: "1px solid rgba(107,122,118,0.12)",
                    borderRadius: 10,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "var(--ink)",
                      }}
                    >
                      {m.name}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: "var(--slate)",
                        marginTop: 2,
                      }}
                    >
                      {m.type} · {m.id}
                    </div>
                    <div style={{ fontSize: 11, color: "var(--slate)" }}>
                      {memberExpiries[m.id]
                        ? `Expires ${memberExpiries[m.id]}`
                        : "No expiry set"}
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-end",
                      gap: 8,
                      flexShrink: 0,
                    }}
                  >
                    <span
                      style={{
                        display: "inline-block",
                        padding: "3px 8px",
                        borderRadius: 20,
                        background: sc.bg,
                        color: sc.color,
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    >
                      {st}
                    </span>
                    <button onClick={() => onOpen(m.id)} style={ghostBtn}>
                      Open
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Member record ─────────────────────────────────────────────────────────────

function MemberRecord({
  bp,
  member,
  memberStatuses,
  memberExpiries,
  statusHistories,
  onBack,
  suspendMember,
  reactivateMember,
  extendMember,
}: {
  bp: Breakpoint
  member: Member
  memberStatuses: Record<string, MemberStatus>
  memberExpiries: Record<string, string | undefined>
  statusHistories: Record<string, HistoryEntry[]>
  onBack: () => void
  suspendMember: (id: string, reason: string) => void
  reactivateMember: (id: string) => void
  extendMember: (id: string) => void
}) {
  const status = memberStatuses[member.id]
  const expiry = memberExpiries[member.id]
  const history = statusHistories[member.id] || []
  const checkIns = memberCheckIns[member.id] || []
  const [reason, setReason] = useState("")
  const [showSuspendForm, setShowSuspendForm] = useState(false)

  const sc = STATUS_PILL[status]
  const p = bp === "mobile" ? 16 : 28

  return (
    <div style={{ padding: p, maxWidth: 900 }}>
      {/* Back */}
      <div
        style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}
      >
        <button
          onClick={onBack}
          style={{
            background: "transparent",
            border: "none",
            cursor: "pointer",
            color: "var(--slate)",
            fontSize: 20,
            padding: 0,
            lineHeight: 1,
          }}
        >
          ←
        </button>
        <div>
          <h1
            style={{
              fontFamily: "Archivo, sans-serif",
              fontWeight: 700,
              fontSize: 22,
              color: "var(--ink)",
              margin: 0,
              lineHeight: 1,
            }}
          >
            {member.name}
          </h1>
          <p style={{ fontSize: 12, color: "var(--slate)", margin: "4px 0 0" }}>
            {member.id} · {member.type}
          </p>
        </div>
      </div>

      {/* Profile + check-ins grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: bp === "desktop" ? "1fr 1fr" : "1fr",
          gap: 16,
          marginBottom: 16,
        }}
      >
        {/* Profile */}
        <div style={card}>
          <div style={cardTitle}>Profile</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
            {[
              ["Member ID", member.id],
              ["Full name", member.name],
              ["Membership type", member.type],
              ["Start date", member.startDate ?? "—"],
              ["Expires", expiry ?? "—"],
            ].map(([label, val]) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span
                  style={{ fontSize: 12, color: "var(--slate)", fontWeight: 500 }}
                >
                  {label}
                </span>
                <span
                  style={{
                    fontSize: 13,
                    color: "var(--ink)",
                    fontWeight: 500,
                    textAlign: "right",
                  }}
                >
                  {val}
                </span>
              </div>
            ))}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span
                style={{ fontSize: 12, color: "var(--slate)", fontWeight: 500 }}
              >
                Status
              </span>
              <span
                style={{
                  display: "inline-block",
                  padding: "3px 9px",
                  borderRadius: 20,
                  background: sc.bg,
                  color: sc.color,
                  fontSize: 11,
                  fontWeight: 600,
                }}
              >
                {status}
              </span>
            </div>
          </div>
        </div>

        {/* Check-ins */}
        <div style={card}>
          <div style={cardTitle}>Recent check-ins</div>
          {checkIns.length === 0 ? (
            <div style={{ fontSize: 13, color: "var(--slate)", padding: "12px 0" }}>
              No check-ins recorded
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column" }}>
              {checkIns.map((ci, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "8px 0",
                    borderBottom:
                      i < checkIns.length - 1
                        ? "1px solid rgba(107,122,118,0.08)"
                        : "none",
                  }}
                >
                  <span
                    style={{ fontSize: 12, color: "var(--ink)", fontWeight: 500 }}
                  >
                    {ci.date}
                  </span>
                  <span style={{ fontSize: 12, color: "var(--slate)" }}>
                    {ci.time} · {ci.zone}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div style={{ ...card, marginBottom: 16 }}>
        <div style={cardTitle}>Actions</div>
        {showSuspendForm ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <label
              style={{ fontSize: 12, color: "var(--slate)", fontWeight: 600 }}
            >
              Reason for suspension
            </label>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter reason…"
              style={{
                height: 36,
                borderRadius: 8,
                border: "1.5px solid rgba(107,122,118,0.25)",
                padding: "0 12px",
                fontSize: 13,
                fontFamily: "Inter",
                outline: "none",
                color: "var(--ink)",
              }}
            />
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={() => {
                  if (reason.trim()) {
                    suspendMember(member.id, reason.trim())
                    setShowSuspendForm(false)
                    setReason("")
                  }
                }}
                style={{
                  ...actionBtn,
                  background: "var(--flag)",
                  color: "#fff",
                  border: "none",
                }}
              >
                Confirm suspension
              </button>
              <button
                onClick={() => setShowSuspendForm(false)}
                style={actionBtn}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {status !== "Suspended" && (
              <button
                onClick={() => setShowSuspendForm(true)}
                style={{
                  ...actionBtn,
                  borderColor: "rgba(200,66,47,0.4)",
                  color: "var(--flag)",
                }}
              >
                Suspend member
              </button>
            )}
            {status === "Suspended" && (
              <button
                onClick={() => reactivateMember(member.id)}
                style={{
                  ...actionBtn,
                  background: "var(--court)",
                  color: "#fff",
                  border: "none",
                }}
              >
                Reactivate
              </button>
            )}
            <button onClick={() => extendMember(member.id)} style={actionBtn}>
              Extend expiry (+1 yr)
            </button>
          </div>
        )}
      </div>

      {/* Status history */}
      <div
        style={{
          background: "var(--paper)",
          borderRadius: 12,
          border: "1px solid rgba(107,122,118,0.12)",
          overflow: "hidden",
          boxShadow: "0 1px 3px rgba(15,34,29,0.06)",
        }}
      >
        <div
          style={{
            padding: "14px 20px",
            borderBottom: "1px solid rgba(107,122,118,0.1)",
          }}
        >
          <span
            style={{
              fontFamily: "Archivo, sans-serif",
              fontWeight: 700,
              fontSize: 14,
              color: "var(--ink)",
            }}
          >
            Status history
          </span>
        </div>
        {bp !== "mobile" ? (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(107,122,118,0.1)" }}>
                {["Date", "Change", "Administrator", "Reason"].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: "10px 16px",
                      textAlign: "left",
                      fontSize: 10,
                      fontWeight: 600,
                      color: "var(--slate)",
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {history.map((h, i) => (
                <tr
                  key={i}
                  style={{
                    borderBottom:
                      i < history.length - 1
                        ? "1px solid rgba(107,122,118,0.07)"
                        : "none",
                  }}
                >
                  <td
                    style={{
                      padding: "11px 16px",
                      fontSize: 12,
                      color: "var(--slate)",
                    }}
                  >
                    {h.date}
                  </td>
                  <td
                    style={{
                      padding: "11px 16px",
                      fontSize: 13,
                      fontWeight: 600,
                      color: "var(--ink)",
                    }}
                  >
                    {h.change}
                  </td>
                  <td
                    style={{
                      padding: "11px 16px",
                      fontSize: 13,
                      color: "var(--ink)",
                    }}
                  >
                    {h.administrator}
                  </td>
                  <td
                    style={{
                      padding: "11px 16px",
                      fontSize: 12,
                      color: "var(--slate)",
                    }}
                  >
                    {h.reason}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div
            style={{
              padding: 12,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {history.map((h, i) => (
              <div
                key={i}
                style={{
                  padding: "12px 14px",
                  border: "1px solid rgba(107,122,118,0.1)",
                  borderRadius: 10,
                  display: "flex",
                  flexDirection: "column",
                  gap: 5,
                }}
              >
                {(
                  [
                    ["Date", h.date],
                    ["Change", h.change],
                    ["Administrator", h.administrator],
                    ["Reason", h.reason],
                  ] as const
                ).map(([l, v]) => (
                  <div
                    key={l}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 8,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        color: "var(--slate)",
                        fontWeight: 600,
                        flexShrink: 0,
                      }}
                    >
                      {l}
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        color: "var(--ink)",
                        textAlign: "right",
                      }}
                    >
                      {v}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Shared styles ─────────────────────────────────────────────────────────────

const card: React.CSSProperties = {
  background: "var(--paper)",
  borderRadius: 12,
  border: "1px solid rgba(107,122,118,0.12)",
  padding: 20,
  boxShadow: "0 1px 3px rgba(15,34,29,0.06)",
}

const cardTitle: React.CSSProperties = {
  fontFamily: "Archivo, sans-serif",
  fontWeight: 700,
  fontSize: 14,
  color: "var(--ink)",
  marginBottom: 14,
}

const ghostBtn: React.CSSProperties = {
  padding: "5px 12px",
  borderRadius: 7,
  fontSize: 12,
  fontWeight: 600,
  border: "1.5px solid rgba(107,122,118,0.25)",
  background: "transparent",
  color: "var(--ink)",
  cursor: "pointer",
  fontFamily: "Inter, sans-serif",
}

const actionBtn: React.CSSProperties = {
  padding: "7px 14px",
  borderRadius: 8,
  fontSize: 12,
  fontWeight: 600,
  border: "1.5px solid rgba(107,122,118,0.25)",
  background: "transparent",
  color: "var(--ink)",
  cursor: "pointer",
  fontFamily: "Inter, sans-serif",
}
