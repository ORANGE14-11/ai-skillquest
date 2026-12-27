import { Routes, Route, Navigate } from 'react-router'
import { AuthProvider } from '@/hooks/useAuth'
import AppShell from '@/components/AppShell'
import Landing from '@/pages/Landing'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import Dashboard from '@/pages/Dashboard'
import AssessmentStart from '@/pages/AssessmentStart'
import AssessmentRun from '@/pages/AssessmentRun'
import DialogueAssessment from '@/pages/DialogueAssessment'
import PracticalTaskPage from '@/pages/PracticalTaskPage'
import Results from '@/pages/Results'
import ProgressPage from '@/pages/ProgressPage'
import AdminQuestions from '@/pages/AdminQuestions'
import ProfilePage from '@/pages/ProfilePage'
import TeacherHome from '@/pages/teacher/TeacherHome'
import ClassManage from '@/pages/teacher/ClassManage'
import StudentClasses from '@/pages/student/StudentClasses'
import StudentClass from '@/pages/student/StudentClass'
import QuizRun from '@/pages/student/QuizRun'
import MistakeCenter from '@/pages/MistakeCenter'
import TutorPage from '@/pages/TutorPage'
import LearningPaths from '@/pages/LearningPaths'
import Projects from '@/pages/Projects'
import AiTools from '@/pages/AiTools'
import Achievements from '@/pages/Achievements'
import Leaderboard from '@/pages/Leaderboard'
import Community from '@/pages/Community'
import SettingsPage from '@/pages/SettingsPage'
import CourseDetails from '@/pages/CourseDetails'
import CoursePlayer from '@/pages/CoursePlayer'
import CertificatePage from '@/pages/CertificatePage'
import TeacherCourses from '@/pages/teacher/TeacherCourses'
import PracticeLab from '@/pages/PracticeLab'
import { Toaster } from '@/components/ui/sonner'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/assessment/start" element={<AssessmentStart />} />
          <Route path="/assessment/:id" element={<AssessmentRun />} />
          <Route path="/assessment/:id/dialogue" element={<DialogueAssessment />} />
          <Route path="/assessment/:id/practical" element={<PracticalTaskPage />} />
          <Route path="/assessment/:id/result" element={<Results />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/admin/questions" element={<AdminQuestions />} />
          <Route path="/teacher" element={<TeacherHome />} />
          <Route path="/teacher/courses" element={<TeacherCourses />} />
          <Route path="/teacher/class/:id" element={<ClassManage />} />
          <Route path="/classes" element={<StudentClasses />} />
          <Route path="/classes/:id" element={<StudentClass />} />
          <Route path="/quiz/:id" element={<QuizRun />} />
          <Route path="/mistakes" element={<MistakeCenter />} />
          <Route path="/tutor" element={<TutorPage />} />
          <Route path="/paths" element={<LearningPaths />} />
          <Route path="/lab" element={<PracticeLab />} />
          <Route path="/courses/:id" element={<CourseDetails />} />
          <Route path="/learn/:courseId/:lessonId" element={<CoursePlayer />} />
          <Route path="/certificate/:courseId" element={<CertificatePage />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/tools" element={<AiTools />} />
          <Route path="/achievements" element={<Achievements />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/community" element={<Community />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      <Toaster richColors position="top-center" />
    </AuthProvider>
  )
}
