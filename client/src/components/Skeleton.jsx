import React from "react";

export function Skeleton({
  height = 16,
  width = "100%",
  radius = 12,
  style = {}
}) {
  return (
    <div
      className="skeleton"
      style={{
        height,
        width,
        borderRadius: radius,
        ...style
      }}
    />
  );
}