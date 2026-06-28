import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { interviewAPI } from '../lib/api'
import { ArrowLeft, CheckCircle } from 'lucide-react'
import type { Feedback } from '../types'

export default function Feedback() {
  const { id } = useParams<{ id: string }>()
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) {
      interviewAPI.getFeedback(parseInt(id))
        .then(res => setFeedback(res.data))
        .catch(console.error)
        .finally(() => setLoading(false))
    }
  }, [id])

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]">Loading feedback...</div>
  if (!feedback) return <div className="text-center py-20">Feedback not found</div>

  const ScoreCard = ({ label, value, color }: { label: string; value: number; color: string }) => (
    <div className={`rounded-lg p-4 text-center ${color}`}>
      <p className="text-sm opacity-80">{label}</p>
      <p className="text-3xl font-bold">{value}/100</p>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/dashboard" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>

      <div className="bg-indigo-600 text-white rounded-xl p-8 mb-8">
        <div className="flex items-center gap-4 mb-4">
          <CheckCircle className="w-10 h-10" />
          <div>
            <h1 className="text-3xl font-bold">Interview Feedback</h1>
            <p className="opacity-90">Review your performance</p>
          </div>
        </div>
        <div className="text-5xl font-bold">{feedback.overall_score}/100</div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <ScoreCard label="Technical" value={feedback.technical_score} color="bg-blue-50 text-blue-900" />
        <ScoreCard label="Communication" value={feedback.communication_score} color="bg-green-50 text-green-900" />
        <ScoreCard label="Problem Solving" value={feedback.problem_solving_score} color="bg-purple-50 text-purple-900" />
        <ScoreCard label="Overall" value={feedback.overall_score} color="bg-yellow-50 text-yellow-900" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-green-50 border border-green-200 rounded-xl p-6">
          <h3 className="font-bold text-green-900 mb-3">Strengths</h3>
          <ul className="space-y-2 text-green-800">
            {feedback.strengths?.map((s, i) => <li key={i} className="flex items-start gap-2"><span>•</span> {s}</li>)}
          </ul>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-6">
          <h3 className="font-bold text-orange-900 mb-3">Areas to Improve</h3>
          <ul className="space-y-2 text-orange-800">
            {feedback.weaknesses?.map((s, i) => <li key={i} className="flex items-start gap-2"><span>•</span> {s}</li>)}
          </ul>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <h3 className="font-bold text-gray-900 mb-4">Recommendations</h3>
        <ul className="space-y-3">
          {feedback.recommendations?.map((r, i) => (
            <li key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <span className="bg-indigo-100 text-indigo-800 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</span>
              <span className="text-gray-700">{r}</span>
            </li>
          ))}
        </ul>
      </div>

      {feedback.questions && feedback.questions.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 mt-8">
          <h3 className="font-bold text-gray-900 text-xl mb-6">Test Review & Responses</h3>
          <div className="space-y-6">
            {feedback.questions.map((q, i) => {
              let title = q
              let isCoding = false
              try {
                const parsed = JSON.parse(q)
                if (parsed && parsed.title) {
                  title = `Coding Challenge: ${parsed.title}`
                  isCoding = true
                }
              } catch (e) {}

              const ans = feedback.answers?.[i] || "No response provided"

              return (
                <div key={i} className="border-b border-gray-100 pb-6 last:border-0 last:pb-0">
                  <div className="flex items-start gap-3 mb-3">
                    <span className="bg-indigo-50 text-indigo-700 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                      Q{i + 1}
                    </span>
                    <h4 className="font-semibold text-gray-900 text-base">{title}</h4>
                  </div>
                  
                  <div className="pl-9">
                    <div className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1">Your Answer:</div>
                    {isCoding ? (
                      <pre className="bg-slate-900 text-slate-100 rounded-lg p-4 font-mono text-sm leading-6 overflow-x-auto max-h-[300px]">
                        <code>{ans}</code>
                      </pre>
                    ) : (
                      <p className="text-gray-700 text-sm bg-gray-50 border border-gray-150 rounded-lg p-4 italic">
                        "{ans}"
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
