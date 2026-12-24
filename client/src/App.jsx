import { useState } from "react";
import Landing from "./Landing";
import Auth from "./Auth";
import Projects from "./Projects";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [mode, setMode] = useState(null); // null = landing page

  function login(newToken) {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  }

  function logout() {
    localStorage.removeItem("token");
    setMode(null);
    setToken(null);
  }

  function openAuth(next) {
    window.scrollTo(0, 0);
    setMode(next);
  }

  if (token) return <Projects onLogout={logout} />;
  if (mode) return <Auth startWith={mode} onLogin={login} onBack={() => setMode(null)} />;
  return <Landing onAuth={openAuth} />;
}