import { useState } from "react";
import { api } from "./api";

export default function Login({ onSuccess }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = mode === "login"
        ? await api.login(email, password)
        : await api.register(email, password);
      api.setToken(result.token);
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{
      minHeight: "100%", display: "flex", alignItems: "center", justifyContent: "center",
      background: "#0f1420", fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif", padding: 16,
    }}>
      <form onSubmit={submit} style={{
        background: "#161c2c", border: "1px solid #232b40", borderRadius: 14, padding: 28, width: "100%", maxWidth: 360,
      }}>
        <div style={{ fontSize: 12, letterSpacing: "0.12em", color: "#7c8fd4", fontWeight: 600, marginBottom: 6 }}>
          PLACEMENT PIPELINE
        </div>
        <h1 style={{ margin: "0 0 20px", fontSize: 22, fontWeight: 700, color: "#e6e9f0" }}>
          {mode === "login" ? "Log in" : "Set up your account"}
        </h1>

        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 11, color: "#8a93a6", marginBottom: 5, fontWeight: 500 }}>Email</div>
          <input
            type="email" value={email} onChange={e => setEmail(e.target.value)} required
            style={inputStyle} autoFocus
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 11, color: "#8a93a6", marginBottom: 5, fontWeight: 500 }}>Password</div>
          <input
            type="password" value={password} onChange={e => setPassword(e.target.value)} required
            minLength={mode === "register" ? 8 : undefined}
            style={inputStyle}
          />
        </div>

        {error && (
          <div style={{ fontSize: 12, color: "#e08585", marginBottom: 14, lineHeight: 1.4 }}>{error}</div>
        )}

        <button type="submit" disabled={busy} style={{
          width: "100%", background: "#7c8fd4", color: "#0f1420", border: "none", borderRadius: 8,
          padding: "11px 0", fontWeight: 700, fontSize: 14, cursor: busy ? "default" : "pointer",
          opacity: busy ? 0.7 : 1,
        }}>
          {busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
        </button>

        <div style={{ marginTop: 16, textAlign: "center" }}>
          <button
            type="button"
            onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
            style={{ background: "none", border: "none", color: "#565f75", fontSize: 12, cursor: "pointer" }}
          >
            {mode === "login" ? "First time setting this up? Create account" : "Already have an account? Log in"}
          </button>
        </div>
      </form>
    </div>
  );
}

const inputStyle = {
  width: "100%", background: "#0f1420", color: "#e6e9f0", border: "1px solid #2a3346",
  borderRadius: 7, padding: "9px 10px", fontSize: 13, outline: "none",
};
