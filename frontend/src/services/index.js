// One small function per backend endpoint, grouped by feature.
import api from "./api";

const data = (promise) => promise.then((response) => response.data);

export const authApi = {
  login: (payload) => data(api.post("/auth/login", payload)),
  registerCandidate: (payload) => data(api.post("/auth/register/candidate", payload)),
  registerRecruiter: (payload) => data(api.post("/auth/register/recruiter", payload)),
  me: () => data(api.get("/auth/me")),
};

export const jobApi = {
  search: (params) => data(api.get("/jobs", { params })),
  latest: () => data(api.get("/jobs/latest")),
  get: (id) => data(api.get(`/jobs/${id}`)),
  stats: () => data(api.get("/stats")),
};

export const candidateApi = {
  dashboard: () => data(api.get("/candidate/dashboard")),
  profile: () => data(api.get("/candidate/profile")),
  updateProfile: (payload) => data(api.put("/candidate/profile", payload)),
  uploadResume: (file) => {
    const form = new FormData();
    form.append("file", file);
    return data(api.post("/candidate/resume", form));
  },
  educations: () => data(api.get("/candidate/educations")),
  addEducation: (payload) => data(api.post("/candidate/educations", payload)),
  updateEducation: (id, payload) => data(api.put(`/candidate/educations/${id}`, payload)),
  deleteEducation: (id) => data(api.delete(`/candidate/educations/${id}`)),
  eligibility: (jobId) => data(api.get(`/candidate/jobs/${jobId}/eligibility`)),
  savedJobs: () => data(api.get("/candidate/saved-jobs")),
  savedJobIds: () => data(api.get("/candidate/saved-jobs/ids")),
  saveJob: (jobId) => data(api.post(`/candidate/saved-jobs/${jobId}`)),
  unsaveJob: (jobId) => data(api.delete(`/candidate/saved-jobs/${jobId}`)),
  apply: (jobId, coverNote) => data(api.post(`/candidate/jobs/${jobId}/apply`, { coverNote })),
  applications: () => data(api.get("/candidate/applications")),
  withdraw: (id) => data(api.patch(`/candidate/applications/${id}/withdraw`)),
  startTest: (testId) => data(api.post(`/candidate/mock-tests/${testId}/start`)),
  submitTest: (attemptId, answers) => data(api.post(`/candidate/attempts/${attemptId}/submit`, { answers })),
  attempts: () => data(api.get("/candidate/attempts")),
  attempt: (id) => data(api.get(`/candidate/attempts/${id}`)),
};

export const recruiterApi = {
  dashboard: () => data(api.get("/recruiter/dashboard")),
  profile: () => data(api.get("/recruiter/profile")),
  updateProfile: (payload) => data(api.put("/recruiter/profile", payload)),
  jobs: () => data(api.get("/recruiter/jobs")),
  job: (id) => data(api.get(`/recruiter/jobs/${id}`)),
  createJob: (payload, publish) => data(api.post("/recruiter/jobs", payload, { params: { publish } })),
  updateJob: (id, payload) => data(api.put(`/recruiter/jobs/${id}`, payload)),
  changeJobStatus: (id, status) => data(api.patch(`/recruiter/jobs/${id}/status`, { status })),
  deleteJob: (id) => data(api.delete(`/recruiter/jobs/${id}`)),
  applicants: (jobId, status) => data(api.get(`/recruiter/jobs/${jobId}/applicants`, { params: { status: status || undefined } })),
  applicant: (applicationId) => data(api.get(`/recruiter/applications/${applicationId}`)),
  updateApplicationStatus: (applicationId, status, note) =>
    data(api.patch(`/recruiter/applications/${applicationId}/status`, { status, note })),
  papers: () => data(api.get("/recruiter/papers")),
  uploadPaper: (fields, file) => {
    const form = new FormData();
    Object.entries(fields).forEach(([key, value]) => form.append(key, value));
    form.append("file", file);
    return data(api.post("/recruiter/papers", form));
  },
  deletePaper: (id) => data(api.delete(`/recruiter/papers/${id}`)),
  tests: () => data(api.get("/recruiter/mock-tests")),
  createTest: (payload) => data(api.post("/recruiter/mock-tests", payload)),
  deleteTest: (id) => data(api.delete(`/recruiter/mock-tests/${id}`)),
};

export const contentApi = {
  papers: (params) => data(api.get("/papers", { params })),
  mockTests: () => data(api.get("/mock-tests")),
};

export const notificationApi = {
  list: () => data(api.get("/notifications")),
  unreadCount: () => data(api.get("/notifications/unread-count")),
  markRead: (id) => data(api.patch(`/notifications/${id}/read`)),
  markAllRead: () => data(api.patch("/notifications/read-all")),
};

export const aiApi = {
  status: () => data(api.get("/ai/status")),
  chat: (message, history) => data(api.post("/ai/chat", { message, history })),
};
