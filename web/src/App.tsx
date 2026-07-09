import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import AppLayout from '@/components/layout/AppLayout'
import { AuthProvider, RequireAuth } from '@/store/auth'
import LoginPage from '@/pages/LoginPage'
import DashboardPage from '@/pages/DashboardPage'
import StudentsPage from '@/pages/StudentsPage'
import StudentDetailPage from '@/pages/StudentDetailPage'
import ProblemBankPage from '@/pages/ProblemBankPage'
import WorksheetsPage from '@/pages/WorksheetsPage'
import WorksheetCreatePage from '@/pages/WorksheetCreatePage'
import WorksheetDetailPage from '@/pages/WorksheetDetailPage'
import WorksheetPrintPage from '@/pages/WorksheetPrintPage'
import GradeAssignmentPage from '@/pages/GradeAssignmentPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="login" element={<LoginPage />} />
            <Route
              element={
                <RequireAuth>
                  <AppLayout />
                </RequireAuth>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="students" element={<StudentsPage />} />
              <Route path="students/:id" element={<StudentDetailPage />} />
              <Route path="problems" element={<ProblemBankPage />} />
              <Route path="worksheets" element={<WorksheetsPage />} />
              <Route path="worksheets/new" element={<WorksheetCreatePage />} />
              <Route path="worksheets/:id" element={<WorksheetDetailPage />} />
              <Route
                path="assignments/:id/grade"
                element={<GradeAssignmentPage />}
              />
            </Route>
            {/* 인쇄 뷰는 사이드바 레이아웃 밖에서 렌더링 */}
            <Route
              path="worksheets/:id/print"
              element={
                <RequireAuth>
                  <WorksheetPrintPage />
                </RequireAuth>
              }
            />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
