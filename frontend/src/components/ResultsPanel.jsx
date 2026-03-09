import { FileText, ListChecks, Gavel, CalendarCheck, RotateCcw, Download } from 'lucide-react'
import ResultCard from './ResultCard'

export default function ResultsPanel({ data, onReset }) {
  const downloadJSON = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `meeting-analysis-${data.session_id.slice(0, 8)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Analysis Results</h2>
          <p className="text-slate-500 text-xs mt-0.5">Session: {data.session_id}</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={downloadJSON}>
            <Download size={14} /> Export JSON
          </button>
          <button className="btn-ghost" onClick={onReset}>
            <RotateCcw size={14} /> New Analysis
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="card border border-brand-800/40">
        <div className="flex items-center gap-2 mb-3">
          <span className="badge bg-brand-900/60 text-brand-300">
            <FileText size={13} /> Summary
          </span>
        </div>
        <p className="text-slate-300 text-sm leading-relaxed">{data.summary}</p>
      </div>

      {/* Grid: Action Items + Decisions */}
      <div className="grid md:grid-cols-2 gap-6">
        <ResultCard
          title="Action Items"
          color="green"
          icon={ListChecks}
          items={data.action_items}
        />
        <ResultCard
          title="Decisions"
          color="amber"
          icon={Gavel}
          items={data.decisions}
        />
      </div>

      {/* Follow-up Tasks */}
      <ResultCard
        title="Follow-up Tasks"
        color="purple"
        icon={CalendarCheck}
        items={data.follow_up_tasks}
      />
    </div>
  )
}
