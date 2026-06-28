import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { resumeAPI } from '../lib/api'
import { Upload, FileText, CheckCircle, Award, ListChecks } from 'lucide-react'

export default function ResumeUpload() {
  const [file, setFile] = useState<File | null>(null)
  const [targetRole, setTargetRole] = useState('')
  const [uploading, setUploading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState('')
  const { user } = useAuth()
  const navigate = useNavigate()

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file || !targetRole.trim()) return
    setUploading(true)
    setError('')
    try {
      const res = await resumeAPI.upload(file, targetRole)
      setResult(res.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Resume Upload & ATS Review</h1>
      <p className="text-gray-600 mb-8">Upload your resume and choose a target role to get an instant ATS score check and matching mock interview setup</p>

      {user?.resume_filename && !result && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex items-center gap-3">
          <FileText className="w-5 h-5 text-blue-600" />
          <div>
            <p className="font-medium text-blue-900">Current resume: {user.resume_filename}</p>
            <p className="text-sm text-blue-700">Uploaded for role: {user.target_role || 'General'}</p>
          </div>
        </div>
      )}

      {result && (
        <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-8 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <div>
              <h2 className="text-2xl font-bold text-gray-900">ATS Scan Complete</h2>
              <p className="text-gray-500 text-sm">Resume parsed and evaluated successfully</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {/* ATS Score Indicator */}
            <div className="flex flex-col items-center justify-center p-6 bg-indigo-50/50 rounded-xl border border-indigo-100 text-center">
              <div className="relative flex items-center justify-center w-24 h-24 rounded-full bg-white border-4 border-indigo-600 shadow-md">
                <span className="text-3xl font-extrabold text-indigo-900">{result.ats_score}%</span>
              </div>
              <p className="font-bold text-indigo-950 mt-3">ATS Match Score</p>
            </div>

            {/* Experience & Roles */}
            <div className="md:col-span-2 space-y-4">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Target Job Role</p>
                <p className="text-gray-900 font-semibold text-lg capitalize">{targetRole}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Experience Level</p>
                <p className="text-gray-700 font-medium capitalize">{result.experience_level}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Key Skills Found</p>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {result.skills_detected?.map((skill: string) => (
                    <span key={skill} className="bg-green-100 text-green-800 px-2 py-0.5 rounded text-xs font-medium">{skill}</span>
                  )) || <span className="text-gray-400 text-xs">None parsed</span>}
                </div>
              </div>
            </div>
          </div>

          {/* Actionable Improvement Tips */}
          {result.improvements && result.improvements.length > 0 && (
            <div className="p-5 bg-amber-50/50 border border-amber-200/60 rounded-xl mb-6">
              <h4 className="font-bold text-amber-950 mb-3 flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-600" />
                Areas to Improve (Recommended Updates)
              </h4>
              <ul className="text-gray-700 text-sm space-y-2.5">
                {result.improvements.map((imp: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-amber-600 font-bold">•</span>
                    <span>{imp}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex gap-4">
            <button onClick={() => navigate('/interview/setup')} className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition">
              Start tailoring interview
            </button>
            <button onClick={() => { setResult(null); setFile(null); setTargetRole(''); }} className="flex-1 border border-gray-300 py-3 rounded-lg font-semibold hover:bg-gray-50 transition">
              Upload Another
            </button>
          </div>
        </div>
      )}

      {!result && (
        <form onSubmit={handleUpload} className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Target Job Role</label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
              placeholder="e.g. Frontend Developer, Backend Engineer, Data Scientist"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Resume File</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-indigo-400 transition-colors">
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-base font-semibold text-gray-900 mb-1">Select PDF or DOCX file</h3>
              <p className="text-gray-500 mb-4 text-xs">Maximum size 10MB</p>
              <input
                type="file"
                accept=".pdf,.docx"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                required
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!file || !targetRole.trim() || uploading}
            className="w-full bg-indigo-600 text-white py-3.5 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {uploading ? 'Analyzing Resume & ATS score...' : 'Upload & Analyze Resume'}
          </button>
        </form>
      )}
    </div>
  )
}
