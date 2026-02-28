import React from "react";

export function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const canPrev = page > 1;
  const canNext = page < totalPages;

  return (
    <div className="pagination">
      <button
        type="button"
        disabled={!canPrev}
        onClick={() => canPrev && onPageChange(page - 1)}
        className={`pagination-btn ${!canPrev ? "disabled" : ""}`}
      >
        ← Previous
      </button>

      <div className="pagination-info">
        Page <strong>{page}</strong> of <strong>{totalPages}</strong>
      </div>

      <button
        type="button"
        disabled={!canNext}
        onClick={() => canNext && onPageChange(page + 1)}
        className={`pagination-btn ${!canNext ? "disabled" : ""}`}
      >
        Next →
      </button>
    </div>
  );
}