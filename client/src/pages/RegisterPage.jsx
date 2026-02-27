import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { ErrorBanner } from "../components/ErrorBanner";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6)
});

export function RegisterPage() {
  const navigate = useNavigate();
  const { register: registerUser, loading, error } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    const res = await registerUser(data);
    if (res.ok) navigate("/dashboard");
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Create account</h1>
          <p>The first registered user becomes an admin.</p>
        </div>

        <ErrorBanner message={error} />

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
          <label className="form-field">
            <span>Name</span>
            <input
              {...register("name")}
              placeholder="Your name"
              autoComplete="name"
              className={`input ${errors.name ? "input-error" : ""}`}
            />
            {errors.name?.message && (
              <small className="error-text">
                {errors.name.message}
              </small>
            )}
          </label>

          <label className="form-field">
            <span>Email</span>
            <input
              {...register("email")}
              placeholder="you@domain.com"
              autoComplete="email"
              className={`input ${errors.email ? "input-error" : ""}`}
            />
            {errors.email?.message && (
              <small className="error-text">
                {errors.email.message}
              </small>
            )}
          </label>

          <label className="form-field">
            <span>Password</span>
            <input
              {...register("password")}
              type="password"
              autoComplete="new-password"
              className={`input ${errors.password ? "input-error" : ""}`}
            />
            {errors.password?.message && (
              <small className="error-text">
                {errors.password.message}
              </small>
            )}
          </label>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="auth-footer">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}