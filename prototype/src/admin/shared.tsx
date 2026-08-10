// Shared admin UI primitives

export function SVGBarChart({
  data,
  color = 'var(--court)',
  height = 180,
}: {
  data: Array<{ label: string; value: number }>
  color?: string
  height?: number
}) {
  const max = Math.max(...data.map((d) => d.value), 1)
  const chartH = height - 28
  const bw = 100 / data.length
  const fontSize = data.length > 12 ? 8 : 10
  return (
    <svg width="100%" height={height} style={{ display: "block", overflow: "visible" }}>
      {data.map((d, i) => {
        const bh = (d.value / max) * chartH
        const x = i * bw
        const y = chartH - bh
        return (
          <g key={i}>
            <rect
              x={`${x + bw * 0.2}%`}
              y={y}
              width={`${bw * 0.6}%`}
              height={Math.max(bh, 2)}
              fill={color}
              rx={3}
              opacity={0.82}
            />
            <text
              x={`${x + bw / 2}%`}
              y={height - 4}
              textAnchor="middle"
              fontSize={fontSize}
              fill="var(--slate)"
              fontFamily="Inter"
            >
              {d.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
