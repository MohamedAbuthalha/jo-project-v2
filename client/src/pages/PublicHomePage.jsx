import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { ThemeToggle } from "../components/ThemeToggle";
import { Pagination } from "../components/Pagination";
import { ParallaxHero } from "../components/ParallaxHero";

export function PublicHomePage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState("");
  const [tag, setTag] = useState("");
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("");

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [postRes, catRes] = await Promise.all([
          api.get("/posts/public", {
            params: {
              limit: 10,
              page,
              q: search || undefined,
              category: category || undefined,
              tag: tag || undefined
            }
          }),
          api.get("/categories")
        ]);
        if (!mounted) return;
        setPosts(postRes.data.data);
        setPagination(postRes.data.pagination);
        setCategories(catRes.data || []);
      } catch (e) {
        if (!mounted) return;
        setError(e?.response?.data?.message || "Failed to load posts");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [page, search, tag, category]);

  return (
    <div className="public-page">
      {/* Header */}
      <header className="public-header">
        <Link to="/" className="brand">
          MERN CMS
        </Link>

        <div className="header-actions">
          <ThemeToggle />
          <Link to="/login" className="btn-outline">
            Dashboard
          </Link>
        </div>
      </header>

      <ParallaxHero />

      <section id="posts" className="posts-section">
        <div className="section-header">
          <h2 className="section-title">Latest posts</h2>
          <p className="section-subtitle">
            A simple content site powered by your CMS.
          </p>
        </div>

        {/* Filters */}
        <form
          onSubmit={(e) => e.preventDefault()}
          className="filters"
        >
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search posts..."
            className="input"
          />

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="select"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          <input
            value={tag}
            onChange={(e) => {
              setTag(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by tag"
            className="input"
          />
        </form>

        <ErrorBanner message={error} />
        {loading && <Spinner label="Loading posts..." />}

        {/* Posts Grid */}
        <div className="post-grid">
          {posts.map((post) => (
            <article key={post._id} className="post-card">
              <h3 className="post-title">
                <Link to={`/post/${post._id}`}>
                  {post.title}
                </Link>
              </h3>

              <p className="post-excerpt">
                {post.excerpt || "No excerpt provided."}
              </p>

              <div className="post-meta">
                By {post.author?.name} ·{" "}
                {new Date(
                  post.publishedAt || post.updatedAt
                ).toLocaleDateString()}
              </div>
            </article>
          ))}

          {!loading && posts.length === 0 && !error && (
            <div className="empty-card">
              No published posts yet.
            </div>
          )}
        </div>

        {pagination && (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(next) => setPage(next)}
          />
        )}
      </section>
    </div>
  );
}