import React, { createContext, useContext, useState, useCallback } from "react";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [items, setItems] = useState([]);

  const notify = useCallback((message, type = "info", timeout = 4000) => {
    const id = crypto.randomUUID();
    const item = { id, message, type };
    setItems((prev) => [...prev, item]);
    if (timeout) {
      setTimeout(() => {
        setItems((prev) => prev.filter((x) => x.id !== id));
      }, timeout);
    }
  }, []);

  const clear = useCallback(() => setItems([]), []);

  return (
    <NotificationContext.Provider value={{ notify, clear }}>
      {children}
      <div
        style={{
          position: "fixed",
          top: 16,
          right: 16,
          display: "grid",
          gap: 8,
          zIndex: 50
        }}
      >
        {items.map((item) => (
          <div
            key={item.id}
            style={{
              padding: "8px 10px",
              borderRadius: 8,
              background:
                item.type === "error"
                  ? "#fee2e2"
                  : item.type === "success"
                  ? "#dcfce7"
                  : "#e0f2fe",
              color:
                item.type === "error"
                  ? "#7f1d1d"
                  : item.type === "success"
                  ? "#14532d"
                  : "#0f172a",
              border:
                item.type === "error"
                  ? "1px solid #fecaca"
                  : item.type === "success"
                  ? "1px solid #bbf7d0"
                  : "1px solid #bae6fd",
              boxShadow: "0 8px 16px rgba(15,23,42,0.15)",
              maxWidth: 320
            }}
          >
            {item.message}
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotification must be used within NotificationProvider");
  return ctx;
}

