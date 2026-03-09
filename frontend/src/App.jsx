import { useState } from 'react'
import { BrainCircuit, Github } from 'lucide-react'
import UploadSection from './components/UploadSection'
import ResultsPanel from './components/ResultsPanel'
import LoadingOverlay from './components/LoadingOverlay'

export default function App() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleResult = (data) => setResult(data)
  const handleReset  = () => setResult(null)

  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrainCircuit size={28} className="text-brand-400" />
            <div>
              <h1 className="text-white font-bold text-lg leading-none">AI Meeting Intelligence</h1>
              <p className="text-slate-500 text-xs">Powered by LangGraph · GPT-4o-mini</p>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      {!result && !loading && (
        <section className="text-center py-14 px-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-900/40
                          border border-brand-800/50 text-brand-300 text-xs font-medium mb-5">
            <BrainCircuit size={13} /> AI-Powered Meeting Analysis
          </div>
          <h2 className="text-4xl font-extrabold text-white mb-3">
            Turn meetings into action
          </h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Upload a recording or transcript and get an instant AI-generated{' '}
            <span className="text-slate-200">summary</span>,{' '}
            <span className="text-slate-200">action items</span>,{' '}
            <span className="text-slate-200">decisions</span>, and{' '}
            <span className="text-slate-200">follow-up tasks</span>.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            {[
              '📝 Meeting Summary',
              '✅ Action Items',
              '⚖️ Decisions',
              '📅 Follow-up Tasks',
              '🎙️ Audio Transcription',
              '⚡ LangGraph Workflow',
            ].map((f) => (
              <span key={f} className="px-4 py-1.5 bg-slate-800 border border-slate-700 rounded-full text-sm text-slate-300">
                {f}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Main content */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 pb-16">
        {loading ? (
          <LoadingOverlay />
        ) : result ? (
          <ResultsPanel data={result} onReset={handleReset} />
        ) : (
          <UploadSection onResult={handleResult} onLoading={setLoading} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-4 text-center text-slate-600 text-xs">
        AI Meeting Intelligence System · Built with React, LangGraph, LangChain & GPT-4o-mini
      </footer>
    </div>
  )
}
