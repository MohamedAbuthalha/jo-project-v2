import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { useNotification } from "../contexts/NotificationContext";
import { useAuth } from "../contexts/AuthContext";
import { ROLES } from "../lib/roles";

export function CategoriesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const { notify } = useNotification();
  const { user } = useAuth();
  const isAdmin = user?.role === ROLES.ADMIN;

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/categories");
      setItems(res.data || []);
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const res = await api.post("/categories", {
        name: newName.trim(),
        description: newDescription.trim() || undefined
      });
      setItems((prev) => [res.data, ...prev]);
      setNewName("");
      setNewDescription("");
      notify("Category created", "success");
    } catch (err) {
      notify(err?.response?.data?.message || "Failed to create category", "error");
    } finally {
      setCreating(false);
    }
  };

  const handleUpdate = async (id, changes) => {
    try {
      const res = await api.patch(`/categories/${id}`, changes);
      setItems((prev) => prev.map((c) => (c._id === id ? res.data : c)));
      notify("Category updated", "success");
    } catch (err) {
      notify(err?.response?.data?.message || "Failed to update category", "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this category? This cannot be undone.")) return;
    try {
      await api.delete(`/categories/${id}`);
      setItems((prev) => prev.filter((c) => c._id !== id));
      notify("Category deleted", "success");
    } catch (err) {
      notify(err?.response?.data?.message || "Failed to delete category", "error");
    }
  };

  return (
    <div className="categories-page">
      <div className="page-header">
        <div>
          <h2>Categories</h2>
          <p>Organize posts into reusable categories.</p>
        </div>
      </div>

      <ErrorBanner message={error} />
      {loading && <Spinner label="Loading categories..." />}

      {/* Create Form */}
      <form onSubmit={handleCreate} className="create-form">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Category name"
          className="input"
        />
        <input
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
          placeholder="Description (optional)"
          className="input"
        />
        <button
          type="submit"
          disabled={creating}
          className="btn btn-primary"
        >
          {creating ? "Adding..." : "Add Category"}
        </button>
      </form>

      {/* Table */}
      {items.length > 0 && (
        <div className="table-card">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Slug</th>
                <th>Description</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((cat) => (
                <CategoryRow
                  key={cat._id}
                  category={cat}
                  onUpdate={handleUpdate}
                  onDelete={isAdmin ? handleDelete : null}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && items.length === 0 && !error && (
        <div className="empty-state">
          <div className="empty-title">No categories yet</div>
          <div className="empty-sub">
            Create your first category to organize content.
          </div>
        </div>
      )}
    </div>
  );
}

function CategoryRow({ category, onUpdate, onDelete }) {
  const [name, setName] = useState(category.name);
  const [description, setDescription] = useState(category.description || "");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onUpdate(category._id, {
      name: name.trim(),
      description: description.trim() || undefined
    });
    setDirty(false);
    setSaving(false);
  };

  return (
    <tr className="table-row">
      <td>
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setDirty(true);
          }}
          className="input input-sm"
        />
      </td>
      <td className="slug-cell">{category.slug}</td>
      <td>
        <input
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            setDirty(true);
          }}
          className="input input-sm"
        />
      </td>
      <td className="actions-cell">
        {dirty && (
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="btn btn-primary btn-sm"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(category._id)}
            className="btn btn-danger btn-sm"
          >
            Delete
          </button>
        )}
      </td>
    </tr>
  );
}