import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import SchemeFinderPage from './pages/SchemeFinderPage';
import SchemeExplorerPage from './pages/SchemeExplorerPage';
import SchemeDetailPage from './pages/SchemeDetailPage';
import EligibilityCheckerPage from './pages/EligibilityCheckerPage';
import DocumentChecklistPage from './pages/DocumentChecklistPage';
import ApplicationGuidePage from './pages/ApplicationGuidePage';
import AssistantPage from './pages/AssistantPage';
import SavedSchemesPage from './pages/SavedSchemesPage';
import ProfileSettingsPage from './pages/ProfileSettingsPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/app" element={<DashboardLayout />}>
        <Route index element={<Navigate to="/app/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="find-schemes" element={<SchemeFinderPage />} />
        <Route path="explore" element={<SchemeExplorerPage />} />
        <Route path="schemes/:schemeId" element={<SchemeDetailPage />} />
        <Route path="eligibility" element={<EligibilityCheckerPage />} />
        <Route path="documents" element={<DocumentChecklistPage />} />
        <Route path="guide" element={<ApplicationGuidePage />} />
        <Route path="saved" element={<SavedSchemesPage />} />
        <Route path="assistant" element={<AssistantPage />} />
        <Route path="profile" element={<ProfileSettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
