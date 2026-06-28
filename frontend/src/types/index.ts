export interface User {
  id: number
  email: string
  full_name?: string
  target_role?: string
  experience_level?: string
  target_company?: string
  skills?: string[]
  is_active: boolean
  created_at: string
  resume_filename?: string
}

export interface Interview {
  id: number
  interview_type: string
  difficulty?: string
  company?: string
  role?: string
  status: string
  started_at: string
  completed_at?: string
  current_question_index: number
  total_questions: number
  feedback?: {
    overall_score?: number
    strengths?: string[]
    weaknesses?: string[]
  }
}

export interface Feedback {
  overall_score: number
  technical_score: number
  communication_score: number
  problem_solving_score: number
  strengths: string[]
  weaknesses: string[]
  recommendations: string[]
  detailed_feedback: string
  created_at: string
  questions?: string[]
  answers?: string[]
}
