import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Download, FileText } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { contentApi } from "../../services";
import { downloadFile, getErrorMessage } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { CATEGORY_LABELS, formatFileSize, toOptions } from "../../lib/format";
import { EmptyState, ErrorState, Loader, PageHeader, Pagination } from "../../components/ui";

export default function PapersPage() {
  const { user } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const inDashboard = location.pathname.startsWith("/candidate");
  const [filters, setFilters] = useState({ keyword: "", category: "", year: "", language: "" });
  const [applied, setApplied] = useState(filters);
  const [page, setPage] = useState(0);
  const [downloadingId, setDownloadingId] = useState(null);

  const { data, loading, error, reload } = useApi(
    () => contentApi.papers({ ...Object.fromEntries(Object.entries(applied).filter(([, v]) => v)), page }),
    [applied, page]
  );

  const apply = (event) => {
    event.preventDefault();
    setPage(0);
    setApplied(filters);
  };

  const download = async (paper) => {
    setDownloadingId(paper.id);
    try {
      await downloadFile(`/papers/${paper.id}/download`, paper.originalFileName);
    } catch (err) {
      toast.error(getErrorMessage(err, "Download failed"));
    } finally {
      setDownloadingId(null);
    }
  };

  const update = (event) => setFilters({ ...filters, [event.target.name]: event.target.value });

  return (
    <div className={inDashboard ? "" : "mx-auto max-w-6xl px-4 py-10 sm:px-6"}>
      <PageHeader title="Previous-year question papers" description="PDFs uploaded by recruiters. Each paper lists where it was sourced from." />

      <form onSubmit={apply} className="panel mb-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_120px_1fr_auto]">
        <label className="sr-only" htmlFor="paper-keyword">Exam or subject</label>
        <input id="paper-keyword" name="keyword" className="input" placeholder="Exam or subject" value={filters.keyword} onChange={update} />
        <label className="sr-only" htmlFor="paper-category">Category</label>
        <select id="paper-category" name="category" className="input" value={filters.category} onChange={update}>
          <option value="">All categories</option>
          {toOptions(CATEGORY_LABELS).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <label className="sr-only" htmlFor="paper-year">Year</label>
        <input id="paper-year" name="year" type="number" min="1950" max="2100" className="input" placeholder="Year" value={filters.year} onChange={update} />
        <label className="sr-only" htmlFor="paper-language">Language</label>
        <select id="paper-language" name="language" className="input" value={filters.language} onChange={update}>
          <option value="">Any language</option>
          <option value="English">English</option>
          <option value="Hindi">Hindi</option>
          <option value="Bilingual">Bilingual</option>
        </select>
        <button type="submit" className="btn-primary">Search</button>
      </form>

      {loading && <Loader label="Loading papers" />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && data.content.length === 0 && (
        <EmptyState icon={FileText} title="No question papers found">
          {Object.values(applied).some(Boolean) ? "Try a different exam name or remove a filter." : "Recruiters have not uploaded any papers yet."}
        </EmptyState>
      )}
      {data && data.content.length > 0 && (
        <>
          <ul className="panel divide-y divide-line">
            {data.content.map((paper) => (
              <li key={paper.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex gap-3">
                  <FileText className="mt-0.5 size-5 shrink-0 text-royal-600" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-navy-900">{paper.examName} {paper.year}</p>
                    <p className="text-sm text-muted">
                      {paper.subject}, {paper.language}, {CATEGORY_LABELS[paper.category]}
                      {paper.fileSize ? `, ${formatFileSize(paper.fileSize)}` : ""}
                    </p>
                    <p className="mt-1 text-xs text-muted">Source: {paper.sourceNote}. Uploaded by {paper.uploadedBy}.</p>
                  </div>
                </div>
                {user ? (
                  <button type="button" className="btn-secondary shrink-0" onClick={() => download(paper)} disabled={downloadingId === paper.id}>
                    <Download className="size-4" /> {downloadingId === paper.id ? "Downloading…" : "Download PDF"}
                  </button>
                ) : (
                  <Link to="/login/candidate" state={{ from: "/papers" }} className="btn-secondary shrink-0">Log in to download</Link>
                )}
              </li>
            ))}
          </ul>
          <Pagination page={page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
