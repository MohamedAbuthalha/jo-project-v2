import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { Pagination } from "../components/Pagination";
import { EmptyState } from "../components/EmptyState";

export function PostsListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState({ items: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const page = Number(searchParams.get("page") || 1);
  const q = searchParams.get("q") || "";
  const status = searchParams.get("status") || "";

  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get("/posts", {
          params: { page, q: q || undefined, status: status || undefined }
        });
        if (!mounted) return;
        setData({ items: res.data.data, pagination: res.data.pagination });
      } catch (e) {
        if (!mounted) return;
        setError(e?.response?.data?.message || "Failed to load posts");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchData();
    return () => {
      mounted = false;
    };
  }, [page, q, status]);

  const onFilterChange = (evt) => {
    const form = evt.currentTarget.form;
    const nextQ = form.q.value;
    const nextStatus = form.status.value;
    const params = {};
    if (nextQ) params.q = nextQ;
    if (nextStatus) params.status = nextStatus;
    params.page = 1;
    setSearchParams(params);
  };

  const onPageChange = (nextPage) => {
    const params = Object.fromEntries(searchParams.entries());
    params.page = String(nextPage);
    setSearchParams(params);
  };

  return (
    <div className="posts-page">
      {/* Header */}
      <div className="posts-header">
        <div>
          <h1 className="page-title">Posts</h1>
          <p className="page-subtitle">
            Create, edit, publish and manage your content.
          </p>
        </div>

        <Link to="/dashboard/posts/new" className="btn-primary">
          New Post
        </Link>
      </div>

      {/* Filters */}
      <form
        className="posts-filters"
        onSubmit={(e) => e.preventDefault()}
      >
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by title or content"
          className="input"
          onChange={onFilterChange}
        />
        <select
          name="status"
          defaultValue={status}
          className="select"
          onChange={onFilterChange}
        >
          <option value="">All statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
      </form>

      <ErrorBanner message={error} />
      {loading && <Spinner label="Loading posts..." />}

      {!loading && data.items.length === 0 && !error && (
        <EmptyState
          title="No posts found"
          description="Try adjusting your search or create a new post."
          action={
            <Link to="/dashboard/posts/new" className="btn-primary">
              New Post
            </Link>
          }
        />
      )}

      {!loading && data.items.length > 0 && (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Author</th>
                <th>Updated</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.items.map((post) => (
                <tr key={post._id}>
                  <td className="cell-title">{post.title}</td>
                  <td>
                    <span className={`status-badge ${post.status}`}>
                      {post.status}
                    </span>
                  </td>
                  <td>{post.author?.name}</td>
                  <td>
                    {new Date(post.updatedAt).toLocaleString()}
                  </td>
                  <td className="cell-actions">
                    <Link
                      to={`/dashboard/posts/${post._id}/edit`}
                      className="btn-ghost"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data.pagination && (
        <Pagination
          page={data.pagination.page}
          totalPages={data.pagination.totalPages}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}