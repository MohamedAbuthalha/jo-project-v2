import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "../lib/api";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { useNotification } from "../contexts/NotificationContext";
import { RichTextEditor } from "../components/RichTextEditor";
import { Skeleton } from "../components/Skeleton";
import { EmptyState } from "../components/EmptyState";

const schema = z.object({
  title: z.string().min(2),
  status: z.enum(["draft", "published"]),
  excerpt: z.string().optional()
});

const DRAFT_KEY_PREFIX = "cms_post_draft_";

export function PostEditorPage() {
  const { id } = useParams();
  const isEdit = Boolean(id && id !== "new");
  const navigate = useNavigate();
  const { notify } = useNotification();

  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState("");
  const [previewMode, setPreviewMode] = useState(false);
  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [draftSavedAt, setDraftSavedAt] = useState(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { status: "draft" }
  });

  const draftKey = useMemo(
    () => `${DRAFT_KEY_PREFIX}${isEdit ? id : "new"}`,
    [id, isEdit]
  );

  // load draft from localStorage when editor mounts
  useEffect(() => {
    const raw = localStorage.getItem(draftKey);
    if (raw) {
      try {
        const draft = JSON.parse(raw);
        if (draft.title) setValue("title", draft.title);
        if (draft.status) setValue("status", draft.status);
        if (draft.excerpt) setValue("excerpt", draft.excerpt);
        if (draft.content) setContent(draft.content);
        if (Array.isArray(draft.categories)) setSelectedCategories(draft.categories);
        if (Array.isArray(draft.tags)) setTags(draft.tags);
      } catch {} // ignore malformed
    }
  }, [draftKey, setValue]);

  // fetch categories and post when editing
  useEffect(() => {
    let cancelled = false;
    const fetch = async () => {
      try {
        const [catRes, postRes] = await Promise.all([
          api.get("/categories"),
          isEdit ? api.get(`/posts/${id}`) : Promise.resolve({ data: null })
        ]);

        if (cancelled) return;
        setCategories(catRes.data);

        if (isEdit && postRes.data) {
          const post = postRes.data;
          setValue("title", post.title);
          setValue("status", post.status);
          setValue("excerpt", post.excerpt || "");
          setContent(post.content);
          setSelectedCategories(post.categories?.map((c) => c._id) || []);
          setTags(post.tags || []);
        }
      } catch (e) {
        setError(e?.response?.data?.message || "Failed to load data");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetch();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit, setValue]);

  // draft autosave whenever relevant data changes
  useEffect(() => {
    const save = () => {
      const draft = {
        title: (document.querySelector('input[name="title"]')?.value) || "",
        status: (document.querySelector('select[name="status"]')?.value) || "draft",
        excerpt: (document.querySelector('textarea[name="excerpt"]')?.value) || "",
        content,
        categories: selectedCategories,
        tags
      };
      localStorage.setItem(draftKey, JSON.stringify(draft));
      setDraftSavedAt(Date.now());
    };
    const timeout = setTimeout(save, 500);
    return () => clearTimeout(timeout);
  }, [content, selectedCategories, tags, draftKey]);

  const toggleCategory = (catId) => {
    setSelectedCategories((prev) =>
      prev.includes(catId)
        ? prev.filter((x) => x !== catId)
        : [...prev, catId]
    );
  };

  const handleAddTag = (evt) => {
    evt.preventDefault();
    const text = evt.currentTarget.tag.value.trim();
    if (text && !tags.includes(text)) {
      setTags((prev) => [...prev, text]);
    }
    evt.currentTarget.tag.value = "";
  };

  const removeTag = (tag) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  };

  const onSubmit = async (formData) => {
    setError("");
    setLoading(true);
    try {
      const payload = {
        ...formData,
        content,
        categories: selectedCategories,
        tags
      };
      let res;
      if (isEdit) {
        res = await api.patch(`/posts/${id}`, payload);
      } else {
        res = await api.post("/posts", payload);
      }
      localStorage.removeItem(draftKey);
      notify({ type: "success", message: "Post saved" });
      navigate("/dashboard/posts");
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to save post");
    } finally {
      setLoading(false);
    }
  };

  /* ---- UI ---- */

  return (
    <div className="editor-page">
      <div className="editor-header">
        <div>
          <h2>{isEdit ? "Edit post" : "New post"}</h2>
          <p>Write, preview and publish your content.</p>
        </div>

        <button
          type="button"
          onClick={() => setPreviewMode((p) => !p)}
          className="btn btn-ghost btn-sm"
        >
          {previewMode ? "Hide preview" : "Show preview"}
        </button>
      </div>

      {loading && (
        <>
          <Spinner label="Loading post..." />
          <Skeleton height={120} />
        </>
      )}

      <ErrorBanner message={error} />

      {!loading && (
        <form onSubmit={handleSubmit(onSubmit)} className="editor-form">
          {/* TITLE */}
          <div className="form-group">
            <label>Title</label>
            <input
              {...register("title")}
              placeholder="Post title"
              className={`input ${errors.title ? "input-error" : ""}`}
            />
            {errors.title?.message && (
              <small className="form-error">{errors.title.message}</small>
            )}
          </div>

          {/* STATUS + EXCERPT */}
          <div className="row">
            <div className="form-group">
              <label>Status</label>
              <select {...register("status")} className="input">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>

            <div className="form-group grow">
              <label>Excerpt (optional)</label>
              <textarea
                {...register("excerpt")}
                rows={2}
                className="input"
                placeholder="Short summary for listings"
              />
            </div>
          </div>

          {/* CONTENT + PREVIEW */}
          <div className="editor-grid">
            <div className="editor-main">
              <label>Content</label>
              <RichTextEditor value={content} onChange={setContent} />
              {draftSavedAt && (
                <small className="draft-note">
                  Draft saved {new Date(draftSavedAt).toLocaleTimeString()}
                </small>
              )}
            </div>

            {!previewMode && (
              <div className="editor-preview">
                <label>Live preview</label>
                {content ? (
                  <div
                    className="preview-box"
                    dangerouslySetInnerHTML={{ __html: content }}
                  />
                ) : (
                  <EmptyState
                    title="Nothing to preview yet"
                    description="Start typing to see a live preview."
                  />
                )}
              </div>
            )}
          </div>

          {/* CATEGORIES + TAGS */}
          <div className="row">
            <div className="meta-block">
              <label>Categories</label>
              <div className="checkbox-list">
                {categories.map((cat) => (
                  <label key={cat._id} className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(cat._id)}
                      onChange={() => toggleCategory(cat._id)}
                    />
                    <span>{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="meta-block">
              <label>Tags</label>
              <form onSubmit={handleAddTag} className="tag-input">
                <input
                  name="tag"
                  placeholder="Add tag and press Enter"
                  className="input"
                />
              </form>
              <div className="tag-list">
                {tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="tag-pill"
                  >
                    {tag} ×
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="editor-actions">
            <button
              type="button"
              onClick={() => navigate("/dashboard/posts")}
              className="btn btn-ghost"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save
            </button>
          </div>
        </form>
      )}
    </div>
  );
}