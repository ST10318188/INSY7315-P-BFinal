import type { Breakpoint, RenewalRequest } from "./AdminApp"
import type { MemberStatus } from "../mockData"

interface Props {
  bp: Breakpoint
  renewalQueue: RenewalRequest[]
  memberStatuses: Record<string, MemberStatus>
  memberExpiries: Record<string, string | undefined>
  approveRenewal: (id: string) => void
  declineRenewal: (id: string) => void
}

export default function Renewals({
  bp,
  renewalQueue,
  approveRenewal,
  declineRenewal,
}: Props) {
  const p = bp === "mobile" ? 16 : 28

  return (
    <div style={{ padding: p, maxWidth: 950 }}>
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
          Renewals
        </h1>
        <p style={{ fontSize: 12, color: "var(--slate)", margin: 0 }}>
          {renewalQueue.length} pending request
          {renewalQueue.length !== 1 ? "s" : ""}
        </p>
      </div>

      {renewalQueue.length === 0 ? (
        <div
          style={{
            background: "var(--paper)",
            borderRadius: 12,
            border: "1px solid rgba(107,122,118,0.12)",
            padding: 48,
            textAlign: "center",
          }}
        >
          <div
            style={{ fontSize: 32, marginBottom: 12, opacity: 0.25 }}
          >
            ↻
          </div>
          <div
            style={{
              fontSize: 15,
              fontWeight: 600,
              color: "var(--ink)",
              marginBottom: 4,
            }}
          >
            Queue is clear
          </div>
          <div style={{ fontSize: 13, color: "var(--slate)" }}>
            All renewal requests have been processed.
          </div>
        </div>
      ) : (
        <div
          style={{
            background: "var(--paper)",
            borderRadius: 12,
            border: "1px solid rgba(107,122,118,0.12)",
            overflow: "hidden",
            boxShadow: "0 1px 3px rgba(15,34,29,0.06)",
          }}
        >
          {bp !== "mobile" ? (
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  minWidth: 640,
                }}
              >
                <thead>
                  <tr
                    style={{
                      borderBottom: "1px solid rgba(107,122,118,0.1)",
                    }}
                  >
                    {[
                      "Ref",
                      "Member",
                      "Type",
                      "Requested",
                      "Current expiry",
                      "New expiry",
                      "",
                    ].map((h) => (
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
                  {renewalQueue.map((req, i) => (
                    <tr
                      key={req.id}
                      style={{
                        borderBottom:
                          i < renewalQueue.length - 1
                            ? "1px solid rgba(107,122,118,0.07)"
                            : "none",
                      }}
                    >
                      <td
                        style={{
                          padding: "12px 16px",
                          fontSize: 12,
                          fontFamily: "monospace",
                          color: "var(--slate)",
                        }}
                      >
                        {req.id}
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: "var(--ink)",
                          }}
                        >
                          {req.name}
                        </div>
                        <div style={{ fontSize: 11, color: "var(--slate)" }}>
                          {req.membershipType}
                        </div>
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          fontSize: 12,
                          color: "var(--slate)",
                        }}
                      >
                        {req.type}
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          fontSize: 12,
                          color: "var(--slate)",
                        }}
                      >
                        {req.requestDate}
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          fontSize: 12,
                          color: "var(--slate)",
                        }}
                      >
                        {req.currentExpiry ?? "—"}
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          fontSize: 12,
                          color: "var(--slate)",
                        }}
                      >
                        +1 year from today
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            onClick={() => approveRenewal(req.id)}
                            style={{
                              padding: "5px 12px",
                              borderRadius: 7,
                              fontSize: 12,
                              fontWeight: 600,
                              border: "none",
                              background: "var(--court)",
                              color: "#fff",
                              cursor: "pointer",
                              fontFamily: "Inter, sans-serif",
                            }}
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => declineRenewal(req.id)}
                            style={{
                              padding: "5px 12px",
                              borderRadius: 7,
                              fontSize: 12,
                              fontWeight: 500,
                              border: "1.5px solid rgba(200,66,47,0.35)",
                              background: "transparent",
                              color: "var(--flag)",
                              cursor: "pointer",
                              fontFamily: "Inter, sans-serif",
                            }}
                          >
                            Decline
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div
              style={{
                padding: 12,
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              {renewalQueue.map((req) => (
                <div
                  key={req.id}
                  style={{
                    padding: 14,
                    border: "1px solid rgba(107,122,118,0.12)",
                    borderRadius: 10,
                  }}
                >
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: "var(--ink)",
                      marginBottom: 2,
                    }}
                  >
                    {req.name}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "var(--slate)",
                      marginBottom: 10,
                    }}
                  >
                    {req.id} · {req.type}
                  </div>
                  {[
                    ["Requested", req.requestDate],
                    ["Current expiry", req.currentExpiry ?? "—"],
                    ["Membership", req.membershipType],
                    ["New expiry", "+1 year from today"],
                  ].map(([l, v]) => (
                    <div
                      key={l}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 4,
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
                  <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                    <button
                      onClick={() => approveRenewal(req.id)}
                      style={{
                        flex: 1,
                        padding: 8,
                        borderRadius: 8,
                        fontSize: 12,
                        fontWeight: 600,
                        border: "none",
                        background: "var(--court)",
                        color: "#fff",
                        cursor: "pointer",
                        fontFamily: "Inter, sans-serif",
                      }}
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => declineRenewal(req.id)}
                      style={{
                        flex: 1,
                        padding: 8,
                        borderRadius: 8,
                        fontSize: 12,
                        fontWeight: 500,
                        border: "1.5px solid rgba(200,66,47,0.35)",
                        background: "transparent",
                        color: "var(--flag)",
                        cursor: "pointer",
                        fontFamily: "Inter, sans-serif",
                      }}
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
