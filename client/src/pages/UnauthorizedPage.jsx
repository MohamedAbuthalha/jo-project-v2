import React from "react";
import { Link } from "react-router-dom";

export function UnauthorizedPage() {
  return (
    <div className="unauth-page">
      <div className="unauth-card">
        <div className="unauth-icon" aria-hidden>
          ⛔
        </div>

        <h1 className="unauth-title">Access restricted</h1>

        <p className="unauth-description">
          You do not have permission to view this page.
        </p>

        <div className="unauth-actions">
          <Link to="/" className="btn-primary">
            Go back home
          </Link>
        </div>
      </div>
    </div>
  );
}