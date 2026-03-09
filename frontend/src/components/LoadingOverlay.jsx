import { BrainCircuit, Loader2 } from 'lucide-react'

export default function LoadingOverlay() {
  return (
    <div className="flex flex-col items-center justify-center gap-6 py-24">
      <div className="relative">
        <BrainCircuit size={56} className="text-brand-400" />
        <Loader2
          size={80}
          className="animate-spin text-brand-600/40 absolute -top-3 -left-3"
        />
      </div>
      <div className="text-center space-y-2">
        <p className="text-white font-semibold text-lg">Analyzing your meeting…</p>
        <p className="text-slate-500 text-sm">
          GPT-4o-mini is extracting insights via LangGraph
        </p>
      </div>
      {/* Animated steps */}
      <div className="flex flex-col gap-2 mt-2">
        {['Summarizing conversation…', 'Extracting action items…', 'Identifying decisions…', 'Generating follow-up tasks…'].map(
          (step, i) => (
            <div
              key={step}
              className="flex items-center gap-3 text-slate-400 text-sm"
              style={{ animation: `fadeIn 0.4s ease ${i * 0.5}s both` }}
            >
              <Loader2 size={13} className="animate-spin text-brand-400 shrink-0" />
              {step}
            </div>
          ),
        )}
      </div>
      <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  )
}
