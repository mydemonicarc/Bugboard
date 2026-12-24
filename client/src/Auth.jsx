import { useState } from "react";
import { api } from "./api";

export default function Auth({ startWith, onLogin, onBack }) {
  const [isSignup, setIsSignup] = useState(startWith === "signup");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const body = Object.fromEntries(new FormData(e.target));
    try {
      const data = await api(isSignup ? "/auth/signup" : "/auth/login", "POST", body);
      onLogin(data.token);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="card">
      <button className="link" onClick={onBack}>Back to home</button>
      <h1>{isSignup ? "Join BugBoard" : "Welcome back"}</h1>
      <form onSubmit={handleSubmit}>
        {isSignup && <input name="name" placeholder="Name" required />}
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password" minLength={6} required />
        <button>{isSignup ? "Sign up" : "Log in"}</button>
      </form>
      {error && <p className="error">{error}</p>}
      <button className="link" onClick={() => setIsSignup(!isSignup)}>
        {isSignup ? "Have an account? Log in" : "New here? Sign up"}
      </button>
    </main>
  );
}