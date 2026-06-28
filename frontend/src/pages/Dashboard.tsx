import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { dashboardAPI, interviewAPI } from '../lib/api'
import { GraduationCap, Upload, PlayCircle, BarChart3, FileText, TrendingUp } from 'lucide-react'
import { Interview } from '../types'

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<any>(null)
  const [history, setHistory] = useState<Interview[]>([])
  const [progress, setProgress] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      dashboardAPI.getStats(),
      interviewAPI.getHistory(),
      dashboardAPI.getProgress()
    ])
      .then(([statsRes, histRes, progRes]) => {
        setStats(statsRes.data)
        setHistory(histRes.data)
        setProgress(progRes.data)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]">Loading dashboard stats...</div>

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.full_name || 'User'}!
        </h1>
        <p className="text-gray-600 mt-2">Track your interview preparation progress</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <Link to="/dashboard" className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow">
          <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
            <BarChart3 className="w-6 h-6 text-blue-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{stats?.total_interviews || 0}</h3>
          <p className="text-gray-600">Total Interviews</p>
        </Link>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="bg-green-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
            <TrendingUp className="w-6 h-6 text-green-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{stats?.completed || 0}</h3>
          <p className="text-gray-600">Completed</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="bg-yellow-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
            <PlayCircle className="w-6 h-6 text-yellow-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{stats?.in_progress || 0}</h3>
          <p className="text-gray-600">In Progress</p>
        </div>

        <Link to="/resume" className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow">
          <div className="bg-purple-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
            <Upload className="w-6 h-6 text-purple-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">{user?.resume_filename ? 'Resume Uploaded' : 'Upload Resume'}</h3>
          <p className="text-gray-600">{user?.resume_filename ? 'View/Update' : 'Get started'}</p>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Recent Interviews
            </h2>
            {history.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <GraduationCap className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No interviews yet. Start your first mock interview!</p>
                <Link to="/interview/setup" className="inline-block mt-4 bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700">
                  Start Interview
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((item) => (
                  <Link
                    key={item.id}
                    to={item.status === 'completed' ? `/feedback/${item.id}` : '/interview/session'}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div>
                      <h4 className="font-medium text-gray-900">{item.interview_type} Interview</h4>
                      <p className="text-sm text-gray-500">
                        {item.role || 'General'} • {item.difficulty || 'medium'} • {new Date(item.started_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                        item.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {item.status}
                      </span>
                      {item.feedback && (
                        <p className="text-sm text-gray-500 mt-1">Score: {item.feedback.overall_score}/100</p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <Link to="/interview/setup" className="block bg-indigo-600 text-white rounded-xl shadow-sm p-8 text-center hover:bg-indigo-700 transition-colors mb-6">
            <PlayCircle className="w-12 h-12 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">Start New Interview</h3>
            <p>Practice with AI-generated questions tailored to your goals</p>
          </Link>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-bold text-gray-900 mb-3">Quick Tips</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• Upload your resume for personalized questions</li>
              <li>• Practice both technical and HR interviews</li>
              <li>• Review feedback to identify weak areas</li>
              <li>• Track your progress over time</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
