import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, getMe } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [username, setUsername] = useState("manager");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { setManager } = useAuth();

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { access_token } = await login(username, password);
      localStorage.setItem("lf_token", access_token);
      const me = await getMe();
      setManager(me);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <form onSubmit={onSubmit} className="bg-white p-8 rounded-lg shadow w-80">
        <h1 className="text-xl font-semibold mb-4">LaundryFlow — Manager Login</h1>
        <label className="block text-sm mb-1">Username</label>
        <input
          className="w-full border rounded px-2 py-1 mb-3"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <label className="block text-sm mb-1">Password</label>
        <input
          type="password"
          className="w-full border rounded px-2 py-1 mb-3"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="text-red-600 text-sm mb-2">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full bg-slate-800 text-white rounded py-2 disabled:opacity-50"
        >
          {busy ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}