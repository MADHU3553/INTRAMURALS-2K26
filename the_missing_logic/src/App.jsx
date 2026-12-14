import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import AdminPage from './pages/AdminPage';
import DonePage from './pages/DonePage';
import ExamPage from './pages/ExamPage';
import StartPage from './pages/StartPage';
import { clearExamState } from './utils/storage';

function AppRoutes() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);

  if (params.get('reset') === 'true') {
    clearExamState();
    return <Navigate to="/" replace />;
  }

  return (
    <Routes>
      <Route path="/" element={<StartPage />} />
      <Route path="/exam" element={<ExamPage />} />
      <Route path="/done" element={<DonePage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
