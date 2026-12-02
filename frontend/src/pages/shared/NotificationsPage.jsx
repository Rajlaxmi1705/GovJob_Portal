import { useNavigate } from "react-router-dom";
import { Bell, CalendarClock, CheckCheck, ClipboardList, Award, Users } from "lucide-react";
import { useToast } from "../../context/ToastContext";
import { notificationApi } from "../../services";
import { getErrorMessage } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { formatDateTime } from "../../lib/format";
import { EmptyState, ErrorState, Loader, PageHeader } from "../../components/ui";

const ICONS = {
  NEW_APPLICANT: Users,
  APPLICATION_UPDATE: ClipboardList,
  DEADLINE: CalendarClock,
  TEST_RESULT: Award,
};

export default function NotificationsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { data, loading, error, reload, setData } = useApi(() => notificationApi.list());
  const unread = data?.filter((n) => !n.read).length || 0;

  const open = async (notification) => {
    if (!notification.read) {
      notificationApi.markRead(notification.id).catch(() => {});
      setData((list) => list.map((n) => (n.id === notification.id ? { ...n, read: true } : n)));
    }
    if (notification.link) navigate(notification.link);
  };

  const markAll = async () => {
    try {
      await notificationApi.markAllRead();
      setData((list) => list.map((n) => ({ ...n, read: true })));
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Application updates, new applicants, deadline reminders and test results."
        actions={unread > 0 && <button type="button" className="btn-secondary" onClick={markAll}><CheckCheck className="size-4" /> Mark all as read</button>}
      />
      {loading && <Loader label="Loading notifications" />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && data.length === 0 && (
        <EmptyState icon={Bell} title="No notifications yet">
          You will be notified here when something changes on your applications, jobs or tests.
        </EmptyState>
      )}
      {data && data.length > 0 && (
        <ul className="panel divide-y divide-line">
          {data.map((n) => {
            const Icon = ICONS[n.type] || Bell;
            return (
              <li key={n.id}>
                <button type="button" onClick={() => open(n)} className={`flex w-full gap-4 p-4 text-left hover:bg-mist ${n.read ? "" : "bg-royal-50/60"}`}>
                  <Icon className={`mt-0.5 size-5 shrink-0 ${n.read ? "text-muted" : "text-royal-600"}`} aria-hidden="true" />
                  <span className="flex-1">
                    <span className={`block text-sm ${n.read ? "text-ink" : "font-semibold text-navy-900"}`}>{n.message}</span>
                    <span className="mt-1 block text-xs text-muted">{formatDateTime(n.createdAt)}</span>
                  </span>
                  {!n.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-saffron-500" aria-label="Unread" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
