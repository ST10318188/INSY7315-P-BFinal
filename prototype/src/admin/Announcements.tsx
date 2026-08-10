import { useState } from "react"
import type { Breakpoint, SentAnnouncement } from "./AdminApp"

const AUDIENCES = [
  "All members",
  "Students",
  "Staff",
  "Active only",
  "Expiring soon",
]

const RECIPIENT_COUNT: Record<string, number> = {
  "All members": 1284,
  Students: 847,
  Staff: 437,
  "Active only": 1201,
  "Expiring soon": 94,
}

interface Props {
  bp: Breakpoint
  sentAnnouncements: SentAnnouncement[]
  sendAnnouncement: (ann: SentAnnouncement) => void
}

export default function Announcements({
  bp,
  sentAnnouncements,
  sendAnnouncement,
}: Props) {
  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")
  const [audience, setAudience] = useState("All members")
  const [sendVia, setSendVia] = useState<Set<string>>(
    new Set(["App notification"])
  )
  const [sent, setSent] = useState(false)

  function toggleVia(v: string) {
    setSendVia((s) => {
      const next = new Set(s)
      if (next.has(v)) next.delete(v)
      else next.add(v)
      return next
    })
  }

  function handleSend() {
    if (!title.trim() || !body.trim()) return
    const now = new Date()
    const dateStr = now.toLocaleDateString("en-ZA", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
    sendAnnouncement({
      id: "ann-" + Date.now(),
      title: title.trim(),
      audience,
      sentAt: dateStr,
      recipients: RECIPIENT_COUNT[audience] ?? 1284,
    })
    setTitle("")
    setBody("")
    setSent(true)
    setTimeout(() => setSent(false), 2500)
  }

  const canSend = title.trim().length > 0 && body.trim().length > 0
  const p = bp === "mobile" ? 16 : 28

  return (
    <div style={{ padding: p, maxWidth: 900 }}>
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
          Announcements
        </h1>
        <p style={{ fontSize: 12, color: "var(--slate)", margin: 0 }}>
          {sentAnnouncements.length} sent
        </p>
      </div>

      {/* Compose form */}
      <div
        style={{
          background: "var(--paper)",
          borderRadius: 12,
          border: "1px solid rgba(107,122,118,0.12)",
          padding: 20,
          marginBottom: 20,
          boxShadow: "0 1px 3px rgba(15,34,29,0.06)",
        }}
      >
        <div
          style={{
            fontFamily: "Archivo, sans-serif",
            fontWeight: 700,
            fontSize: 14,
            color: "var(--ink)",
            marginBottom: 18,
          }}
        >
          New announcement
        </div>

        {/* Title */}
        <div style={{ marginBottom: 14 }}>
          <label style={fieldLabel}>Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Short, descriptive title…"
            style={{
              width: "100%",
              height: 38,
              borderRadius: 8,
              border: "1.5px solid rgba(107,122,118,0.25)",
              padding: "0 12px",
              fontSize: 13,
              fontFamily: "Inter, sans-serif",
              color: "var(--ink)",
              outline: "none",
            }}
          />
        </div>

        {/* Audience chips */}
        <div style={{ marginBottom: 14 }}>
          <label style={fieldLabel}>Audience</label>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {AUDIENCES.map((a) => (
              <button
                key={a}
                onClick={() => setAudience(a)}
                style={{
                  padding: "5px 12px",
                  borderRadius: 20,
                  fontSize: 12,
                  border: `1.5px solid ${audience === a ? "var(--pine)" : "rgba(107,122,118,0.22)"}`,
                  background:
                    audience === a ? "var(--pine)" : "transparent",
                  color: audience === a ? "#fff" : "var(--slate)",
                  fontWeight: audience === a ? 600 : 400,
                  cursor: "pointer",
                  fontFamily: "Inter, sans-serif",
                  transition: "all 0.15s",
                }}
              >
                {a}
              </button>
            ))}
          </div>
          <div
            style={{ fontSize: 11, color: "var(--slate)", marginTop: 6 }}
          >
            {(RECIPIENT_COUNT[audience] ?? 0).toLocaleString()} recipients
          </div>
        </div>

        {/* Message body */}
        <div style={{ marginBottom: 14 }}>
          <label style={fieldLabel}>Message</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your message here…"
            rows={4}
            style={{
              width: "100%",
              borderRadius: 8,
              border: "1.5px solid rgba(107,122,118,0.25)",
              padding: "10px 12px",
              fontSize: 13,
              fontFamily: "Inter, sans-serif",
              color: "var(--ink)",
              outline: "none",
              resize: "vertical",
              lineHeight: 1.6,
            }}
          />
        </div>

        {/* Send via */}
        <div style={{ marginBottom: 20 }}>
          <label style={fieldLabel}>Send via</label>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {["App notification", "Email", "SMS"].map((v) => (
              <button
                key={v}
                onClick={() => toggleVia(v)}
                style={{
                  padding: "5px 12px",
                  borderRadius: 20,
                  fontSize: 12,
                  border: `1.5px solid ${sendVia.has(v) ? "var(--court)" : "rgba(107,122,118,0.22)"}`,
                  background: sendVia.has(v)
                    ? "rgba(47,107,255,0.08)"
                    : "transparent",
                  color: sendVia.has(v) ? "var(--court)" : "var(--slate)",
                  fontWeight: sendVia.has(v) ? 600 : 400,
                  cursor: "pointer",
                  fontFamily: "Inter, sans-serif",
                  transition: "all 0.15s",
                }}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleSend}
          disabled={!canSend}
          style={{
            padding: "10px 24px",
            borderRadius: 9,
            fontSize: 13,
            fontWeight: 700,
            border: "none",
            background: sent
              ? "var(--court)"
              : !canSend
                ? "rgba(107,122,118,0.2)"
                : "var(--ink)",
            color: "#fff",
            cursor: !canSend ? "default" : "pointer",
            fontFamily: "Archivo, sans-serif",
            transition: "background 0.2s",
          }}
        >
          {sent
            ? "✓ Sent"
            : `Send to ${audience} (${(RECIPIENT_COUNT[audience] ?? 0).toLocaleString()})`}
        </button>
      </div>

      {/* Sent history */}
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
            Sent announcements
          </span>
        </div>
        {bp !== "mobile" ? (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(107,122,118,0.1)" }}>
                {["Title", "Audience", "Sent", "Recipients"].map((h) => (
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
              {sentAnnouncements.map((a, i) => (
                <tr
                  key={a.id}
                  style={{
                    borderBottom:
                      i < sentAnnouncements.length - 1
                        ? "1px solid rgba(107,122,118,0.07)"
                        : "none",
                  }}
                >
                  <td
                    style={{
                      padding: "11px 16px",
                      fontSize: 13,
                      fontWeight: 500,
                      color: "var(--ink)",
                      maxWidth: 320,
                    }}
                  >
                    {a.title}
                  </td>
                  <td
                    style={{
                      padding: "11px 16px",
                      fontSize: 12,
                      color: "var(--slate)",
                    }}
                  >
                    {a.audience}
                  </td>
                  <td
                    style={{
                      padding: "11px 16px",
                      fontSize: 12,
                      color: "var(--slate)",
                    }}
                  >
                    {a.sentAt}
                  </td>
                  <td
                    style={{
                      padding: "11px 16px",
                      fontSize: 13,
                      fontWeight: 600,
                      color: "var(--ink)",
                    }}
                  >
                    {a.recipients.toLocaleString()}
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
            {sentAnnouncements.map((a) => (
              <div
                key={a.id}
                style={{
                  padding: "12px 14px",
                  border: "1px solid rgba(107,122,118,0.1)",
                  borderRadius: 10,
                }}
              >
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "var(--ink)",
                    marginBottom: 6,
                  }}
                >
                  {a.title}
                </div>
                {[
                  ["Audience", a.audience],
                  ["Sent", a.sentAt],
                  ["Recipients", a.recipients.toLocaleString()],
                ].map(([l, v]) => (
                  <div
                    key={l}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 3,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        color: "var(--slate)",
                        fontWeight: 600,
                      }}
                    >
                      {l}
                    </span>
                    <span style={{ fontSize: 12, color: "var(--ink)" }}>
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

const fieldLabel: React.CSSProperties = {
  display: "block",
  fontSize: 11,
  fontWeight: 600,
  color: "var(--slate)",
  letterSpacing: "0.05em",
  textTransform: "uppercase",
  marginBottom: 6,
}
