import { useCallback, useEffect, useState } from "react"
import Login from "./components/Login"
import Register from "./components/Register"
import SubjectSelection from "./components/SubjectSelection"
import AddQuestion from "./components/admin/AddQuestion"
import BulkUpload from "./components/admin/BulkUpload"
import "./App.css"

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [showRegister, setShowRegister] = useState(false)

  const [attempt, setAttempt] = useState<any>(null)
  const [selectedOptions, setSelectedOptions] = useState<any>({})
  const [result, setResult] = useState<any>(null)
  const [tests, setTests] = useState<any[]>([])
  const [test, setTest] = useState<any>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [timeLeft, setTimeLeft] = useState(0)
  const [showSubmitConfirmation, setShowSubmitConfirmation] = useState(false)
  const [attemptHistory, setAttemptHistory] = useState<any[]>([])
  const [showHistory, setShowHistory] = useState(false)

  const [selectedSubject, setSelectedSubject] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState("subjects")
  const [selectedChapter, setSelectedChapter] = useState<string | null>(null)
  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(null)
  const [practiceQuestions, setPracticeQuestions] = useState<any[]>([])
  const [loadingPracticeQuestions, setLoadingPracticeQuestions] = useState(false)
  const [practiceError, setPracticeError] = useState("")
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({})
  const [chapters, setChapters] = useState<any[]>([])
  const [selectedPracticeMode, setSelectedPracticeMode] = useState<string | null>(null)

  const loadPracticeQuestions = async (chapterId: number) => {
    setLoadingPracticeQuestions(true)
    setPracticeError("")

    try {
      const response = await fetch(
        `http://localhost:8081/chapters/${chapterId}/questions`
      )

      if (!response.ok) {
        throw new Error("Failed to load practice questions")
      }

      const data = await response.json()
      setPracticeQuestions(data)
    } catch (error) {
      console.error("Failed to load practice questions:", error)
      setPracticeError("Unable to load practice questions.")
    } finally {
      setLoadingPracticeQuestions(false)
    }
  }

  const filteredChapters = chapters.filter(
    (chapter: any) => chapter.subject?.name === selectedSubject
  )

  const chapterIcons: Record<string, string> = {
    "Units and Measurements": "📏",
    "Kinematics": "🏃",
    "Laws of Motion": "⚖️",
    "Work, Energy and Power": "⚡",
    "Rotational Motion": "⚙️",
    "Gravitation": "🌍",
    "Thermodynamics": "🌡️",
    "Oscillations and Waves": "〰️",
    "Electrostatics": "🔋",
    "Current Electricity": "💡",
    "Magnetism": "🧲",
    "Optics": "🔭",
    "Modern Physics": "⚛️"
  }

  useEffect(() => {
    const loadTests = async () => {
      try {
        const response = await fetch("http://localhost:8081/tests")
        if (!response.ok) throw new Error("Failed to load tests")
        setTests(await response.json())
      } catch (error) {
        if (error instanceof Error) {
          alert(error.message)
        } else {
          alert("Could not load tests. Please try again.")
        }
      }
    }

    loadTests()
  }, [])

  useEffect(() => {
    const loadChapters = async () => {
      try {
        const response = await fetch("http://localhost:8081/chapters")

        if (!response.ok) {
          throw new Error("Failed to load chapters")
        }

        setChapters(await response.json())
      } catch (error) {
        console.error("Failed to load chapters:", error)
      }
    }

    loadChapters()
  }, [])

  const loadAttemptHistory = async () => {
    try {
      const response = await fetch("http://localhost:8081/attempts")
      if (!response.ok) throw new Error("Failed to load attempt history")
      setAttemptHistory(await response.json())
    } catch (error) {
      console.error("Failed to load attempt history:", error)
    }
  }

  useEffect(() => {
    loadAttemptHistory()
  }, [])

  useEffect(() => {
    const loadActiveAttempt = async () => {
      try {
        const response = await fetch("http://localhost:8081/attempts/active")
        if (!response.ok) throw new Error("Failed to load active attempt")

        const text = await response.text()

        if (!text.trim()) {
          setAttempt(null)
          return
        }

        const data = JSON.parse(text)

        if (data) {
          setAttempt(data)
          setTest(data.test)
          setShowHistory(false)

          const elapsedSeconds = Math.floor(
            (Date.now() - new Date(data.startedAt).getTime()) / 1000
          )

          const totalSeconds = data.test.durationMinutes * 60
          setTimeLeft(Math.max(totalSeconds - elapsedSeconds, 0))
        }
      } catch (error) {
        console.error("Failed to load active attempt:", error)
      }
    }

    loadActiveAttempt()
  }, [])

  useEffect(() => {
    if (!attempt || result) return

    const loadAnswers = async () => {
      try {
        const response = await fetch(
          `http://localhost:8081/attempt-answers/${attempt.id}`
        )

        if (!response.ok) return

        const data = await response.json()
        const answers: Record<number, number> = {}

        data.forEach((answer: any) => {
          if (answer.selectedOption) {
            answers[answer.question.id] = answer.selectedOption.id
          }
        })

        setSelectedOptions((previous: any) => ({
          ...previous,
          ...answers
        }))
      } catch (error) {
        console.error("Failed to load answers:", error)
      }
    }

    loadAnswers()

    const syncTimer = setInterval(loadAnswers, 1000)

    return () => clearInterval(syncTimer)
  }, [attempt, result])

  useEffect(() => {
    if (!attempt || result) return

    const timer = setInterval(() => {
      setTimeLeft((previousTime) => Math.max(previousTime - 1, 0))
    }, 1000)

    return () => clearInterval(timer)
  }, [attempt, result])

  const startTest = async (selectedTest: any = test) => {
    if (!selectedTest) return

    try {
      const response = await fetch(
        `http://localhost:8081/attempts/start/${selectedTest.id}`,
        { method: "POST" }
      )

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || "Failed to start test")
      }

      const data = await response.json()

      setAttempt(data)
      setResult(null)
      setSelectedOptions({})
      setCurrentQuestionIndex(0)
      setShowSubmitConfirmation(false)
      setShowHistory(false)
      setTimeLeft(selectedTest.durationMinutes * 60)
    } catch (error) {
      console.error(error)
      alert(
        error instanceof Error
          ? error.message
          : "Could not start the test"
      )
    }
  }

  const selectOption = async (questionId: number, optionId: number) => {
    setSelectedOptions((previous: any) => ({
      ...previous,
      [questionId]: optionId
    }))

    try {
      const response = await fetch("http://localhost:8081/attempt-answers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptId: attempt.id,
          questionId,
          optionId
        })
      })

      if (!response.ok) throw new Error("Failed to save answer")
    } catch (error) {
      console.error(error)
      alert("Could not save your answer")
    }
  }

  const submitTest = useCallback(async () => {
    if (!attempt) return

    try {
      for (const question of attempt.test.questions) {
        const selectedOptionId = selectedOptions[question.id]

        if (selectedOptionId === undefined || selectedOptionId === null) {
          continue
        }

        const response = await fetch("http://localhost:8081/attempt-answers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            attemptId: attempt.id,
            questionId: question.id,
            optionId: selectedOptionId
          })
        })

        if (!response.ok) throw new Error("Failed to save answer")
      }

      const submitResponse = await fetch(
        `http://localhost:8081/attempts/submit/${attempt.id}`,
        { method: "POST" }
      )

      if (!submitResponse.ok) throw new Error("Failed to submit attempt")

      const resultResponse = await fetch(
        `http://localhost:8081/attempts/${attempt.id}/result`
      )

      if (!resultResponse.ok) throw new Error("Failed to get result")

      setResult(await resultResponse.json())
      setShowSubmitConfirmation(false)
      await loadAttemptHistory()
    } catch (error) {
      console.error(error)
      alert("Failed to submit test")
    }
  }, [attempt, selectedOptions])

  useEffect(() => {
    if (attempt && !result && timeLeft === 0) {
      alert("Time is up! Submitting your test.")
      submitTest()
    }
  }, [attempt, result, timeLeft, submitTest])

  const viewPreviousResult = async (historyItem: any) => {
    try {
      let historyTest = tests.find(
        (item: any) => item.title === historyItem.testTitle
      )

      if (!historyTest) {
        const testsResponse = await fetch("http://localhost:8081/tests")
        if (!testsResponse.ok) throw new Error("Failed to load tests")

        const testsData = await testsResponse.json()
        setTests(testsData)

        historyTest = testsData.find(
          (item: any) => item.title === historyItem.testTitle
        )
      }

      if (!historyTest) {
        alert("Could not find the test for this attempt.")
        return
      }

      const resultResponse = await fetch(
        `http://localhost:8081/attempts/${historyItem.attemptId}/result`
      )

      if (!resultResponse.ok) {
        throw new Error("Failed to load previous result")
      }

      const resultData = await resultResponse.json()

      const answersResponse = await fetch(
        `http://localhost:8081/attempt-answers/${historyItem.attemptId}`
      )

      if (!answersResponse.ok) {
        throw new Error("Failed to load previous answers")
      }

      const answersData = await answersResponse.json()
      const answers: any = {}

      for (const answer of answersData) {
        if (answer.selectedOption) {
          answers[answer.question.id] = answer.selectedOption.id
        }
      }

      setAttempt({ id: historyItem.attemptId, test: historyTest })
      setTest(historyTest)
      setSelectedOptions(answers)
      setCurrentQuestionIndex(0)
      setResult(resultData)
      setShowHistory(false)
      setShowSubmitConfirmation(false)
      setTimeLeft(0)
    } catch (error) {
      console.error("Failed to view previous result:", error)
      alert("Could not load the previous result.")
    }
  }

  const backToTests = async () => {
    setAttempt(null)
    setResult(null)
    setSelectedOptions({})
    setCurrentQuestionIndex(0)
    setTest(null)
    setTimeLeft(0)
    setShowSubmitConfirmation(false)
    setShowHistory(false)
    await loadAttemptHistory()
  }

  const currentQuestion = attempt
    ? attempt.test.questions[currentQuestionIndex]
    : null

  const answeredCount = attempt
    ? attempt.test.questions.filter(
        (question: any) =>
          selectedOptions[question.id] !== undefined &&
          selectedOptions[question.id] !== null
      ).length
    : 0

  if (!isLoggedIn) {
    if (showRegister) {
      return (
        <Register
          onLoginClick={() => setShowRegister(false)}
        />
      )
    }

    return (
      <Login
        onLoginSuccess={() => setIsLoggedIn(true)}
        onRegisterClick={() => setShowRegister(true)}
      />
    )
  }

  return (
    <div className="dashboard">
      <style>{`
        .mock-tests-page {
          max-width: 1100px;
          margin: 28px auto;
          padding: 28px;
          background: #ffffff;
          border-radius: 12px;
          box-shadow: 0 2px 10px rgba(15, 23, 42, 0.06);
        }
        .mock-tests-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          margin-bottom: 26px;
        }
        .mock-breadcrumb {
          color: #64748b;
          font-size: 13px;
          margin: 0 0 20px;
        }
        .mock-tests-heading h2 {
          color: #172033;
          font-size: 28px;
          margin: 0 0 8px;
        }
        .mock-tests-heading p:not(.mock-breadcrumb) {
          color: #64748b;
          margin: 0;
        }
        .mock-test-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }
        .mock-test-card {
          min-width: 0;
          padding: 20px;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          background: #ffffff;
        }
        .mock-test-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 16px;
        }
        .mock-test-tag {
          display: inline-block;
          padding: 5px 10px;
          border-radius: 6px;
          background: #2563c7;
          color: #ffffff;
          font-size: 12px;
        }
        .mock-test-status {
          color: #64748b;
          font-size: 13px;
        }
        .mock-test-best {
          padding: 4px 8px;
          border-radius: 5px;
          background: #dcfce7;
          color: #166534;
          font-size: 13px;
        }
        .mock-test-card h3 {
          margin: 0 0 14px;
          color: #1e293b;
          font-size: 18px;
        }
        .mock-test-details {
          display: flex;
          flex-wrap: wrap;
          gap: 8px 14px;
          margin-bottom: 20px;
          color: #64748b;
          font-size: 13px;
        }
        .start-mock-test-button {
          width: 100%;
          padding: 11px 16px;
          border: 0;
          border-radius: 7px;
          background: #117d72;
          color: #ffffff;
          font-size: 14px;
          cursor: pointer;
        }
        .start-mock-test-button:hover {
          background: #0d6b62;
        }
        .history-button {
          padding: 9px 14px;
          border: 1px solid #cbd5e1;
          border-radius: 7px;
          background: #ffffff;
          color: #334155;
          cursor: pointer;
        }
        .no-tests-message {
          color: #64748b;
          padding: 18px 0;
        }
        .mock-test-history {
          margin-top: 28px;
          padding-top: 20px;
          border-top: 1px solid #e2e8f0;
        }
        .history-card {
          padding: 16px;
          margin-top: 12px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
        }
        .history-card h4 {
          margin: 0 0 10px;
        }
        @media (max-width: 700px) {
          .mock-tests-page {
            margin: 16px auto;
            padding: 18px;
          }
          .mock-tests-heading {
            align-items: flex-start;
            flex-direction: column;
          }
          .mock-test-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
     {!attempt && !result &&
       currentPage !== "subjects" &&
       currentPage !== "full-mock" &&
       currentPage !== "admin" && (
        <button
          type="button"
          className="back-button"
          onClick={() => {
            setCurrentPage("subjects")
            setSelectedSubject(null)
            setSelectedChapter(null)
            setSelectedChapterId(null)
          }}
        >
          ← Back to Subjects
        </button>
      )}

      <div
        className="dashboard-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "20px"
        }}
      >
        <div>
          <h1 className="dashboard-title">JEE Mock Platform</h1>
          <p className="dashboard-subtitle">
            Prepare smarter. Practice better. Achieve your JEE goals.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            gap: "12px",
            alignItems: "center",
            marginLeft: "auto",
            flexShrink: 0,
            position: "static"
          }}
        >
         {currentPage === "subjects" && (
          <button
            type="button"
            onClick={() => setCurrentPage("admin")}
            style={{
              backgroundColor: "#FFFFFF",
              color: "#0759A6",
              border: "2px solid #FFFFFF",
              padding: "12px 22px",
              borderRadius: "8px",
              fontWeight: "bold",
              cursor: "pointer",
              position: "static",
              flexShrink: 0
            }}
          >
            Admin
          </button>
          )}

          {currentPage === "full-mock" && (
            <button
              type="button"
              onClick={() => {
                setCurrentPage("subjects")
                setSelectedSubject(null)
                setSelectedChapter(null)
                setSelectedChapterId(null)
                setSelectedPracticeMode(null)
                setTest(null)
              }}
              style={{
                backgroundColor: "#FFFFFF",
                color: "#0759A6",
                border: "2px solid #FFFFFF",
                padding: "12px 22px",
                borderRadius: "8px",
                fontWeight: "bold",
                cursor: "pointer"
              }}
            >
              ← Back to Subjects
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setIsLoggedIn(false)
              setShowRegister(false)
            }}
            style={{
              backgroundColor: "#222222",
              color: "#FFFFFF",
              border: "2px solid #FFFFFF",
              padding: "12px 22px",
              borderRadius: "8px",
              fontWeight: "bold",
              cursor: "pointer",
              position: "static",
              flexShrink: 0
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {!attempt && !result && (
        <>
          {currentPage === "subjects" && (
            <div className="dashboard-welcome">
              <span className="welcome-label">ONLINE MOCK TEST</span>
              <h1>Welcome back, Student!</h1>
              <p>
                Prepare smarter. Practice better. Achieve your JEE goals.
              </p>
            </div>
          )}

          {currentPage === "subjects" && (
            <SubjectSelection
              onSelectSubject={(subject) => {
                setSelectedSubject(subject)
                setSelectedChapter(null)
                setSelectedPracticeMode("Full JEE Mock Test")
                setSelectedChapterId(null)
                setTest(null)
                setShowHistory(false)
                setCurrentPage("full-mock")
              }}
            />
          )}

     {currentPage === "admin" && (
       <main className="admin-page">

         <div className="admin-page-header">
           <div>
             <p className="admin-eyebrow">ADMINISTRATION</p>
             <h1>Question Management</h1>
             <p className="admin-description">
               Create questions and manage your JEE mock test question bank.
             </p>
           </div>

           <button
             type="button"
             className="admin-back-button"
             onClick={() => setCurrentPage("subjects")}
           >
             ← Back to Dashboard
           </button>
         </div>

         <section className="admin-content-card">
           <div className="admin-section-heading">
             <div className="admin-section-icon">＋</div>
             <div>
               <h2>Add New Question</h2>
               <p>Create a question with four options and an explanation.</p>
             </div>
           </div>

           <AddQuestion />
         </section>

         <section className="admin-content-card">
           <div className="admin-section-heading">
             <div className="admin-section-icon">↑</div>
             <div>
               <h2>Bulk Upload Questions</h2>
               <p>
                 Upload a CSV file containing your JEE mock test questions.
               </p>
             </div>
           </div>

           <BulkUpload />
         </section>

       </main>
     )}
          {currentPage === "chapters" && selectedSubject && (
            <section className="chapter-selection">
              <div className="subject-heading">
                <h2>{selectedSubject} Chapters</h2>
                <p>Select a chapter to focus your practice.</p>
              </div>

              <div className="continuous-practice-bar">
                <button
                  className="continuous-practice-button"
                  onClick={() => {
                    setSelectedPracticeMode("Chapter-wise")
                    setCurrentPage("modes")
                  }}
                >
                  <span className="continuous-icon">🔁</span>
                  Continuous Practice
                </button>
              </div>

              <button
                type="button"
                className="back-button"
                onClick={() => {
                  setCurrentPage("subjects")
                  setSelectedSubject(null)
                  setSelectedChapter(null)
                  setSelectedChapterId(null)
                  setSelectedPracticeMode(null)
                }}
              >
                ← Back to Subjects
              </button>

              <div className="chapter-grid">
                {filteredChapters.map((chapter: any, index: number) => (
                  <div
                    className={`chapter-card ${
                      selectedChapter === chapter.id ? "chapter-card-selected" : ""
                    }`}
                    key={chapter.id}
                  >
                    <div className="chapter-number">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <div className="chapter-details">
                      <h3>
                        <span style={{ marginRight: "9px" }}>
                          {chapterIcons[chapter.name] || "📘"}
                        </span>
                        {chapter.name}
                      </h3>
                      <p>Chapter practice</p>
                    </div>

                    <button
                      type="button"
                      className="chapter-practice-button"
                      onClick={() => {
                        setSelectedChapter(chapter.name)
                        setSelectedChapterId(chapter.id)
                        setSelectedPracticeMode("Chapter-wise")
                        setTest(null)
                        setCurrentPage("modes")
                      }}
                    >
                      Practice
                    </button>
                  </div>
                ))}
              </div>

              <button
                className="continue-button"
                onClick={() => setCurrentPage("modes")}
              >
                Continue to Practice Modes →
              </button>
            </section>
          )}

          {/* PRACTICE MODE SELECTION */}
          {currentPage === "modes" && selectedSubject && (
            <section className="practice-mode-section">
              <button
                type="button"
                className="back-button"
                onClick={() => setCurrentPage("chapters")}
              >
                ← Back to Chapters
              </button>

              <div className="practice-mode-heading">
                <h2>{selectedSubject} Preparation</h2>
                <h3>Choose Your Test Mode</h3>
                <p>Select a practice mode that matches your preparation goals.</p>
              </div>

              <div className="practice-mode-grid">
                <button
                  type="button"
                  className={`practice-mode-card ${
                    selectedPracticeMode === "Chapter-wise"
                      ? "practice-mode-selected"
                      : ""
                  }`}
                  onClick={() => {
                    if (selectedChapterId !== null) {
                      loadPracticeQuestions(selectedChapterId)
                    }

                    setSelectedPracticeMode("Chapter-wise")
                    setCurrentPage("chapter-practice")
                  }}
                >
                  <span className="practice-mode-icon">📚</span>
                  <strong>Chapter-wise Practice</strong>
                  <span>
                    Focus on one chapter at a time and strengthen your concepts.
                  </span>
                  <span className="practice-mode-action">
                    Practice by Chapter →
                  </span>
                </button>

                <button
                  type="button"
                  className={`practice-mode-card ${
                    selectedPracticeMode === "Subject-wise"
                      ? "practice-mode-selected"
                      : ""
                  }`}
                  onClick={() => {
                    setSelectedPracticeMode("Subject-wise")
                    setCurrentPage("subject-practice")
                  }}
                >
                  <span className="practice-mode-icon">🎯</span>
                  <strong>Subject-wise Test</strong>
                  <span>
                    Test your understanding of the complete {selectedSubject} subject.
                  </span>
                  <span className="practice-mode-action">
                    Explore Subject Test →
                  </span>
                </button>

                <button
                  type="button"
                  className={`practice-mode-card ${
                    selectedPracticeMode === "Full JEE Mock Test"
                      ? "practice-mode-selected"
                      : ""
                  }`}
                  onClick={() => {
                    setSelectedPracticeMode("Full JEE Mock Test")
                    setTest(null)
                    setShowHistory(false)
                    setCurrentPage("full-mock")
                  }}
                >
                  <span className="practice-mode-icon">📝</span>
                  <strong>Full JEE Mock Test</strong>
                  <span>
                    Attempt a complete JEE-style exam with a timer and marking scheme.
                  </span>
                  <span className="practice-mode-action">
                    Explore Mock Tests →
                  </span>
                </button>

                <button
                  type="button"
                  className={`practice-mode-card ${
                    selectedPracticeMode === "Previous Year Questions"
                      ? "practice-mode-selected"
                      : ""
                  }`}
                  onClick={() =>
                    setSelectedPracticeMode("Previous Year Questions")
                  }
                >
                  <span className="practice-mode-icon">📖</span>
                  <strong>Previous Year Questions</strong>
                  <span>
                    Practise JEE Main previous-year questions by year, subject and chapter.
                  </span>
                  <span className="practice-mode-action">
                    Explore PYQs →
                  </span>
                </button>
              </div>

              {selectedPracticeMode === "Chapter-wise" && (
                <div className="practice-info">
                  {selectedChapter ? (
                    <div>
                      <div className="practice-info-icon">📚</div>
                      <h3>Ready to practice?</h3>
                      <p>
                        Subject: <strong>{selectedSubject}</strong>
                      </p>
                      <p>
                        Chapter: <strong>{selectedChapter}</strong>
                      </p>
                      <p className="practice-status">
                        Chapter practice questions are being prepared.
                      </p>
                      <button
                        type="button"
                        className="practice-start-button"
                        disabled
                      >
                        Practice Questions Coming Soon
                      </button>
                    </div>
                  ) : (
                    <p>Please go back and select a chapter first.</p>
                  )}
                </div>
              )}

              {selectedPracticeMode === "Subject-wise" && (
                <div className="practice-info">
                  <h3>{selectedSubject} Subject Test</h3>
                  <p>
                    Subject-wise questions need to be connected to your backend
                    before this test can start.
                  </p>
                </div>
              )}

              {selectedPracticeMode === "Previous Year Questions" && (
                <div className="practice-info">
                  <h3>📖 JEE Previous Year Questions</h3>
                  <p>
                    Practise previous-year questions for {selectedSubject}.
                  </p>
                  <p>
                    Year-wise and chapter-wise questions need to be connected
                    to your question database.
                  </p>
                </div>
              )}
            </section>
          )}

          {/* CHAPTER-WISE PRACTICE */}
          {currentPage === "chapter-practice" && (
            <div>
              <button
                type="button"
                className="back-button"
                onClick={() => setCurrentPage("modes")}
              >
                ← Back to Practice Modes
              </button>

              <h2>Chapter-wise Practice</h2>

              <p>Subject: <strong>{selectedSubject}</strong></p>
              <p>Chapter: <strong>{selectedChapter}</strong></p>

              {loadingPracticeQuestions && (
                <p>Loading questions...</p>
              )}

              {practiceError && (
                <p>{practiceError}</p>
              )}

              {!loadingPracticeQuestions &&
                !practiceError &&
                practiceQuestions.length === 0 && (
                  <p>No questions available for this chapter.</p>
                )}

              {practiceQuestions.map((question: any, index: number) => (
                <div
                  key={question.id}
                  className="practice-question-card"
                >
                  <h3>Question {index + 1}</h3>

                  <p>{question.questionText}</p>

                  {question.options.map((option: any) => (
                    <label
                      key={option.id}
                      style={{ display: "block", marginBottom: "10px" }}
                    >
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        checked={selectedAnswers[question.id] === option.id}
                        onChange={() =>
                          setSelectedAnswers(previous => ({
                            ...previous,
                            [question.id]: option.id
                          }))
                        }
                      />
                      {" "}{option.optionText}
                    </label>
                  ))}
                </div>
              ))}
            </div>
          )}

          {/* SUBJECT MOCK TESTS */}
          {currentPage === "full-mock" && selectedSubject && (
            <section className="mock-tests-page">
              <div className="mock-tests-heading">
                <div>
                  <p className="mock-breadcrumb">Home / Subjects / {selectedSubject}</p>
                  <h2>{selectedSubject} Mock Tests</h2>
                  <p>Select a mock test below to begin.</p>
                </div>

                <button
                  type="button"
                  className="history-button"
                  onClick={() => {
                    setShowHistory(!showHistory)
                    if (!showHistory) loadAttemptHistory()
                  }}
                >
                  {showHistory ? "Hide History" : "Test History"}
                </button>
              </div>

              {tests.filter((item: any) =>
                item.title.toLowerCase().includes(selectedSubject.toLowerCase())
              ).length === 0 && (
                <p className="no-tests-message">
                  No {selectedSubject} mock tests are available yet.
                </p>
              )}

              <div className="mock-test-grid">
                {tests
                  .filter((item: any) =>
                    item.title.toLowerCase().includes(selectedSubject.toLowerCase())
                  )
                  .map((item: any) => {
                    const previousAttempts = attemptHistory.filter(
                      (historyItem: any) =>
                        historyItem.testTitle === item.title &&
                        historyItem.submittedAt !== null
                    )

                    const bestAttempt = previousAttempts.reduce(
                      (best: any, current: any) =>
                        !best || current.score > best.score ? current : best,
                      null
                    )

                    const totalMarks = item.questions.length * 4

                    return (
                      <article className="mock-test-card" key={item.id}>
                        <div className="mock-test-card-top">
                          <span className="mock-test-tag">JEE Main Pattern</span>
                          <span className={bestAttempt ? "mock-test-best" : "mock-test-status"}>
                            {bestAttempt
                              ? `Best: ${bestAttempt.score} / ${totalMarks}`
                              : "Not Attempted"}
                          </span>
                        </div>

                        <h3>{item.title}</h3>

                        <div className="mock-test-details">
                          <span>◉ {item.questions.length} Questions</span>
                          <span>◷ {item.durationMinutes} Mins</span>
                          <span>▤ {totalMarks} Marks (+4 / -1)</span>
                        </div>

                        <button
                          type="button"
                          className="start-mock-test-button"
                          onClick={() => {
                            setTest(item)
                            startTest(item)
                          }}
                        >
                          {bestAttempt ? "Retake Mock Test" : "Start Mock Test"} →
                        </button>
                      </article>
                    )
                  })}
              </div>

              {showHistory && (
                <section className="mock-test-history">
                  <h3>Test History</h3>

                  {attemptHistory.length === 0 && (
                    <p>No test attempts found.</p>
                  )}

                  {[...attemptHistory].reverse().map((historyItem: any) => {
                    const isCompleted = historyItem.submittedAt !== null

                    return (
                      <div className="history-card" key={historyItem.attemptId}>
                        <h4>{historyItem.testTitle}</h4>
                        <p>
                          <strong>Score:</strong>{" "}
                          {isCompleted
                            ? `${historyItem.score} / ${historyItem.totalQuestions * 4}`
                            : "Not submitted"}
                        </p>
                        <p>
                          <strong>Started:</strong>{" "}
                          {new Date(historyItem.startedAt).toLocaleString()}
                        </p>
                        <p>
                          <strong>Status:</strong>{" "}
                          {isCompleted ? "Completed" : "In Progress"}
                        </p>

                        {isCompleted && (
                          <button
                            type="button"
                            onClick={() => viewPreviousResult(historyItem)}
                          >
                            View Result
                          </button>
                        )}
                      </div>
                    )
                  })}
                </section>
              )}
            </section>
          )}

        </>
      )}

      {/* PROFESSIONAL TEST SCREEN */}
      {attempt && !result && currentQuestion && (
        <div
          style={{
            maxWidth: "1400px",
            margin: "0 auto",
            padding: "8px 0 30px",
            color: "#172033"
          }}
        >
          {/* Test heading and timer */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "16px",
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              padding: "18px 22px",
              marginBottom: "18px",
              boxShadow: "0 3px 12px rgba(15, 23, 42, 0.05)"
            }}
          >
            <div>
              <div style={{ color: "#64748b", fontSize: "13px", fontWeight: 700, letterSpacing: "0.06em" }}>
                JEE MOCK EXAM
              </div>
              <h2 style={{ margin: "5px 0 0", fontSize: "21px", color: "#172554" }}>
                {attempt.test.title}
              </h2>
              <p style={{ margin: "5px 0 0", color: "#64748b", fontSize: "13px" }}>
                Answer each question and submit when you are finished.
              </p>
            </div>

            <div
              style={{
                minWidth: "150px",
                textAlign: "center",
                padding: "11px 18px",
                borderRadius: "12px",
                background: timeLeft <= 300 ? "#fff1f2" : "#eff6ff",
                border: `1px solid ${timeLeft <= 300 ? "#fecdd3" : "#bfdbfe"}`
              }}
            >
              <div style={{ fontSize: "11px", fontWeight: 800, letterSpacing: "0.08em", color: timeLeft <= 300 ? "#be123c" : "#1d4ed8" }}>
                TIME REMAINING
              </div>
              <div
                style={{
                  fontSize: "28px",
                  fontWeight: 800,
                  fontVariantNumeric: "tabular-nums",
                  color: timeLeft <= 300 ? "#be123c" : "#1e3a8a",
                  marginTop: "2px"
                }}
              >
                {String(Math.floor(timeLeft / 60)).padStart(2, "0")}:
                {String(timeLeft % 60).padStart(2, "0")}
              </div>
            </div>
          </div>

          {/* Marking scheme and progress */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "12px",
              padding: "13px 18px",
              marginBottom: "18px"
            }}
          >
            <div style={{ fontSize: "13px", color: "#475569" }}>
              <strong style={{ color: "#172554" }}>Marking scheme:</strong>
              <span style={{ color: "#15803d", marginLeft: "10px", fontWeight: 700 }}>+4 Correct</span>
              <span style={{ color: "#dc2626", marginLeft: "10px", fontWeight: 700 }}>−1 Wrong</span>
              <span style={{ marginLeft: "10px" }}>0 Unanswered</span>
            </div>
            <div style={{ minWidth: "190px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#64748b", marginBottom: "6px" }}>
                <span>Test progress</span>
                <strong style={{ color: "#1e293b" }}>
                  {answeredCount} / {attempt.test.questions.length} answered
                </strong>
              </div>
              <div style={{ height: "7px", borderRadius: "99px", background: "#e2e8f0", overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%",
                    width: `${attempt.test.questions.length ? (answeredCount / attempt.test.questions.length) * 100 : 0}%`,
                    background: "#2563eb",
                    borderRadius: "99px",
                    transition: "width 0.2s ease"
                  }}
                />
              </div>
            </div>
          </div>

          {/* Main question and palette layout */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "18px",
              alignItems: "stretch"
            }}
          >
            {/* Question panel */}
            <section
              style={{
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "14px",
                padding: "clamp(18px, 3vw, 30px)",
                minHeight: "430px",
                flex: "1 1 650px",
                boxSizing: "border-box",
                boxShadow: "0 3px 12px rgba(15, 23, 42, 0.04)"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "22px" }}>
                <span style={{ color: "#1d4ed8", background: "#eff6ff", borderRadius: "7px", padding: "6px 10px", fontSize: "12px", fontWeight: 800 }}>
                  QUESTION {currentQuestionIndex + 1}
                </span>
                <span style={{ color: "#64748b", fontSize: "13px" }}>
                  {currentQuestionIndex + 1} of {attempt.test.questions.length}
                </span>
              </div>

              <h2
                style={{
                  fontSize: "clamp(19px, 2.2vw, 24px)",
                  lineHeight: 1.55,
                  color: "#172554",
                  fontWeight: 700,
                  margin: "0 0 28px"
                }}
              >
                {currentQuestion.questionText}
              </h2>

              <div style={{ display: "grid", gap: "12px" }}>
                {currentQuestion.options.map((option: any, index: number) => {
                  const isSelected = selectedOptions[currentQuestion.id] === option.id
                  return (
                    <label
                      key={option.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "13px",
                        border: isSelected ? "2px solid #2563eb" : "1px solid #dbe3ef",
                        borderRadius: "10px",
                        padding: "15px 16px",
                        background: isSelected ? "#eff6ff" : "#ffffff",
                        cursor: "pointer",
                        transition: "all 0.15s ease"
                      }}
                    >
                      <input
                        type="radio"
                        name={`question-${currentQuestion.id}`}
                        value={option.id}
                        checked={isSelected}
                        onChange={() => selectOption(currentQuestion.id, option.id)}
                        style={{ width: "17px", height: "17px", accentColor: "#2563eb", flexShrink: 0 }}
                      />
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "29px",
                          height: "29px",
                          flexShrink: 0,
                          borderRadius: "8px",
                          background: isSelected ? "#2563eb" : "#f1f5f9",
                          color: isSelected ? "#ffffff" : "#475569",
                          fontSize: "13px",
                          fontWeight: 800
                        }}
                      >
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span style={{ color: "#334155", fontSize: "15px", lineHeight: 1.5, fontWeight: isSelected ? 700 : 500 }}>
                        {option.optionText}
                      </span>
                    </label>
                  )
                })}
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", marginTop: "34px", paddingTop: "20px", borderTop: "1px solid #edf1f6" }}>
                <button
                  type="button"
                  onClick={() => setCurrentQuestionIndex(currentQuestionIndex - 1)}
                  disabled={currentQuestionIndex === 0}
                  style={{
                    padding: "11px 18px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    background: currentQuestionIndex === 0 ? "#f1f5f9" : "#ffffff",
                    color: currentQuestionIndex === 0 ? "#94a3b8" : "#334155",
                    fontWeight: 700,
                    cursor: currentQuestionIndex === 0 ? "not-allowed" : "pointer"
                  }}
                >
                  ← Previous
                </button>

                {currentQuestionIndex < attempt.test.questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentQuestionIndex(currentQuestionIndex + 1)}
                    style={{
                      padding: "11px 22px",
                      borderRadius: "8px",
                      border: "1px solid #1d4ed8",
                      background: "#2563eb",
                      color: "#ffffff",
                      fontWeight: 700,
                      cursor: "pointer"
                    }}
                  >
                    Save & Next →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowSubmitConfirmation(true)}
                    style={{
                      padding: "11px 22px",
                      borderRadius: "8px",
                      border: "1px solid #047857",
                      background: "#047857",
                      color: "#ffffff",
                      fontWeight: 700,
                      cursor: "pointer"
                    }}
                  >
                    Review & Submit
                  </button>
                )}
              </div>
            </section>

            {/* Question palette */}
            <aside
              style={{
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "14px",
                padding: "20px",
                flex: "1 1 260px",
                maxWidth: "340px",
                boxSizing: "border-box",
                boxShadow: "0 3px 12px rgba(15, 23, 42, 0.04)"
              }}
            >
              <h3 style={{ margin: "0 0 5px", color: "#172554", fontSize: "17px" }}>
                Question palette
              </h3>
              <p style={{ margin: "0 0 18px", color: "#64748b", fontSize: "12px" }}>
                Select a number to navigate.
              </p>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: "8px" }}>
                {attempt.test.questions.map((question: any, index: number) => {
                  const isAnswered =
                    selectedOptions[question.id] !== undefined &&
                    selectedOptions[question.id] !== null
                  const isCurrent = index === currentQuestionIndex

                  return (
                    <button
                      type="button"
                      key={question.id}
                      onClick={() => setCurrentQuestionIndex(index)}
                      aria-label={`Go to question ${index + 1}${isAnswered ? ", answered" : ", unanswered"}`}
                      style={{
                        height: "39px",
                        borderRadius: "8px",
                        border: isCurrent ? "2px solid #1d4ed8" : "1px solid #dbe3ef",
                        background: isCurrent ? "#2563eb" : isAnswered ? "#dcfce7" : "#f8fafc",
                        color: isCurrent ? "#ffffff" : isAnswered ? "#166534" : "#475569",
                        fontWeight: 800,
                        cursor: "pointer"
                      }}
                    >
                      {index + 1}
                    </button>
                  )
                })}
              </div>

              <div style={{ display: "grid", gap: "10px", marginTop: "20px", borderTop: "1px solid #edf1f6", paddingTop: "16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#475569", fontSize: "12px" }}>
                  <span style={{ width: "11px", height: "11px", borderRadius: "3px", background: "#2563eb" }} />
                  Current question
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#475569", fontSize: "12px" }}>
                  <span style={{ width: "11px", height: "11px", borderRadius: "3px", background: "#dcfce7", border: "1px solid #86efac" }} />
                  Answered
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#475569", fontSize: "12px" }}>
                  <span style={{ width: "11px", height: "11px", borderRadius: "3px", background: "#f8fafc", border: "1px solid #cbd5e1" }} />
                  Not answered
                </div>
              </div>

              <div style={{ marginTop: "20px", padding: "12px", borderRadius: "9px", background: "#f8fafc", color: "#475569", fontSize: "12px", lineHeight: 1.6 }}>
                <strong style={{ color: "#1e293b" }}>Tip:</strong> Use the question palette to revisit any question before submitting.
              </div>

              <button
                type="button"
                onClick={() => setShowSubmitConfirmation(true)}
                style={{
                  width: "100%",
                  marginTop: "16px",
                  padding: "12px",
                  border: "none",
                  borderRadius: "8px",
                  background: "#047857",
                  color: "#ffffff",
                  fontWeight: 800,
                  cursor: "pointer"
                }}
              >
                Submit Test
              </button>
            </aside>
          </div>

          {showSubmitConfirmation && (
            <div
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 1000,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "20px",
                background: "rgba(15, 23, 42, 0.55)"
              }}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="submit-dialog-title"
                style={{
                  width: "100%",
                  maxWidth: "420px",
                  background: "#ffffff",
                  borderRadius: "14px",
                  padding: "25px",
                  boxShadow: "0 20px 60px rgba(0,0,0,0.2)"
                }}
              >
                <h3 id="submit-dialog-title" style={{ margin: "0 0 8px", color: "#172554" }}>
                  Submit your test?
                </h3>
                <p style={{ margin: "0 0 8px", color: "#475569", lineHeight: 1.6 }}>
                  You have answered {answeredCount} out of {attempt.test.questions.length} questions.
                </p>
                <p style={{ margin: "0 0 22px", color: "#64748b", fontSize: "13px" }}>
                  You cannot change your answers after submission.
                </p>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                  <button
                    type="button"
                    onClick={() => setShowSubmitConfirmation(false)}
                    style={{
                      padding: "10px 16px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      background: "#ffffff",
                      color: "#334155",
                      fontWeight: 700,
                      cursor: "pointer"
                    }}
                  >
                    Continue test
                  </button>
                  <button
                    type="button"
                    onClick={submitTest}
                    style={{
                      padding: "10px 16px",
                      borderRadius: "8px",
                      border: "none",
                      background: "#047857",
                      color: "#ffffff",
                      fontWeight: 700,
                      cursor: "pointer"
                    }}
                  >
                    Confirm submit
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* RESULT SCREEN */}
      {result && attempt && (
        <div>
          <div style={{ textAlign: "center", marginBottom: "30px" }}>
            <h2 style={{ fontSize: "28px", marginBottom: "10px" }}>
              Test Completed!
            </h2>
            <p style={{ color: "#666666" }}>
              Here is your test performance
            </p>
          </div>

          <div
            style={{
              border: "2px solid #2196F3",
              borderRadius: "10px",
              padding: "25px",
              textAlign: "center",
              marginBottom: "20px",
              backgroundColor: "#f0f8ff"
            }}
          >
            <div style={{ fontSize: "16px", color: "#666666" }}>
              JEE Score
            </div>

            <div
              style={{
                fontSize: "42px",
                fontWeight: "bold",
                marginTop: "5px"
              }}
            >
              {result.score}
            </div>

            <div
              style={{
                fontSize: "16px",
                color: "#666666",
                marginTop: "5px"
              }}
            >
              Maximum: {result.totalQuestions * 4}
            </div>
          </div>

          <div
            style={{
              border: "1px solid #cccccc",
              borderRadius: "10px",
              padding: "20px",
              marginBottom: "30px"
            }}
          >
            <h2 style={{ marginTop: 0, marginBottom: "15px" }}>
              Score Breakdown
            </h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "12px"
              }}
            >
              <div
                style={{
                  border: "1px solid #cccccc",
                  borderRadius: "8px",
                  padding: "15px",
                  textAlign: "center"
                }}
              >
                <div style={{ fontSize: "14px", color: "#666666" }}>
                  Correct
                </div>
                <div
                  style={{
                    fontSize: "24px",
                    fontWeight: "bold",
                    marginTop: "5px"
                  }}
                >
                  {result.correctAnswers}
                </div>
                <div style={{ marginTop: "5px" }}>
                  × 4 = {result.correctAnswers * 4}
                </div>
              </div>

              <div
                style={{
                  border: "1px solid #cccccc",
                  borderRadius: "8px",
                  padding: "15px",
                  textAlign: "center"
                }}
              >
                <div style={{ fontSize: "14px", color: "#666666" }}>
                  Wrong
                </div>
                <div
                  style={{
                    fontSize: "24px",
                    fontWeight: "bold",
                    marginTop: "5px"
                  }}
                >
                  {result.wrongAnswers}
                </div>
                <div style={{ marginTop: "5px" }}>
                  × −1 = {result.wrongAnswers * -1}
                </div>
              </div>

              <div
                style={{
                  border: "1px solid #cccccc",
                  borderRadius: "8px",
                  padding: "15px",
                  textAlign: "center"
                }}
              >
                <div style={{ fontSize: "14px", color: "#666666" }}>
                  Unanswered
                </div>
                <div
                  style={{
                    fontSize: "24px",
                    fontWeight: "bold",
                    marginTop: "5px"
                  }}
                >
                  {result.unansweredQuestions}
                </div>
                <div style={{ marginTop: "5px" }}>× 0 = 0</div>
              </div>
            </div>

            <div
              style={{
                textAlign: "center",
                marginTop: "20px",
                fontSize: "18px",
                fontWeight: "bold"
              }}
            >
              Final Score = {result.correctAnswers * 4} −{" "}
              {result.wrongAnswers} = {result.score}
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "12px",
              marginBottom: "30px"
            }}
          >
            {[
              ["Total", result.totalQuestions],
              ["Correct", result.correctAnswers],
              ["Wrong", result.wrongAnswers],
              ["Unanswered", result.unansweredQuestions]
            ].map(([label, value]) => (
              <div
                key={label}
                style={{
                  border: "1px solid #cccccc",
                  borderRadius: "8px",
                  padding: "15px",
                  textAlign: "center"
                }}
              >
                <div style={{ fontSize: "14px", color: "#666666" }}>
                  {label}
                </div>
                <div
                  style={{
                    fontSize: "24px",
                    fontWeight: "bold",
                    marginTop: "5px"
                  }}
                >
                  {value}
                </div>
              </div>
            ))}
          </div>

          <hr />
          <h2 style={{ marginTop: "30px" }}>Review Answers</h2>

          {attempt.test.questions.map((question: any, index: number) => {
            const selectedOptionId = selectedOptions[question.id]

            const selectedOption = question.options.find(
              (option: any) => option.id === selectedOptionId
            )

            const correctOption = question.options.find(
              (option: any) => option.correct === true
            )

            const isUnanswered =
              selectedOptionId === undefined || selectedOptionId === null

            const isCorrect = selectedOptionId === correctOption?.id

            return (
              <div
                key={question.id}
                style={{
                  border: "1px solid #cccccc",
                  borderRadius: "8px",
                  padding: "20px",
                  marginTop: "15px"
                }}
              >
                <h3>Question {index + 1}</h3>

                <p style={{ lineHeight: "1.5" }}>
                  {question.questionText}
                </p>

                <p>
                  <strong>Your answer:</strong>{" "}
                  {selectedOption
                    ? selectedOption.optionText
                    : "Not answered"}
                </p>

                <p>
                  <strong>Correct answer:</strong>{" "}
                  {correctOption
                    ? correctOption.optionText
                    : "Not available"}
                </p>

                <p>
                  <strong>Result:</strong>{" "}
                  {isUnanswered
                    ? "Unanswered — 0 marks"
                    : isCorrect
                      ? "Correct — +4 marks"
                      : "Wrong — −1 mark"}
                </p>

                <p style={{ lineHeight: "1.5" }}>
                  <strong>Explanation:</strong>{" "}
                  {question.explanation || "No explanation available."}
                </p>
              </div>
            )
          })}

          <div style={{ textAlign: "center", marginTop: "30px" }}>
            <button
              onClick={backToTests}
              style={{
                padding: "12px 25px",
                fontSize: "16px",
                cursor: "pointer"
              }}
            >
              Back to Tests
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
