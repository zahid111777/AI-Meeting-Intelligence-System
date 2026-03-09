import axios from 'axios'

const BASE = '/api'

/**
 * Analyze plain text transcript.
 * @param {string} transcript
 * @returns {Promise<MeetingAnalysis>}
 */
export async function analyzeText(transcript) {
  const { data } = await axios.post(`${BASE}/analyze/text`, { transcript })
  return data
}

/**
 * Analyze a transcript file (.txt, .vtt, .srt).
 * @param {File} file
 * @returns {Promise<MeetingAnalysis>}
 */
export async function analyzeFile(file) {
  const form = new FormData()
  form.append('file', file)
  const { data } = await axios.post(`${BASE}/analyze/file`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

/**
 * Analyze an audio/video recording (Whisper → LangGraph).
 * @param {File} file
 * @param {(pct: number) => void} onProgress
 * @returns {Promise<MeetingAnalysis>}
 */
export async function analyzeAudio(file, onProgress) {
  const form = new FormData()
  form.append('file', file)
  const { data } = await axios.post(`${BASE}/analyze/audio`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (onProgress && e.total) onProgress(Math.round((e.loaded * 100) / e.total))
    },
  })
  return data
}
