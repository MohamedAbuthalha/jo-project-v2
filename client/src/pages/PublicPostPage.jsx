import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../lib/api";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { ThemeToggle } from "../components/ThemeToggle";
import { useAuth } from "../contexts/AuthContext";

export function PublicPostPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentError, setCommentError] = useState("");
  const [commentText, setCommentText] = useState("");
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get(`/posts/public/${id}`);
        if (!mounted) return;
        setPost(res.data);
      } catch (e) {
        if (!mounted) return;
        setError(e?.response?.data?.message || "Failed to load post");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [id]);

  useEffect(() => {
    let mounted = true;
    const loadComments = async () => {
      setCommentsLoading(true);
      setCommentError("");
      try {
        const res = await api.get(`/comments/post/${id}`);
        if (!mounted) return;
        setComments(res.data || []);
      } catch (e) {
        if (!mounted) return;
        setCommentError(e?.response?.data?.message || "Failed to load comments");
      } finally {
        if (mounted) setCommentsLoading(false);
      }
    };
    loadComments();
    return () => {
      mounted = false;
    };
  }, [id]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      const res = await api.post("/comments", {
        postId: id,
        content: commentText.trim()
      });
      setComments((prev) => [...prev, res.data]);
      setCommentText("");
    } catch (err) {
      setCommentError(err?.response?.data?.message || "Failed to add comment");
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch (err) {
      setCommentError(err?.response?.data?.message || "Failed to delete comment");
    }
  };

  return (
    <div className="public-post-page">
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

      <ErrorBanner message={error} />
      {loading && <Spinner label="Loading post..." />}

      {!loading && post && (
        <>
          <article className="post-article">
            <h1 className="post-title">{post.title}</h1>

            <div className="post-meta">
              By {post.author?.name} ·{" "}
              {new Date(
                post.publishedAt || post.updatedAt
              ).toLocaleDateString()} ·{" "}
              {post.categories?.map((c) => c.name).join(", ") ||
                "Uncategorized"}{" "}
              · {post.views} views
            </div>

            {post.excerpt && (
              <p className="post-excerpt">{post.excerpt}</p>
            )}

            <div
              className="post-content-card"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </article>

          {/* Comments */}
          <section className="comments-section">
            <h2 className="comments-title">Comments</h2>

            <ErrorBanner message={commentError} />
            {commentsLoading && (
              <Spinner label="Loading comments..." />
            )}

            {isAuthenticated ? (
              <form
                onSubmit={handleCommentSubmit}
                className="comment-form"
              >
                <textarea
                  value={commentText}
                  onChange={(e) =>
                    setCommentText(e.target.value)
                  }
                  placeholder="Add a comment..."
                  rows={3}
                  className="textarea"
                />
                <button
                  type="submit"
                  className="btn-primary"
                >
                  Post Comment
                </button>
              </form>
            ) : (
              <p className="comment-signin">
                <Link to="/login">Sign in</Link> to join the discussion.
              </p>
            )}

            <div className="comments-list">
              {comments.map((comment) => (
                <div
                  key={comment._id}
                  className="comment-card"
                >
                  <div className="comment-meta">
                    {comment.author?.name ||
                      comment.authorName ||
                      "Anonymous"}{" "}
                    ·{" "}
                    {new Date(
                      comment.createdAt
                    ).toLocaleString()}
                  </div>

                  <div className="comment-content">
                    {comment.content}
                  </div>

                  {user &&
                    (comment.author?._id === user.id ||
                      comment.author === user.id) && (
                      <button
                        type="button"
                        onClick={() =>
                          handleDeleteComment(comment._id)
                        }
                        className="btn-danger"
                      >
                        Delete
                      </button>
                    )}
                </div>
              ))}

              {!commentsLoading &&
                comments.length === 0 && (
                  <p className="no-comments">
                    No comments yet.
                  </p>
                )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

