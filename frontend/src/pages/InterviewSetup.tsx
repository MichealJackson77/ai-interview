import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { interviewAPI } from '../lib/api'
import { PlayCircle } from 'lucide-react'

export default function InterviewSetup() {
  const [interviewType, setInterviewType] = useState('technical')
  const [difficulty, setDifficulty] = useState('medium')
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [interviewMode, setInterviewMode] = useState('standard')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await interviewAPI.start({ interview_type: interviewType, difficulty, company, role })
      sessionStorage.setItem('interviewId', String(res.data.interview_id))
      sessionStorage.setItem('questions', JSON.stringify(res.data.questions))
      sessionStorage.setItem('interviewMode', interviewMode)
      navigate('/interview/session')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to start interview')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Start Mock Interview</h1>
      <p className="text-gray-600 mb-8">Configure your interview settings to get started</p>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleStart} className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Interview Type</label>
          <select
            value={interviewType}
            onChange={(e) => setInterviewType(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="technical">Technical</option>
            <option value="coding">Coding Assessment</option>
            <option value="hr">HR / Behavioral</option>
            <option value="mixed">Mixed (Technical + HR)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty Level</label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Interview Mode</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setInterviewMode('standard')}
              className={`p-4 rounded-xl border-2 text-left transition ${
                interviewMode === 'standard'
                  ? 'border-indigo-600 bg-indigo-50/50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <h4 className="font-bold text-gray-900 text-sm mb-1">Standard Mode</h4>
              <p className="text-gray-500 text-xs">Standard coding workspace, Q&A editor, and resume integration.</p>
            </button>

            <button
              type="button"
              onClick={() => setInterviewMode('voice')}
              className={`p-4 rounded-xl border-2 text-left transition ${
                interviewMode === 'voice'
                  ? 'border-indigo-600 bg-indigo-50/50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <h4 className="font-bold text-gray-900 text-sm mb-1">AI Voice Agent Mode</h4>
              <p className="text-gray-500 text-xs">Hands-free, real-time audio interview mimicking a live human call.</p>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Target Company</label>
          <input
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="e.g. Google, Microsoft, Amazon"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Target Role</label>
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="e.g. Backend Engineer, Full Stack Developer"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 text-white py-4 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <PlayCircle className="w-5 h-5" />
          {loading ? 'Generating Questions...' : 'Start Interview'}
        </button>
      </form>
    </div>
  )
}
