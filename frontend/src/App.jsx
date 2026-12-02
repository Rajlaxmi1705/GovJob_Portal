import { Navigate, Route, Routes } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import ProtectedRoute from "./routes/ProtectedRoute";

import Landing from "./pages/public/Landing";
import About from "./pages/public/About";
import Contact from "./pages/public/Contact";
import NotFound from "./pages/public/NotFound";
import Login from "./pages/auth/Login";
import RegisterCandidate from "./pages/auth/RegisterCandidate";
import RegisterRecruiter from "./pages/auth/RegisterRecruiter";

import JobsPage from "./pages/shared/JobsPage";
import JobDetailsPage from "./pages/shared/JobDetailsPage";
import PapersPage from "./pages/shared/PapersPage";
import NotificationsPage from "./pages/shared/NotificationsPage";

import CandidateDashboard from "./pages/candidate/CandidateDashboard";
import SavedJobs from "./pages/candidate/SavedJobs";
import Applications from "./pages/candidate/Applications";
import CandidateProfile from "./pages/candidate/CandidateProfile";
import MockTests from "./pages/candidate/MockTests";
import TakeTest from "./pages/candidate/TakeTest";
import TestResult from "./pages/candidate/TestResult";
import Assistant from "./pages/candidate/Assistant";

import RecruiterDashboard from "./pages/recruiter/RecruiterDashboard";
import ManageJobs from "./pages/recruiter/ManageJobs";
import JobForm from "./pages/recruiter/JobForm";
import Applicants from "./pages/recruiter/Applicants";
import Content from "./pages/recruiter/Content";
import CreateTest from "./pages/recruiter/CreateTest";
import RecruiterProfile from "./pages/recruiter/RecruiterProfile";

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Landing />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="jobs" element={<JobsPage basePath="/jobs" />} />
        <Route path="jobs/:id" element={<JobDetailsPage />} />
        <Route path="papers" element={<PapersPage />} />
        <Route path="login" element={<Navigate to="/login/candidate" replace />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="login/candidate" element={<Login role="CANDIDATE" />} />
      <Route path="login/recruiter" element={<Login role="RECRUITER" />} />
      <Route path="register/candidate" element={<RegisterCandidate />} />
      <Route path="register/recruiter" element={<RegisterRecruiter />} />

      <Route path="candidate" element={<ProtectedRoute role="CANDIDATE" />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<CandidateDashboard />} />
          <Route path="jobs" element={<JobsPage basePath="/candidate/jobs" />} />
          <Route path="jobs/:id" element={<JobDetailsPage />} />
          <Route path="saved" element={<SavedJobs />} />
          <Route path="applications" element={<Applications />} />
          <Route path="papers" element={<PapersPage />} />
          <Route path="mock-tests" element={<MockTests />} />
          <Route path="mock-tests/:testId/take" element={<TakeTest />} />
          <Route path="mock-tests/results/:attemptId" element={<TestResult />} />
          <Route path="assistant" element={<Assistant />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="profile" element={<CandidateProfile />} />
        </Route>
      </Route>

      <Route path="recruiter" element={<ProtectedRoute role="RECRUITER" />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<RecruiterDashboard />} />
          <Route path="jobs" element={<ManageJobs />} />
          <Route path="jobs/new" element={<JobForm />} />
          <Route path="jobs/:id/edit" element={<JobForm />} />
          <Route path="jobs/:jobId/applicants" element={<Applicants />} />
          <Route path="content" element={<Content />} />
          <Route path="content/tests/new" element={<CreateTest />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="profile" element={<RecruiterProfile />} />
        </Route>
      </Route>
    </Routes>
  );
}
