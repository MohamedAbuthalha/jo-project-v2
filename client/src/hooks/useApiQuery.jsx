import { useEffect, useState } from "react";
import { api } from "../lib/api";

export function useApiQuery(key, path, { params, enabled = true } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const fetchData = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get(path, { params });
        if (cancelled) return;
        setData(res.data);
      } catch (e) {
        if (cancelled) return;
        setError(e?.response?.data?.message || "Something went wrong");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchData();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, JSON.stringify(params), enabled, key]);

  return { data, loading, error, setData, setError };
}

