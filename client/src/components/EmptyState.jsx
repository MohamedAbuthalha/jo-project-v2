import React from "react";

export function EmptyState({
  title,
  description,
  action,
  icon,
}) {
  return (
    <div className="empty-state">
      {icon && <div className="empty-icon">{icon}</div>}

      <h3 className="empty-title">{title}</h3>

      {description && (
        <p className="empty-description">{description}</p>
      )}

      {action && <div className="empty-action">{action}</div>}
    </div>
  );
}