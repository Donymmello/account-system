import { Navigate, Route, Routes } from 'react-router-dom'

import { AppLayout } from './components/layout/AppLayout'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { LoginPage } from './features/auth/LoginPage'
import { SignupPage } from './features/auth/SignupPage'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { ContaContabilListPage } from './features/contaContabil/ContaContabilListPage'
import { ExercicioFiscalListPage } from './features/exercicioFiscal/ExercicioFiscalListPage'
import { LancamentoListPage } from './features/lancamento/LancamentoListPage'
import { LancamentoFormPage } from './features/lancamento/LancamentoFormPage'
import { LancamentoDetailPage } from './features/lancamento/LancamentoDetailPage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="/contas-contabeis" element={<ContaContabilListPage />} />
          <Route path="/exercicios-fiscais" element={<ExercicioFiscalListPage />} />
          <Route path="/lancamentos" element={<LancamentoListPage />} />
          <Route path="/lancamentos/novo" element={<LancamentoFormPage />} />
          <Route path="/lancamentos/:id" element={<LancamentoDetailPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
