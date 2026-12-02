import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Lock, Mail } from "lucide-react";
import { homePathFor, useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../services/api";
import { AuthInput, FormAlert, PasswordInput, SubmitButton } from "./AuthFields";
import AuthShell from "./AuthShell";

export default function Login({ role }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isRecruiter = role === "RECRUITER";

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const user = await login(form.email, form.password, role);
      navigate(location.state?.from || homePathFor(user), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Login failed"));
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      variant="login"
      role={role}
      title="Welcome Back!"
      subtitle={
        isRecruiter
          ? "Your next hire is just one step away. Sign in to manage postings and applicants."
          : "Your next opportunity is just one step away."
      }
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        {error && <FormAlert>{error}</FormAlert>}
        <AuthInput
          label="Email address"
          icon={Mail}
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={update}
          required
        />
        <PasswordInput
          label="Password"
          icon={Lock}
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={form.password}
          onChange={update}
          required
        />
        <SubmitButton busy={submitting} busyLabel="Logging in…" disabled={!form.email || !form.password}>
          Login
        </SubmitButton>
      </form>

      <p className="mt-7 border-t border-slate-100 pt-6 text-center text-sm text-slate-500">
        New to GovConnect?{" "}
        <Link
          to={isRecruiter ? "/register/recruiter" : "/register/candidate"}
          className="font-semibold text-royal-700 underline-offset-4 transition hover:text-royal-600 hover:underline"
        >
          Create an account.
        </Link>
      </p>
    </AuthShell>
  );
}
