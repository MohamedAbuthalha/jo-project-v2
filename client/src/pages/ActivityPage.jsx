import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { Pagination } from "../components/Pagination";

export function ActivityPage() {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get("/activity", { params: { page } });
        if (!mounted) return;
        setLogs(res.data.data);
        setPagination(res.data.pagination);
      } catch (e) {
        if (!mounted) return;
        setError(e?.response?.data?.message || "Failed to load activity logs");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [page]);

  return (
    <div className="activity-page">
      <div className="activity-header">
        <h2>Activity</h2>
        <p>Audit key actions across the system.</p>
      </div>

      <ErrorBanner message={error} />

      {loading && <Spinner label="Loading activity..." />}

      {!loading && logs.length > 0 && (
        <div className="activity-card">
          <div className="activity-timeline">
            <div className="timeline-line" />

            {logs.map((log) => (
              <div key={log._id} className="timeline-item">
                <div className="timeline-dot" />
                <div className="timeline-content">
                  <div className="timeline-meta">
                    {new Date(log.createdAt).toLocaleString()} ·{" "}
                    {log.actor?.name || "System"}
                  </div>
                  <div className="timeline-action">{log.action}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && logs.length === 0 && (
        <div className="activity-empty">
          <div className="empty-content">
            <div className="empty-title">No activity yet</div>
            <div className="empty-sub">
              System activity will appear here once actions are performed.
            </div>
          </div>
        </div>
      )}

      {pagination && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={(next) => setPage(next)}
        />
      )}
    </div>
  );
}