import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { interviewAPI } from '../lib/api'
import { ArrowRight, Send, CheckCircle, AlertCircle, Code, RotateCcw, Clock, BookOpen, Sparkles, ChevronRight, Volume2, VolumeX, Mic, MicOff } from 'lucide-react'

export default function InterviewSession() {
  const [questions, setQuestions] = useState<string[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(false)
  const [evaluation, setEvaluation] = useState<any>(null)
  const [finished, setFinished] = useState(false)
  const [feedback, setFeedback] = useState<any>(null)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [language, setLanguage] = useState('python')
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    const qs = sessionStorage.getItem('questions')
    if (qs) {
      setQuestions(JSON.parse(qs))
    } else if (searchParams.get('id')) {
      setQuestions([''])
    }
  }, [searchParams])

  const [isListening, setIsListening] = useState(false)
  const [voiceMode, setVoiceMode] = useState(false)
  const isVoiceModeSession = sessionStorage.getItem('interviewMode') === 'voice'

  // Speak question when index changes or voice mode is turned on
  useEffect(() => {
    if ((voiceMode || isVoiceModeSession) && questions[currentIndex]) {
      let speechText = questions[currentIndex]
      try {
        const parsed = JSON.parse(questions[currentIndex])
        if (parsed && parsed.title && parsed.description) {
          speechText = `Coding Challenge: ${parsed.title}. Description: ${parsed.description}`
        }
      } catch (e) {}

      // Stop listening while AI speaks
      if (isListening && (window as any).currentRecognition) {
        ;(window as any).currentRecognition.stop()
        setIsListening(false)
      }

      setTimeout(() => {
        speakQuestion(speechText)
      }, 300)
    }
  }, [currentIndex, voiceMode, questions])

  const speakQuestion = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      const voices = window.speechSynthesis.getVoices()
      const voice = voices.find(v => v.lang.includes('en') && v.name.includes('Google')) || voices.find(v => v.lang.includes('en'))
      if (voice) utterance.voice = voice

      if (isVoiceModeSession) {
        utterance.onend = () => {
          startSpeechRecognitionAutomatically()
        }
      }

      window.speechSynthesis.speak(utterance)
    }
  }

  const startSpeechRecognitionAutomatically = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) return

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = false
    recognition.lang = 'en-US'

    recognition.onstart = () => {
      setIsListening(true)
    }

    recognition.onresult = (event: any) => {
      const transcript = event.results[event.results.length - 1][0].transcript
      setAnswer((prev) => {
        const spacer = prev.trim() ? ' ' : ''
        return prev + spacer + transcript
      })
    }

    recognition.onerror = () => {
      setIsListening(false)
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    ;(window as any).currentRecognition = recognition
    recognition.start()
  }

  const toggleSpeechRecognition = () => {
    if (isListening) {
      if ((window as any).currentRecognition) {
        ;(window as any).currentRecognition.stop()
      }
      setIsListening(false)
    } else {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (!SpeechRecognition) {
        alert("Speech recognition is not supported in this browser. Please try Chrome, Edge, or Safari.")
        return
      }

      const recognition = new SpeechRecognition()
      recognition.continuous = true
      recognition.interimResults = false
      recognition.lang = 'en-US'

      recognition.onstart = () => {
        setIsListening(true)
      }

      recognition.onresult = (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript
        setAnswer((prev) => {
          const spacer = prev.trim() ? ' ' : ''
          return prev + spacer + transcript
        })
      }

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error)
        setIsListening(false)
      }

      recognition.onend = () => {
        setIsListening(false)
      }

      ;(window as any).currentRecognition = recognition
      recognition.start()
    }
  }

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Check if current question is a coding problem
  let codingProblem: any = null
  try {
    const parsed = JSON.parse(questions[currentIndex])
    if (parsed && parsed.title && parsed.description) {
      codingProblem = parsed
    }
  } catch (e) {
    // Not a coding problem JSON, treat as text
  }

  // Populate starter code if it's a coding problem
  useEffect(() => {
    if (questions[currentIndex]) {
      try {
        const parsed = JSON.parse(questions[currentIndex])
        if (parsed && parsed.starter_code) {
          setAnswer(parsed.starter_code)
        } else {
          setAnswer('')
        }
      } catch (e) {
        setAnswer('')
      }
    }
  }, [currentIndex, questions])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const resetCode = () => {
    if (codingProblem && codingProblem.starter_code) {
      setAnswer(codingProblem.starter_code)
    }
  }

  const submitAnswer = async () => {
    if (!answer.trim()) return
    setLoading(true)
    setEvaluation(null)
    try {
      const interviewId = parseInt(sessionStorage.getItem('interviewId') || '0')
      const res = await interviewAPI.submitAnswer({ interview_id: interviewId, answer })
      if (res.data.status === 'completed') {
        setFinished(true)
        setFeedback(res.data.feedback)
      } else {
        setCurrentIndex(res.data.current_index)
        setEvaluation(res.data.evaluation)
        if (!questions[res.data.current_index]) {
          const updatedQuestions = [...questions]
          updatedQuestions[res.data.current_index] = res.data.next_question
          sessionStorage.setItem('questions', JSON.stringify(updatedQuestions))
          setQuestions(updatedQuestions)
        }
      }
    } catch (err: any) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (questions.length === 0) {
    return <div className="flex items-center justify-center min-h-[60vh]">Loading session...</div>
  }

  if (isVoiceModeSession && !finished) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 flex flex-col items-center justify-center min-h-[80vh]">
        {/* Call Status Card */}
        <div className="bg-slate-905 text-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-800 flex flex-col items-center p-8 bg-slate-900">
          
          {/* Header Bar */}
          <div className="w-full flex items-center justify-between border-b border-slate-800 pb-4 mb-8">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-ping" />
              <span className="text-xs font-bold text-green-400 uppercase tracking-widest">Live AI Voice Interview</span>
            </div>
            <span className="text-xs font-semibold text-slate-405 uppercase tracking-wider font-mono text-slate-400">
              Q: {currentIndex + 1} / {questions.length} | {formatTime(elapsedTime)}
            </span>
          </div>

          {/* AI Avatar Visualizer Section */}
          <div className="flex flex-col items-center justify-center my-10 relative w-full">
            {/* Visualizer Wave Rings */}
            <div className={`absolute w-36 h-36 rounded-full border-2 border-indigo-500/30 transition-transform duration-500 ${
              isListening ? 'animate-ping scale-110' : 'scale-100'
            }`} />
            <div className={`absolute w-44 h-44 rounded-full border-2 border-indigo-600/10 transition-transform duration-700 ${
              isListening ? 'animate-ping scale-125' : 'scale-100'
            }`} />
            
            {/* AI Avatar */}
            <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-850 flex items-center justify-center shadow-lg border-2 border-indigo-400 z-10">
              <Sparkles className="w-12 h-12 text-white animate-pulse" />
            </div>

            <h3 className="font-extrabold text-white text-lg mt-6">AI Placement Lead</h3>
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mt-1.5">
              {loading ? 'Evaluating Response...' : isListening ? 'Listening... Speak your answer' : 'Speaking Question...'}
            </p>
          </div>

          {/* Subtitles (Question Text) */}
          <div className="w-full bg-slate-950/70 border border-slate-800 rounded-xl p-5 mb-6 text-center text-sm leading-relaxed text-slate-200">
            {questions[currentIndex]}
          </div>

          {/* Speech Transcript Output */}
          <div className="w-full min-h-[70px] bg-slate-950/30 rounded-lg p-4 border border-slate-800/40 text-center italic text-xs text-slate-400 max-h-[120px] overflow-y-auto flex items-center justify-center">
            {answer.trim() ? `"${answer}"` : isListening ? 'Listening for response... Start speaking now.' : 'Waiting for AI to finish speaking...'}
          </div>

          {/* Call Controls Bar */}
          <div className="flex items-center gap-6 mt-8">
            <button
              onClick={toggleSpeechRecognition}
              className={`p-4 rounded-full border-2 transition ${
                isListening 
                  ? 'bg-red-600 border-red-500 text-white hover:bg-red-700' 
                  : 'bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-700'
              }`}
              title={isListening ? "Mute Microphone" : "Unmute Microphone"}
            >
              {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            </button>

            <button
              onClick={submitAnswer}
              disabled={!answer.trim() || loading}
              className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-8 py-3.5 rounded-full font-bold shadow-lg transition flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              {currentIndex < questions.length - 1 ? 'Done Speaking (Next)' : 'Done Speaking (Finish)'}
            </button>

            <button
              onClick={() => {
                if ('speechSynthesis' in window) {
                  window.speechSynthesis.cancel()
                }
                navigate('/dashboard')
              }}
              className="p-4 rounded-full bg-slate-800 hover:bg-slate-700 text-red-500 border border-slate-700 transition"
              title="Hang Up Call"
            >
              <ArrowRight className="w-6 h-6 rotate-180" />
            </button>
          </div>

        </div>
      </div>
    )
  }

  if (finished && feedback) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-8 flex items-center gap-4">
          <CheckCircle className="w-8 h-8 text-green-600 animate-bounce" />
          <div>
            <h2 className="text-2xl font-bold text-green-900 animate-pulse">Interview Completed!</h2>
            <p className="text-green-700">Review your detailed performance report below</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 transition duration-300 hover:shadow-xl">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-yellow-500" />
            Final Score: {feedback.overall_score}/100
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 text-center border border-blue-200">
              <p className="text-xs text-blue-700 font-semibold uppercase tracking-wider">Technical</p>
              <p className="text-3xl font-extrabold text-blue-900 mt-1">{feedback.technical_score}</p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 text-center border border-green-200">
              <p className="text-xs text-green-700 font-semibold uppercase tracking-wider">Communication</p>
              <p className="text-3xl font-extrabold text-green-900 mt-1">{feedback.communication_score}</p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 text-center border border-purple-200">
              <p className="text-xs text-purple-700 font-semibold uppercase tracking-wider">Problem Solving</p>
              <p className="text-3xl font-extrabold text-purple-900 mt-1">{feedback.problem_solving_score}</p>
            </div>
            <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-4 text-center border border-yellow-200">
              <p className="text-xs text-yellow-700 font-semibold uppercase tracking-wider">Overall</p>
              <p className="text-3xl font-extrabold text-yellow-900 mt-1">{feedback.overall_score}</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="p-5 bg-slate-50 rounded-xl border border-slate-100">
              <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                Overall Summary
              </h4>
              <p className="text-gray-700 text-sm leading-relaxed">{feedback.summary || feedback.detailed_feedback}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 border border-green-100 rounded-xl bg-green-50/30">
                <h4 className="font-bold text-green-950 mb-3 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
                  Key Strengths
                </h4>
                <ul className="text-gray-700 text-sm space-y-2">
                  {feedback.strengths?.map((s: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <ChevronRight className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-5 border border-red-100 rounded-xl bg-red-50/30">
                <h4 className="font-bold text-red-950 mb-3 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  Areas for Improvement
                </h4>
                <ul className="text-gray-700 text-sm space-y-2">
                  {feedback.weaknesses?.map((s: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <ChevronRight className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-5 bg-gradient-to-br from-indigo-50 to-indigo-100/50 rounded-xl border border-indigo-200">
              <h4 className="font-bold text-indigo-950 mb-3 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-700" />
                Recommended Study & Actions
              </h4>
              <ul className="text-gray-700 text-sm space-y-2">
                {feedback.recommendations?.map((s: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 font-medium">
                    <span className="text-indigo-600 font-bold">•</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 flex gap-4">
            <button onClick={() => navigate('/dashboard')} className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition">
              Back to Dashboard
            </button>
            <button onClick={() => navigate('/interview/setup')} className="flex-1 border border-gray-300 py-3 rounded-lg font-semibold hover:bg-gray-50 transition">
              New Interview
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Render Coding Assessment split-pane UI
  if (codingProblem) {
    const lineCount = answer.split('\n').length
    const lineNumbers = Array.from({ length: Math.max(lineCount, 15) }, (_, i) => i + 1)

    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6 border-b border-gray-100 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Code className="w-6 h-6 text-indigo-600 animate-pulse" />
              Coding Challenge: {codingProblem.title}
            </h1>
            <p className="text-sm text-gray-500 mt-1">Difficulty: <span className="capitalize font-semibold text-indigo-600">{codingProblem.difficulty}</span></p>
          </div>
          <div className="flex items-center gap-4 bg-gray-50 px-4 py-2 rounded-lg border border-gray-200">
            <Clock className="w-4 h-4 text-gray-500" />
            <span className="font-mono font-medium text-gray-700 text-sm">{formatTime(elapsedTime)}</span>
            <span className="text-gray-300">|</span>
            <span className="text-xs text-gray-500 font-semibold uppercase">Challenge {currentIndex + 1} of {questions.length}</span>
          </div>
        </div>

        {/* Split Pane Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Pane - Instructions */}
          <div className="lg:col-span-5 bg-white border border-gray-200 rounded-xl p-6 shadow-sm overflow-y-auto max-h-[70vh] space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">Description</h3>
              <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">{codingProblem.description}</p>
            </div>

            {codingProblem.examples && codingProblem.examples.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Examples</h3>
                <div className="space-y-4">
                  {codingProblem.examples.map((ex: any, idx: number) => (
                    <div key={idx} className="bg-slate-50 border border-slate-200 rounded-lg p-4 font-mono text-xs">
                      <div className="font-semibold text-indigo-950 mb-1">Example {idx + 1}:</div>
                      <div className="text-gray-700"><span className="text-indigo-600 font-medium">Input:</span> {ex.input}</div>
                      <div className="text-gray-700"><span className="text-indigo-600 font-medium">Output:</span> {ex.output}</div>
                      {ex.explanation && (
                        <div className="text-gray-500 mt-2 italic font-sans"><span className="font-mono not-italic font-semibold text-slate-700">Explanation:</span> {ex.explanation}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Pane - Code Workspace */}
          <div className="lg:col-span-7 bg-slate-950 border border-slate-900 rounded-xl p-4 shadow-lg flex flex-col min-h-[500px]">
            {/* Editor Toolbar */}
            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Language:</span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-slate-900 border border-slate-800 text-slate-100 rounded-md text-xs px-2.5 py-1 focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="python">Python 3</option>
                  <option value="javascript">JavaScript (Node)</option>
                </select>
              </div>
              <button
                onClick={resetCode}
                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Code
              </button>
            </div>

            {/* Custom Code Editor */}
            <div className="flex-1 flex bg-slate-900 border border-slate-850 rounded-lg overflow-hidden min-h-[350px]">
              {/* Line Numbers */}
              <div className="bg-slate-950 py-3 pl-3 text-right select-none text-slate-600 font-mono text-sm leading-6 min-w-[2.5rem]">
                {lineNumbers.map((num) => (
                  <div key={num}>{num}</div>
                ))}
              </div>
              
              {/* Textarea Code Input */}
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                className="flex-1 px-4 py-3 bg-transparent text-slate-100 font-mono text-sm leading-6 border-none focus:ring-0 focus:outline-none resize-none min-h-[350px] whitespace-pre"
                placeholder="// Write your code solution here..."
                spellCheck="false"
              />
            </div>

            {evaluation && (
              <div className="bg-blue-900/20 border border-blue-800/40 rounded-lg p-4 mt-4 text-xs">
                <div className="flex items-center gap-2 mb-1.5">
                  <AlertCircle className="w-4 h-4 text-blue-400" />
                  <h3 className="font-bold text-blue-300">Answer Review</h3>
                </div>
                <p className="text-blue-200 leading-relaxed">{evaluation.feedback}</p>
                <div className="text-blue-400 font-semibold mt-1">Estimated accuracy: {evaluation.score}/100</div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-4 flex items-center justify-end">
              <button
                onClick={submitAnswer}
                disabled={!answer.trim() || loading}
                className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2 transition"
              >
                <Send className="w-4 h-4" />
                {loading ? 'Evaluating Code...' : currentIndex < questions.length - 1 ? 'Submit & Next' : 'Submit & Finish'}
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Fallback to default Q&A text interface
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Mock Interview</h1>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setVoiceMode(!voiceMode)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
              voiceMode 
                ? 'bg-indigo-55 border-indigo-200 text-indigo-700 bg-indigo-50' 
                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {voiceMode ? <Volume2 className="w-3.5 h-3.5 text-indigo-600 animate-bounce" /> : <VolumeX className="w-3.5 h-3.5" />}
            AI Voice Assistant: {voiceMode ? 'ON' : 'OFF'}
          </button>
          <span className="text-sm text-gray-500 font-medium">Question {currentIndex + 1} of {questions.length}</span>
        </div>
      </div>

      <div className="w-full bg-gray-200 rounded-full h-2 mb-8">
        <div className="bg-indigo-600 h-2 rounded-full transition-all" style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-150 p-8 mb-6">
        <div className="flex justify-between items-start gap-4 mb-6">
          <h2 className="text-xl font-medium text-gray-900 leading-relaxed">{questions[currentIndex]}</h2>
          {voiceMode && (
            <button
              onClick={() => speakQuestion(questions[currentIndex])}
              className="p-2 hover:bg-gray-100 rounded-full transition text-indigo-600 shrink-0"
              title="Repeat question"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          )}
        </div>

        {evaluation && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-blue-900">Answer Evaluation</h3>
            </div>
            <p className="text-blue-700 text-sm mb-2">{evaluation.feedback}</p>
            <div className="text-xs text-blue-600">Score: {evaluation.score}/100</div>
          </div>
        )}

        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-semibold text-gray-700">Your Response</label>
          <button
            type="button"
            onClick={toggleSpeechRecognition}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold border transition ${
              isListening
                ? 'bg-red-50 border-red-200 text-red-700 animate-pulse'
                : 'bg-indigo-55 border-indigo-100 text-indigo-700 hover:bg-indigo-100 bg-indigo-50'
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="w-4 h-4 text-red-650" />
                Stop Recording
              </>
            ) : (
              <>
                <Mic className="w-4 h-4 text-indigo-650 animate-pulse" />
                Speak Answer (Microphone)
              </>
            )}
          </button>
        </div>

        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent min-h-[150px] text-sm"
          placeholder={isListening ? "Listening... Speak your answer now." : "Type your answer here, or click the microphone to speak."}
        />

        <button
          onClick={submitAnswer}
          disabled={!answer.trim() || loading}
          className="w-full mt-4 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <Send className="w-5 h-5" />
          {loading ? 'Evaluating...' : currentIndex < questions.length - 1 ? 'Submit & Next' : 'Submit & Finish'}
        </button>
      </div>
    </div>
  )
}
