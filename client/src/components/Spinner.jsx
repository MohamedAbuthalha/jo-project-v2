import React from "react";

export function Spinner({
  label,
  size = 24,
  center = false
}) {
  return (
    <div
      className={`spinner-wrapper ${center ? "spinner-center" : ""}`}
      role="status"
    >
      <div
        className="spinner"
        style={{
          width: size,
          height: size
        }}
      />
      {label && <span className="spinner-label">{label}</span>}
    </div>
  );
}