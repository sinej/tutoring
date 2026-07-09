import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import { StudentsProvider } from '@/store/students'
import { ProblemsProvider } from '@/store/problems'
import { WorksheetsProvider } from '@/store/worksheets'
import DashboardPage from '@/pages/DashboardPage'
import StudentsPage from '@/pages/StudentsPage'
import StudentDetailPage from '@/pages/StudentDetailPage'
import ProblemBankPage from '@/pages/ProblemBankPage'
import WorksheetsPage from '@/pages/WorksheetsPage'
import WorksheetCreatePage from '@/pages/WorksheetCreatePage'
import WorksheetDetailPage from '@/pages/WorksheetDetailPage'
import WorksheetPrintPage from '@/pages/WorksheetPrintPage'
import GradeAssignmentPage from '@/pages/GradeAssignmentPage'

export default function App() {
  return (
    <BrowserRouter>
      <StudentsProvider>
        <ProblemsProvider>
          <WorksheetsProvider>
            <Routes>
              <Route element={<AppLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="students" element={<StudentsPage />} />
                <Route path="students/:id" element={<StudentDetailPage />} />
                <Route path="problems" element={<ProblemBankPage />} />
                <Route path="worksheets" element={<WorksheetsPage />} />
                <Route path="worksheets/new" element={<WorksheetCreatePage />} />
                <Route
                  path="worksheets/:id"
                  element={<WorksheetDetailPage />}
                />
                <Route
                  path="assignments/:id/grade"
                  element={<GradeAssignmentPage />}
                />
              </Route>
              {/* 인쇄 뷰는 사이드바 레이아웃 밖에서 렌더링 */}
              <Route
                path="worksheets/:id/print"
                element={<WorksheetPrintPage />}
              />
            </Routes>
          </WorksheetsProvider>
        </ProblemsProvider>
      </StudentsProvider>
    </BrowserRouter>
  )
}
