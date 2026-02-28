import React from "react";
import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #0f172a, #1e293b)",
        padding: "24px",
      }}
    >
      <div
        style={{
          maxWidth: "480px",
          width: "100%",
          padding: "48px 32px",
          borderRadius: "20px",
          background: "rgba(255,255,255,0.05)",
          backdropFilter: "blur(12px)",
          textAlign: "center",
          boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
          color: "#ffffff",
        }}
      >
        <div
          style={{
            fontSize: "72px",
            fontWeight: "800",
            marginBottom: "16px",
            background: "linear-gradient(90deg, #6366f1, #22d3ee)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          404
        </div>

        <h1
          style={{
            fontSize: "28px",
            fontWeight: "600",
            marginBottom: "12px",
          }}
        >
          Page not found
        </h1>

        <p
          style={{
            fontSize: "15px",
            color: "rgba(255,255,255,0.7)",
            marginBottom: "32px",
          }}
        >
          The page you are looking for does not exist or may have been moved.
        </p>

        <Link
          to="/"
          style={{
            display: "inline-block",
            padding: "12px 24px",
            borderRadius: "10px",
            background: "linear-gradient(90deg, #6366f1, #22d3ee)",
            color: "#fff",
            fontWeight: "600",
            textDecoration: "none",
            transition: "0.3s ease",
          }}
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}