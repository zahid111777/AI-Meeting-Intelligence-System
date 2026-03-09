import { CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'

export default function ResultCard({ title, color, icon: Icon, items }) {
  const [expanded, setExpanded] = useState(true)

  const colorMap = {
    blue:   { badge: 'bg-blue-900/60 text-blue-300',  dot: 'bg-blue-400',   border: 'border-blue-800/40' },
    green:  { badge: 'bg-green-900/60 text-green-300', dot: 'bg-green-400',  border: 'border-green-800/40' },
    amber:  { badge: 'bg-amber-900/60 text-amber-300', dot: 'bg-amber-400',  border: 'border-amber-800/40' },
    purple: { badge: 'bg-purple-900/60 text-purple-300', dot: 'bg-purple-400', border: 'border-purple-800/40' },
  }
  const c = colorMap[color] || colorMap.blue

  return (
    <div className={`card border ${c.border}`}>
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between mb-4"
      >
        <div className="flex items-center gap-3">
          <span className={`badge ${c.badge}`}>
            <Icon size={13} />
            {title}
          </span>
          <span className="text-slate-500 text-xs">{items.length} item{items.length !== 1 ? 's' : ''}</span>
        </div>
        {expanded ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}
      </button>

      {expanded && (
        <ol className="space-y-3">
          {items.length === 0 ? (
            <li className="text-slate-500 text-sm italic">None identified.</li>
          ) : (
            items.map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-slate-300">
                <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${c.dot}`} />
                <span>{item}</span>
              </li>
            ))
          )}
        </ol>
      )}
    </div>
  )
}
