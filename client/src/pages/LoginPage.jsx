import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { ErrorBanner } from "../components/ErrorBanner";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export function LoginPage() {
  const navigate = useNavigate();
  const { login, loading, error } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    const res = await login(data);
    if (res.ok) navigate("/dashboard");
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Sign in</h1>
          <p>Access your dashboard.</p>
        </div>

        <ErrorBanner message={error} />

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
          <div className="form-group">
            <label>Email</label>
            <input
              {...register("email")}
              placeholder="you@domain.com"
              autoComplete="email"
              className={`input ${errors.email ? "input-error" : ""}`}
            />
            {errors.email?.message && (
              <small className="form-error">{errors.email.message}</small>
            )}
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              {...register("password")}
              type="password"
              autoComplete="current-password"
              className={`input ${errors.password ? "input-error" : ""}`}
            />
            {errors.password?.message && (
              <small className="form-error">{errors.password.message}</small>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary btn-full"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="auth-footer">
          <span>New here?</span>
          <Link to="/register" className="auth-link">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}