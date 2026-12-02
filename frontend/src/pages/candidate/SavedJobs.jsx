import { Link } from "react-router-dom";
import { Bookmark } from "lucide-react";
import { useToast } from "../../context/ToastContext";
import { candidateApi } from "../../services";
import { getErrorMessage } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import JobCard from "../../components/JobCard";
import { EmptyState, ErrorState, Loader, PageHeader } from "../../components/ui";

export default function SavedJobs() {
  const toast = useToast();
  const { data, loading, error, reload, setData } = useApi(() => candidateApi.savedJobs());

  const remove = async (job) => {
    try {
      await candidateApi.unsaveJob(job.id);
      setData((list) => list.filter((item) => item.job.id !== job.id));
      toast.info("Removed from saved jobs");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div>
      <PageHeader title="Saved jobs" description="You get a reminder three days before a saved job's last date if you have not applied." />
      {loading && <Loader label="Loading saved jobs" />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && data.length === 0 && (
        <EmptyState icon={Bookmark} title="No saved jobs" action={<Link to="/candidate/jobs" className="btn-primary">Browse jobs</Link>}>
          Use the bookmark icon on any job to keep it here.
        </EmptyState>
      )}
      {data && data.length > 0 && (
        <div className="grid gap-4 xl:grid-cols-2">
          {data.map((item) => (
            <JobCard key={item.savedId} job={item.job} detailsPath={`/candidate/jobs/${item.job.id}`} saved onToggleSave={remove} />
          ))}
        </div>
      )}
    </div>
  );
}
