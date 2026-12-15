import { api } from '../services/api.js'
import { SEVERITY } from '../utils/risk.js'

/** The uploaded banner with a box around every text line that carries a finding. */
export default function ImageEvidence({ imageUrl, ocr, selected, onSelect }) {
  const stroke = Math.max(ocr.width, ocr.height) / 260
  return (
    <figure>
      <div className="relative overflow-hidden rounded-xl border border-line">
        <img src={api.assetUrl(imageUrl)} alt="Uploaded advertisement" className="block w-full" />
        <svg viewBox={`0 0 ${ocr.width} ${ocr.height}`} preserveAspectRatio="none" className="absolute inset-0 size-full">
          {ocr.lines
            .filter((line) => line.level)
            .map((line, index) => {
              const [x0, y0, x1, y1] = line.box
              const color = SEVERITY[line.level].color
              return (
                <rect
                  key={index}
                  x={x0 - stroke}
                  y={y0 - stroke}
                  width={x1 - x0 + stroke * 2}
                  height={y1 - y0 + stroke * 2}
                  rx={stroke * 2}
                  fill={color}
                  fillOpacity={selected === line.finding_id ? 0.32 : 0.14}
                  stroke={color}
                  strokeWidth={selected === line.finding_id ? stroke * 1.8 : stroke}
                  className="cursor-pointer"
                  onClick={() => onSelect(line.finding_id)}
                >
                  <title>{line.text}</title>
                </rect>
              )
            })}
        </svg>
      </div>
      <figcaption className="mt-2 text-xs text-muted">
        {ocr.lines.length > 0
          ? `Text read by ${ocr.engine} with ${Math.round(ocr.mean_confidence * 100)}% average confidence. Boxed lines carry a finding.`
          : 'Text read by the AI vision model.'}
      </figcaption>
    </figure>
  )
}
