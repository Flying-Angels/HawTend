import type { BodyMetric } from './model'
import { bodyMetrics } from './body'

const positions: Record<BodyMetric, { x: number; y: number; line?: string; ring?: { x: number; y: number; rx: number } }> = {
  weight: { x: 8, y: 20 },
  chest: { x: 8, y: 132, line: '85,155 135,155', ring: { x: 180, y: 155, rx: 46 } },
  waist: { x: 270, y: 182, line: '215,205 270,205', ring: { x: 180, y: 205, rx: 35 } },
  hips: { x: 8, y: 236, line: '85,259 134,259', ring: { x: 180, y: 259, rx: 46 } },
  rightThigh: { x: 8, y: 315, line: '85,338 157,338', ring: { x: 157, y: 338, rx: 20 } },
  leftThigh: { x: 270, y: 315, line: '204,338 270,338', ring: { x: 204, y: 338, rx: 20 } },
  rightCalf: { x: 8, y: 411, line: '85,434 158,434', ring: { x: 158, y: 434, rx: 15 } },
  leftCalf: { x: 270, y: 411, line: '203,434 270,434', ring: { x: 203, y: 434, rx: 15 } },
}

export function BodyGuide({ active, values, choose }: { active: BodyMetric; values: Record<BodyMetric, string>; choose: (metric: BodyMetric) => void }) {
  return <div className="body-guide">
    <div className="body-figure">
      <svg viewBox="0 0 360 530" role="img" aria-label="正面人体测量示意，左右以你自己的身体为准">
        <g className="body-silhouette">
          <ellipse cx="180" cy="52" rx="26" ry="32" />
          <path d="M165 82V101Q139 106 126 122Q131 166 140 195Q147 214 140 233Q130 256 136 286H224Q230 256 220 233Q213 214 220 195Q229 166 234 122Q221 106 195 101V82" />
          <path d="M126 122Q114 130 102 172L79 259Q74 281 84 285Q95 288 102 266L124 201L137 163M234 122Q246 130 258 172L281 259Q286 281 276 285Q265 288 258 266L236 201L223 163" />
          <path d="M136 286Q133 338 143 387L146 472L139 502Q137 513 149 514L169 510Q177 506 175 496L173 470L180 352L187 470L185 496Q183 506 191 510L211 514Q223 513 221 502L214 472L217 387Q227 338 224 286" />
        </g>
        <path d="M180 108V269M148 286Q180 303 212 286" className="body-centerline" />
        {bodyMetrics.map(metric => {
          const position = positions[metric.id]
          return <g key={metric.id} className={active === metric.id ? 'body-region active' : 'body-region'}>
            {position.line && <polyline points={position.line} />}
            {position.ring && <ellipse cx={position.ring.x} cy={position.ring.y} rx={position.ring.rx} ry="6" />}
          </g>
        })}
      </svg>
      {bodyMetrics.map(metric => <button key={metric.id} type="button" className="body-marker" aria-label={`填写${metric.label}`} aria-pressed={active === metric.id}
        style={{ left: `${positions[metric.id].x / 3.6}%`, top: `${positions[metric.id].y / 5.3}%` }} onClick={() => choose(metric.id)}>
        <span>{metric.label}</span><small>{values[metric.id] ? `${values[metric.id]} ${metric.unit}` : metric.unit}</small>
      </button>)}
    </div>
    <p>正面示意 · 左右以你自己为准</p>
  </div>
}
