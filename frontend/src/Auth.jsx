import { useState } from "react";
import { loginUser, registerUser } from "./api/authApi";
import { Wallet, Eye, EyeOff } from "lucide-react";

export default function Auth({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function clearMessages() {
    setError("");
    setSuccess("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    clearMessages();
    setLoading(true);

    try {
      const response = isRegister
        ? await registerUser({ name, email, password })
        : await loginUser({ email, password });

      localStorage.setItem("fintrack_token", response.token);

      localStorage.setItem(
        "fintrack_user",
        JSON.stringify({
          id: response.id,
          name: response.name,
          email: response.email,
        })
      );

      onLogin(response);
    } catch (err) {
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const fieldClass =
    "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#7566D9] focus:ring-2 focus:ring-[#7566D9]/10";

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-700";

  return (
    <div className="min-h-screen bg-[#F5F6FC] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl shadow-indigo-100/60">

        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#7566D9] text-white">
            <Wallet size={28} />
          </div>

          <h1 className="text-3xl font-bold text-[#172554]">
            FinTrack
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your money with confidence.
          </p>
        </div>

        {/* Login / Register Tabs */}
        <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setIsRegister(false);
              clearMessages();
            }}
            className={`rounded-lg py-2.5 text-sm font-semibold transition ${
              !isRegister
                ? "bg-white text-[#7566D9] shadow-sm"
                : "text-slate-500"
            }`}
          >
            Login
          </button>

          <button
            type="button"
            onClick={() => {
              setIsRegister(true);
              clearMessages();
            }}
            className={`rounded-lg py-2.5 text-sm font-semibold transition ${
              isRegister
                ? "bg-white text-[#7566D9] shadow-sm"
                : "text-slate-500"
            }`}
          >
            Register
          </button>
        </div>

        {/* Heading */}
        <h2 className="mb-1 text-xl font-bold text-slate-800">
          {isRegister ? "Create your account" : "Welcome back"}
        </h2>

        <p className="mb-6 text-sm text-slate-500">
          {isRegister
            ? "Enter your details to get started."
            : "Login to access your personal dashboard."}
        </p>

        {/* Authentication Form */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {isRegister && (
            <div>
              <label className={labelClass}>
                Full name
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                required
                className={fieldClass}
              />
            </div>
          )}

          <div>
            <label className={labelClass}>
              Email address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className={fieldClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                minLength={isRegister ? 8 : undefined}
                required
                className={`${fieldClass} pr-12`}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            {isRegister && (
              <p className="mt-1 text-xs text-slate-400">
                Password must contain at least 8 characters.
              </p>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700">
              {success}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#7566D9] py-3.5 font-semibold text-white shadow-lg shadow-[#7566D9]/20 transition hover:bg-[#6555C8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create Account"
                : "Login to FinTrack"}
          </button>
        </form>

        {/* Switch Login / Register */}
        <p className="mt-6 text-center text-sm text-slate-500">
          {isRegister
            ? "Already have an account?"
            : "Don't have an account?"}{" "}

          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              clearMessages();
            }}
            className="font-semibold text-[#7566D9] hover:underline"
          >
            {isRegister ? "Login" : "Register"}
          </button>
        </p>

      </div>
    </div>
  );
}