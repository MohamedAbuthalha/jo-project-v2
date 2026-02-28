import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { useNotification } from "../contexts/NotificationContext";
import { Pagination } from "../components/Pagination";
import { ROLES } from "../lib/roles";

export function UsersPage() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const { notify } = useNotification();

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get("/users", { params: { page } });
        if (!mounted) return;
        setUsers(res.data.data);
        setPagination(res.data.pagination);
      } catch (e) {
        if (!mounted) return;
        setError(e?.response?.data?.message || "Failed to load users");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [page]);

  const updateUser = async (id, changes) => {
    try {
      const res = await api.patch(`/users/${id}`, changes);
      setUsers((prev) =>
        prev.map((u) =>
          u.id === id || u._id === id ? { ...u, ...res.data } : u
        )
      );
      notify("User updated", "success");
    } catch (e) {
      notify(e?.response?.data?.message || "Failed to update user", "error");
    }
  };

  return (
    <div className="users-page">
      <div className="users-header">
        <div>
          <h2>Users</h2>
          <p>Manage roles and access for your team.</p>
        </div>
      </div>

      <ErrorBanner message={error} />
      {loading && <Spinner label="Loading users..." />}

      {!loading && users.length > 0 && (
        <div className="users-card">
          <table className="users-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {users.map((u) => (
                <tr key={u._id || u.id}>
                  <td>
                    <div className="user-cell">
                      <div className="user-avatar">
                        {u.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <div>
                        <div className="user-name">{u.name}</div>
                      </div>
                    </div>
                  </td>

                  <td className="muted">{u.email}</td>

                  <td>
                    <select
                      defaultValue={u.role}
                      onChange={(e) =>
                        updateUser(u._id || u.id, { role: e.target.value })
                      }
                      className="role-select"
                    >
                      <option value={ROLES.ADMIN}>Admin</option>
                      <option value={ROLES.EDITOR}>Editor</option>
                      <option value={ROLES.VIEWER}>Viewer</option>
                    </select>
                  </td>

                  <td>
                    <label className="status-toggle">
                      <input
                        type="checkbox"
                        defaultChecked={u.isActive}
                        onChange={(e) =>
                          updateUser(u._id || u.id, {
                            isActive: e.target.checked
                          })
                        }
                      />
                      <span
                        className={`status-badge ${
                          u.isActive ? "active" : "inactive"
                        }`}
                      >
                        {u.isActive ? "Active" : "Suspended"}
                      </span>
                    </label>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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