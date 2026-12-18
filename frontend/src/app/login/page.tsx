"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import {
  loginSchema,
  registerSchema,
  type LoginFormValues,
  type RegisterFormValues,
} from "@/lib/validators";
import { ApiError } from "@/lib/api";

const INPUT_CLASS =
  "w-full rounded-xl border border-gallery-border bg-white px-3.5 py-2.5 text-sm text-gallery-ink placeholder:text-gallery-faint transition focus:border-gallery-accent";

export default function LoginPage() {
  const router = useRouter();
  const { login, register: registerUser, demoLogin } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [demoLoading, setDemoLoading] = useState(false);

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const handleLogin = async (values: LoginFormValues) => {
    try {
      await login(values.email, values.password);
      router.push("/");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not sign in");
    }
  };

  const handleRegister = async (values: RegisterFormValues) => {
    try {
      await registerUser(values.name, values.email, values.password);
      router.push("/");
    } catch (err) {
      if (err instanceof ApiError && err.details) {
        Object.entries(err.details).forEach(([field, message]) => {
          registerForm.setError(field as keyof RegisterFormValues, { message });
        });
      }
      toast.error(err instanceof ApiError ? err.message : "Could not create account");
    }
  };

  const handleDemo = async () => {
    try {
      setDemoLoading(true);
      await demoLogin();
      router.push("/");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Demo sign-in failed");
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-gallery-ink">
          {mode === "login" ? "Sign in to StageBook" : "Create your account"}
        </h1>
        <p className="mt-2 text-sm text-gallery-muted">
          Manage your venue listings, artist profiles, and show bookings.
        </p>
      </div>

      <div className="rounded-2xl border border-gallery-border bg-white p-6 shadow-sm sm:p-7">
        <div className="mb-6 grid grid-cols-2 rounded-xl bg-gallery-subtle p-1">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`rounded-lg py-2 text-sm font-medium transition ${
              mode === "login"
                ? "bg-white text-gallery-ink shadow-sm"
                : "text-gallery-muted hover:text-gallery-ink"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`rounded-lg py-2 text-sm font-medium transition ${
              mode === "register"
                ? "bg-white text-gallery-ink shadow-sm"
                : "text-gallery-muted hover:text-gallery-ink"
            }`}
          >
            Register
          </button>
        </div>

        {mode === "login" ? (
          <form onSubmit={loginForm.handleSubmit(handleLogin)} noValidate className="space-y-4">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-gallery-ink">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                className={INPUT_CLASS}
                {...loginForm.register("email")}
              />
              {loginForm.formState.errors.email && (
                <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                  {loginForm.formState.errors.email.message}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-sm font-medium text-gallery-ink">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                placeholder="••••••••"
                className={INPUT_CLASS}
                {...loginForm.register("password")}
              />
              {loginForm.formState.errors.password && (
                <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                  {loginForm.formState.errors.password.message}
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={loginForm.formState.isSubmitting}
              className="w-full rounded-full bg-gallery-ink py-2.5 text-sm font-semibold text-white transition hover:bg-gallery-accent disabled:opacity-60"
            >
              {loginForm.formState.isSubmitting ? "Signing in..." : "Sign in"}
            </button>
          </form>
        ) : (
          <form onSubmit={registerForm.handleSubmit(handleRegister)} noValidate className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="mb-1.5 block text-sm font-medium text-gallery-ink">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                placeholder="Jordan Miles"
                className={INPUT_CLASS}
                {...registerForm.register("name")}
              />
              {registerForm.formState.errors.name && (
                <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                  {registerForm.formState.errors.name.message}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="reg-email" className="mb-1.5 block text-sm font-medium text-gallery-ink">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                placeholder="you@example.com"
                className={INPUT_CLASS}
                {...registerForm.register("email")}
              />
              {registerForm.formState.errors.email && (
                <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                  {registerForm.formState.errors.email.message}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="reg-password" className="mb-1.5 block text-sm font-medium text-gallery-ink">
                Password (min 8 characters)
              </label>
              <input
                id="reg-password"
                type="password"
                placeholder="••••••••"
                className={INPUT_CLASS}
                {...registerForm.register("password")}
              />
              {registerForm.formState.errors.password && (
                <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                  {registerForm.formState.errors.password.message}
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={registerForm.formState.isSubmitting}
              className="w-full rounded-full bg-gallery-ink py-2.5 text-sm font-semibold text-white transition hover:bg-gallery-accent disabled:opacity-60"
            >
              {registerForm.formState.isSubmitting ? "Creating account..." : "Create account"}
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-gallery-border pt-5">
          <p className="text-center text-xs text-gallery-faint">Want to try booking right away?</p>
          <button
            type="button"
            onClick={handleDemo}
            disabled={demoLoading}
            className="mt-2.5 w-full rounded-full border border-gallery-border bg-gallery-bg py-2.5 text-sm font-medium text-gallery-ink transition hover:bg-gallery-subtle disabled:opacity-60"
          >
            {demoLoading ? "Signing into demo account..." : "Continue with Demo Account"}
          </button>
        </div>
      </div>
    </div>
  );
}
