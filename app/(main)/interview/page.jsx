import React from 'react'
import { getAssessments } from '@/action/interview'
import StatsCards from './_components/stats-card'
import PerformanceChart from './_components/performance-chart'
import QuizList from './_components/quiz-list'

const InterviewPage = async() => {
  const assessment = await getAssessments(); // Fetch assessments data from the server
  return (
    <div>
      <h1 className="text-6xl font-bold gradient-title">Interview</h1>

      <div className="space-y-6">
        <StatsCards assessments={assessment}/>
        <PerformanceChart assessments={assessment}/>
        <QuizList assessments={assessment}/>
      </div>
    </div>
  )
}

export default InterviewPage