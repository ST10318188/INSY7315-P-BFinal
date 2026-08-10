import { useState } from "react"
import type { Breakpoint } from "./AdminApp"
import { SVGBarChart } from "./shared"
import { facility, areaOccupancy, hourlyOccupancy } from "../mockData"

interface Props {
  bp: Breakpoint
  threshold: number
  saveThreshold: (t: number) => void
}

export default function Occupancy({ bp, threshold, saveThreshold }: Props) {
  const [draft, setDraft] = useState(threshold.toString())
  const [saved, setSaved] = useState(false)

  const current = facility.current
  const capacity = facility.capacity
  const pct = Math.round((current / capacity) * 100)
  const above = current >= threshold
  const p = bp === "mobile" ? 16 : 28

  const chartData = hourlyOccupancy.map((h) => ({
    label: h.label,
    value: Math.round((h.pct * capacity) / 100),
  }))

  function handleSave() {
    const t = parseInt(draft)
    if (!isNaN(t) && t >= 1 && t <= capacity) {
      saveThreshold(t)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }
  }

  return (
    <div style={{ padding: p, maxWidth: 1000 }}>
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
          Occupancy
        </h1>
        <p style={{ fontSize: 12, color: "var(--slate)", margin: 0 }}>
          Live — as of 10 Aug 2026, 14:22
        </p>
      </div>

      {/* Live tile + threshold editor */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: bp === "desktop" ? "1fr 1fr" : "1fr",
          gap: 16,
          marginBottom: 20,
        }}
      >
        {/* Current occupancy */}
        <div
          style={{
            background: "var(--paper)",
            borderRadius: 12,
            border: "1px solid rgba(107,122,118,0.12)",
            padding: 20,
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
              marginBottom: 10,
            }}
          >
            Current occupancy
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 8,
              marginBottom: 14,
            }}
          >
            <span
              style={{
                fontFamily: "Archivo, sans-serif",
                fontWeight: 700,
                fontSize: 40,
                color: above ? "var(--flag)" : "var(--ink)",
                lineHeight: 1,
                transition: "color 0.2s",
              }}
            >
              {current}
            </span>
            <span
              style={{
                fontSize: 18,
                color: "var(--slate)",
                marginBottom: 5,
              }}
            >
              / {capacity}
            </span>
          </div>

          {/* Occupancy bar with threshold marker */}
          <div
            style={{
              height: 12,
              borderRadius: 6,
              background: "rgba(107,122,118,0.12)",
              position: "relative",
              overflow: "visible",
            }}
          >
            <div
              style={{
                height: "100%",
                borderRadius: 6,
                width: `${pct}%`,
                background: above
                  ? "var(--flag)"
                  : pct > 70
                    ? "var(--lane)"
                    : "var(--court)",
                transition: "width 0.4s ease, background 0.3s",
              }}
            />
            {/* Threshold marker */}
            <div
              style={{
                position: "absolute",
                top: -4,
                left: `${Math.min(Math.round((threshold / capacity) * 100), 98)}%`,
                width: 2,
                height: 20,
                background: "var(--flag)",
                borderRadius: 1,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: -16,
                  left: "50%",
                  transform: "translateX(-50%)",
                  fontSize: 9,
                  fontWeight: 700,
                  color: "var(--flag)",
                  whiteSpace: "nowrap",
                }}
              >
                {threshold}
              </div>
            </div>
          </div>

          <div
            style={{
              fontSize: 12,
              color: above ? "var(--flag)" : "var(--slate)",
              marginTop: 18,
              fontWeight: above ? 600 : 400,
            }}
          >
            {above
              ? `⚠ ${current - threshold} above alert threshold`
              : `${threshold - current} below alert threshold`}
          </div>
        </div>

        {/* Alert threshold editor */}
        <div
          style={{
            background: "var(--paper)",
            borderRadius: 12,
            border: "1px solid rgba(107,122,118,0.12)",
            padding: 20,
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
              marginBottom: 10,
            }}
          >
            Alert threshold
          </div>
          <p
            style={{
              fontSize: 13,
              color: "var(--slate)",
              margin: "0 0 18px",
              lineHeight: 1.6,
            }}
          >
            When occupancy reaches this number, the indicator bar turns red and
            an alert is triggered for staff.
          </p>
          <div
            style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}
          >
            <input
              type="number"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              min={1}
              max={capacity}
              style={{
                width: 90,
                height: 40,
                borderRadius: 8,
                border: "1.5px solid rgba(107,122,118,0.25)",
                padding: "0 12px",
                fontSize: 18,
                fontWeight: 700,
                fontFamily: "Archivo, sans-serif",
                color: "var(--ink)",
                outline: "none",
              }}
            />
            <span style={{ fontSize: 13, color: "var(--slate)" }}>
              of {capacity} max
            </span>
            <button
              onClick={handleSave}
              style={{
                padding: "8px 20px",
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
                border: "none",
                background: saved ? "var(--court)" : "var(--ink)",
                color: "#fff",
                cursor: "pointer",
                transition: "background 0.2s",
                fontFamily: "Inter, sans-serif",
                marginLeft: "auto",
              }}
            >
              {saved ? "✓ Saved" : "Save"}
            </button>
          </div>
        </div>
      </div>

      {/* Hourly chart */}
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
          Occupancy by hour — today
        </div>
        <SVGBarChart data={chartData} color="var(--pine)" height={160} />
      </div>

      {/* Area breakdown */}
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
            Area breakdown
          </span>
        </div>
        {bp !== "mobile" ? (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(107,122,118,0.1)" }}>
                {["Area", "Status", "Occupancy"].map((h) => (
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
              {areaOccupancy.map((a, i) => (
                <tr
                  key={a.area}
                  style={{
                    borderBottom:
                      i < areaOccupancy.length - 1
                        ? "1px solid rgba(107,122,118,0.07)"
                        : "none",
                  }}
                >
                  <td
                    style={{
                      padding: "12px 16px",
                      fontSize: 13,
                      fontWeight: 600,
                      color: "var(--ink)",
                    }}
                  >
                    {a.area}
                  </td>
                  <td
                    style={{
                      padding: "12px 16px",
                      fontSize: 12,
                      color: "var(--slate)",
                    }}
                  >
                    {a.status}
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 10 }}
                    >
                      <div
                        style={{
                          width: 120,
                          height: 6,
                          borderRadius: 3,
                          background: "rgba(107,122,118,0.15)",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            height: "100%",
                            width: `${a.pct}%`,
                            borderRadius: 3,
                            background:
                              a.pct >= 80
                                ? "var(--flag)"
                                : a.pct >= 60
                                  ? "var(--lane)"
                                  : "var(--court)",
                          }}
                        />
                      </div>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          color: "var(--slate)",
                          minWidth: 32,
                        }}
                      >
                        {a.pct}%
                      </span>
                    </div>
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
            {areaOccupancy.map((a) => (
              <div
                key={a.area}
                style={{
                  padding: "12px 14px",
                  border: "1px solid rgba(107,122,118,0.1)",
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
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: "var(--ink)",
                    }}
                  >
                    {a.area}
                  </span>
                  <span style={{ fontSize: 12, color: "var(--slate)" }}>
                    {a.pct}%
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--slate)",
                    marginBottom: 8,
                  }}
                >
                  {a.status}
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
                      width: `${a.pct}%`,
                      borderRadius: 3,
                      background:
                        a.pct >= 80
                          ? "var(--flag)"
                          : a.pct >= 60
                            ? "var(--lane)"
                            : "var(--court)",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
