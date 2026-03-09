import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText, Loader2, AlertCircle, FileVideo } from 'lucide-react'
import { analyzeText, analyzeFile, analyzeAudio } from '../api'

// All supported extensions (Windows-safe — no MIME dependency)
const AUDIO_EXTS = new Set(['.mp4', '.mp3', '.wav', '.m4a', '.webm', '.ogg', '.flac'])
const TEXT_EXTS  = new Set(['.txt', '.vtt', '.srt'])
const ALL_EXTS   = new Set([...AUDIO_EXTS, ...TEXT_EXTS])

function getExt(filename) {
  return '.' + filename.split('.').pop().toLowerCase()
}

/** Extension-only validator — ignores MIME type so Windows .mp4 always works */
function anyFileValidator(file) {
  if (ALL_EXTS.has(getExt(file.name))) return null
  return { code: 'unsupported-ext', message: `Unsupported: ${getExt(file.name)}` }
}

export default function UploadSection({ onResult, onLoading }) {
  const [mode, setMode] = useState('text') // 'text' | 'upload'
  const [textInput, setTextInput] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [uploadPct, setUploadPct] = useState(0)
  const [droppedFile, setDroppedFile] = useState(null)

  const setLoadingState = (v) => { setLoading(v); onLoading(v) }

  // ── Smart upload: auto-routes by extension 
  const onDrop = useCallback(async (accepted) => {
    if (!accepted.length) return
    const file = accepted[0]
    const ext  = getExt(file.name)
    setDroppedFile(file)
    setError('')
    setLoadingState(true)
    try {
      const result = AUDIO_EXTS.has(ext)
        ? await analyzeAudio(file, setUploadPct)
        : await analyzeFile(file)
      onResult(result)
    } catch (e) {
      setError(e.response?.data?.detail || e.message || 'Something went wrong.')
    } finally {
      setLoadingState(false)
      setUploadPct(0)
    }
  }, [onResult])

  const onDropRejected = useCallback((rejections) => {
    const name = rejections[0]?.file?.name || ''
    const ext  = name ? getExt(name) : '?'
    setError(`"${ext}" is not supported. Accepted: .mp4 .mp3 .wav .m4a .webm .ogg .flac .txt .vtt .srt`)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected,
    validator: anyFileValidator,
    multiple: false,
    disabled: loading,
  })

  // ── Text submit 
  const handleTextSubmit = async () => {
    if (!textInput.trim()) return
    setError('')
    setLoadingState(true)
    try {
      const result = await analyzeText(textInput)
      onResult(result)
    } catch (e) {
      setError(e.response?.data?.detail || e.message || 'Something went wrong.')
    } finally {
      setLoadingState(false)
    }
  }

  // ── Tabs 
  const tabs = [
    { id: 'text',   label: 'Paste Transcript', icon: FileText },
    { id: 'upload', label: 'Upload File',       icon: Upload   },
  ]

  return (
    <div className="card">
      {/* Tab bar */}
      <div className="flex gap-2 mb-6 border-b border-slate-800 pb-4">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => { setMode(id); setError(''); setDroppedFile(null) }}
            disabled={loading}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all
              ${mode === id
                ? 'bg-brand-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
              } disabled:opacity-40`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {/* Panel: Paste text */}
      {mode === 'text' && (
        <div className="flex flex-col gap-4">
          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            disabled={loading}
            placeholder="Paste your meeting transcript here…"
            rows={10}
            className="w-full bg-slate-950 border border-slate-700 focus:border-brand-500
                       rounded-xl p-4 text-sm text-slate-200 placeholder-slate-600 resize-y
                       outline-none transition disabled:opacity-40"
          />
          <button
            className="btn-primary self-end"
            onClick={handleTextSubmit}
            disabled={loading || !textInput.trim()}
          >
            {loading ? <><Loader2 size={16} className="animate-spin" /> Analyzing…</> : 'Analyze Meeting'}
          </button>
        </div>
      )}

      {/* Panel: Smart upload dropzone */}
      {mode === 'upload' && (
        <div
          {...getRootProps()}
          className={`flex flex-col items-center justify-center gap-4 border-2 border-dashed
                      rounded-2xl p-12 cursor-pointer transition-all
                      ${isDragActive
                        ? 'border-brand-400 bg-brand-900/20'
                        : 'border-slate-700 hover:border-slate-500 bg-slate-950/50'
                      } ${loading ? 'opacity-40 pointer-events-none' : ''}`}
        >
          <input
            {...getInputProps()}
            accept=".mp4,.mp3,.wav,.m4a,.webm,.ogg,.flac,.txt,.vtt,.srt,audio/*,video/*,text/plain"
          />

          {loading ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 size={40} className="animate-spin text-brand-400" />
              <p className="text-slate-300 text-sm font-medium">
                {droppedFile && AUDIO_EXTS.has(getExt(droppedFile.name))
                  ? uploadPct < 100
                    ? `Uploading ${droppedFile.name}… ${uploadPct}%`
                    : 'Transcribing audio & analyzing…'
                  : 'AI is analyzing your meeting…'
                }
              </p>
            </div>
          ) : (
            <>
              {/* Icon changes based on last dropped file or drag state */}
              {droppedFile ? (
                AUDIO_EXTS.has(getExt(droppedFile.name))
                  ? <FileVideo size={40} className="text-brand-400" />
                  : <FileText size={40} className="text-brand-400" />
              ) : (
                <Upload size={40} className="text-brand-400" />
              )}

              <div className="text-center">
                <p className="text-slate-200 font-medium">
                  {isDragActive ? 'Drop it here!' : 'Drag & drop or click to browse'}
                </p>
                <p className="text-slate-400 text-xs mt-2 font-medium">Audio / Video</p>
                <p className="text-slate-500 text-xs mt-0.5">.mp4 · .mp3 · .wav · .m4a · .webm · .ogg · .flac</p>
                <p className="text-slate-400 text-xs mt-2 font-medium">Transcript</p>
                <p className="text-slate-500 text-xs mt-0.5">.txt · .vtt · .srt</p>
              </div>
            </>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 mt-4 p-4 bg-red-950/40 border border-red-800 rounded-xl text-red-300 text-sm">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}
    </div>
  )
}

