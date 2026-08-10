import { useState } from "react"
import type { GymClass } from "../mockData"
import type { Breakpoint } from "./AdminApp"
import { SVGBarChart } from "./shared"

type DateRange = "Today" | "7 days" | "30 days" | "90 days"

const checkInData: Record<DateRange, Array<{ label: string; value: number }>> =
  {
    Today: [
      { label: "6am", value: 14 },
      { label: "7am", value: 26 },
      { label: "8am", value: 22 },
      { label: "9am", value: 18 },
      { label: "10am", value: 12 },
      { label: "11am", value: 15 },
      { label: "12pm", value: 24 },
      { label: "1pm", value: 29 },
      { label: "2pm", value: 19 },
      { label: "3pm", value: 13 },
      { label: "4pm", value: 20 },
      { label: "5pm", value: 33 },
      { label: "6pm", value: 36 },
      { label: "7pm", value: 21 },
      { label: "8pm", value: 7 },
      { label: "9pm", value: 3 },
    ],
    "7 days": [
      { label: "Mon", value: 312 },
      { label: "Tue", value: 287 },
      { label: "Wed", value: 334 },
      { label: "Thu", value: 298 },
      { label: "Fri", value: 263 },
      { label: "Sat", value: 189 },
      { label: "Sun", value: 142 },
    ],
    "30 days": [
      { label: "w1 Jul", value: 1842 },
      { label: "w2 Jul", value: 1928 },
      { label: "w3 Jul", value: 1756 },
      { label: "w4 Jul", value: 1895 },
      { label: "w1 Aug", value: 1634 },
    ],
    "90 days": [
      { label: "Jun", value: 7823 },
      { label: "Jul", value: 8421 },
      { label: "Aug", value: 3124 },
    ],
  }

function Tile({
  label,
  value,
  sub,
  alert,
}: {
  label: string
  value: string
  sub?: string
  alert?: boolean
}) {
  return (
    <div
      style={{
        background: "var(--paper)",
        borderRadius: 12,
        border: "1px solid rgba(107,122,118,0.12)",
        padding: "18px 20px",
        boxShadow: "0 1px 3px rgba(15,34,29,0.06)",
      }}
    >
      <div
        style={{
          fontSize: 10,
          fontWeight: 600,
          color: "var(--slate)",
          letterSpacing: "0.07em",
          textTransform: "uppercase",
          marginBottom: 8,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 30,
          fontWeight: 700,
          fontFamily: "Archivo, sans-serif",
          color: alert ? "var(--flag)" : "var(--ink)",
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: 11, color: "var(--slate)", marginTop: 5 }}>
          {sub}
        </div>
      )}
    </div>
  )
}

interface Props {
  bp: Breakpoint
  managementStats: {
    activeMembers: number
    checkInsToday: number
    classFillRate: number
    outOfService: number
  }
  classes: GymClass[]
}

export default function Dashboard({ bp, managementStats, classes }: Props) {
  const [range, setRange] = useState<DateRange>("Today")
  const cols = bp === "desktop" ? 4 : 2
  const p = bp === "mobile" ? 16 : 28

  return (
    <div style={{ padding: p, maxWidth: 1200 }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: 20,
          flexWrap: "wrap",
          gap: 12,
        }}
      >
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
            Dashboard
          </h1>
          <p
            style={{
              fontSize: 12,
              color: "var(--slate)",
              margin: "4px 0 0",
              fontWeight: 400,
            }}
          >
            Monday, 10 August 2026
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={exportBtn}>Export PDF</button>
          <button
            style={{
              ...exportBtn,
              background: "var(--court)",
              color: "#fff",
              border: "none",
            }}
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Date range chips */}
      <div
        style={{ display: "flex", gap: 6, marginBottom: 20, flexWrap: "wrap" }}
      >
        {(["Today", "7 days", "30 days", "90 days"] as DateRange[]).map(
          (r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              style={{
                padding: "5px 14px",
                borderRadius: 20,
                border: `1.5px solid ${range === r ? "var(--court)" : "rgba(107,122,118,0.25)"}`,
                background: range === r ? "var(--court)" : "transparent",
                color: range === r ? "#fff" : "var(--slate)",
                fontSize: 12,
                fontWeight: range === r ? 600 : 400,
                cursor: "pointer",
                transition: "all 0.15s",
                fontFamily: "Inter, sans-serif",
              }}
            >
              {r}
            </button>
          )
        )}
      </div>

      {/* Stat tiles */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gap: bp === "mobile" ? 10 : 14,
          marginBottom: 20,
        }}
      >
        <Tile
          label="Active members"
          value={managementStats.activeMembers.toLocaleString()}
          sub="+12 this month"
        />
        <Tile
          label="Check-ins today"
          value={managementStats.checkInsToday.toString()}
          sub="Peak 6–7 pm"
        />
        <Tile
          label="Class fill rate"
          value={`${managementStats.classFillRate}%`}
          sub="4 classes this week"
        />
        <Tile
          label="Out of service"
          value={managementStats.outOfService.toString()}
          sub="Equipment units"
          alert={managementStats.outOfService > 0}
        />
      </div>

      {/* Check-in chart */}
      <div
        style={{
          background: "var(--paper)",
          borderRadius: 12,
          border: "1px solid rgba(107,122,118,0.12)",
          padding: bp === "mobile" ? 16 : 20,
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
            marginBottom: 16,
          }}
        >
          Check-ins — {range}
        </div>
        <SVGBarChart data={checkInData[range]} height={180} />
      </div>

      {/* Class attendance table */}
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
            Class attendance
          </span>
        </div>
        {bp !== "mobile" ? (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                minWidth: 500,
              }}
            >
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(107,122,118,0.1)" }}>
                  {["Class", "Instructor", "Date / time", "Booked", "Cap.", "Fill"].map((h) => (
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
                {classes.map((c, i) => {
                  const pct = Math.round((c.booked / c.capacity) * 100)
                  return (
                    <tr
                      key={c.id}
                      style={{
                        borderBottom:
                          i < classes.length - 1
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
                        {c.name}
                      </td>
                      <td
                        style={{
                          padding: "11px 16px",
                          fontSize: 13,
                          color: "var(--slate)",
                        }}
                      >
                        {c.trainer}
                      </td>
                      <td
                        style={{
                          padding: "11px 16px",
                          fontSize: 12,
                          color: "var(--slate)",
                        }}
                      >
                        {c.date} · {c.time}
                      </td>
                      <td
                        style={{
                          padding: "11px 16px",
                          fontSize: 13,
                          color: "var(--ink)",
                        }}
                      >
                        {c.booked}
                      </td>
                      <td
                        style={{
                          padding: "11px 16px",
                          fontSize: 13,
                          color: "var(--ink)",
                        }}
                      >
                        {c.capacity}
                      </td>
                      <td style={{ padding: "11px 16px" }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <div
                            style={{
                              width: 60,
                              height: 6,
                              borderRadius: 3,
                              background: "rgba(107,122,118,0.15)",
                              overflow: "hidden",
                            }}
                          >
                            <div
                              style={{
                                height: "100%",
                                width: `${pct}%`,
                                borderRadius: 3,
                                background:
                                  pct === 100
                                    ? "var(--flag)"
                                    : pct > 70
                                      ? "var(--lane)"
                                      : "var(--court)",
                              }}
                            />
                          </div>
                          <span
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              color:
                                pct === 100 ? "var(--flag)" : "var(--slate)",
                            }}
                          >
                            {pct}%
                          </span>
                        </div>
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
            {classes.map((c) => {
              const pct = Math.round((c.booked / c.capacity) * 100)
              return (
                <div
                  key={c.id}
                  style={{
                    padding: "12px 14px",
                    border: "1px solid rgba(107,122,118,0.12)",
                    borderRadius: 10,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 4,
                    }}
                  >
                    <span
                      style={{ fontWeight: 600, fontSize: 13, color: "var(--ink)" }}
                    >
                      {c.name}
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: pct === 100 ? "var(--flag)" : "var(--slate)",
                      }}
                    >
                      {pct}% full
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: "var(--slate)", marginBottom: 8 }}>
                    {c.trainer} · {c.date} {c.time}
                  </div>
                  <div
                    style={{
                      height: 5,
                      borderRadius: 3,
                      background: "rgba(107,122,118,0.15)",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${pct}%`,
                        borderRadius: 3,
                        background:
                          pct === 100
                            ? "var(--flag)"
                            : pct > 70
                              ? "var(--lane)"
                              : "var(--court)",
                      }}
                    />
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

const exportBtn: React.CSSProperties = {
  padding: "7px 14px",
  borderRadius: 8,
  border: "1.5px solid rgba(107,122,118,0.25)",
  background: "transparent",
  color: "var(--slate)",
  fontSize: 12,
  fontWeight: 500,
  cursor: "pointer",
  fontFamily: "Inter, sans-serif",
}
