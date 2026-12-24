import { useEffect, useState } from "react";
import { api } from "./api";
import Board from "./Board";

export default function Projects({ onLogout }) {
  const [projects, setProjects] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState("");

  const load = () => api("/projects").then(setProjects).catch((e) => setMessage(e.message));
  useEffect(() => { load(); }, []);

  async function submit(e, path, success) {
    e.preventDefault();
    const form = e.target;
    try {
      await api(path, "POST", Object.fromEntries(new FormData(form)));
      form.reset();
      setMessage(success);
      load();
    } catch (err) {
      setMessage(err.message);
    }
  }

  function open(id) {
    setSelectedId(id);
    setMessage("");
  }

  const project = projects.find((p) => p._id === selectedId);

  return (
    <main className="page">
      <header>
        <h1>BugBoard</h1>
        <button onClick={onLogout}>Log out</button>
      </header>
      {message && <p>{message}</p>}

      {project ? (
        <>
          <button className="link" onClick={() => open(null)}>← All projects</button>
          <h2>{project.name}</h2>
          <p>Members: {project.members.map((m) => m.name).join(", ")}</p>
          <form className="row" onSubmit={(e) => submit(e, `/projects/${project._id}/members`, "Member added")}>
            <input name="email" type="email" placeholder="Member's email" required />
            <button>Add member</button>
          </form>
          <Board project={project} />
        </>
      ) : (
        <>
          <form className="row" onSubmit={(e) => submit(e, "/projects", "Project created")}>
            <input name="name" placeholder="New project name" required />
            <button>Create</button>
          </form>
          {projects.length === 0 && <p>No projects yet.</p>}
          {projects.map((p) => (
            <div className="bug" key={p._id} onClick={() => open(p._id)}>{p.name}</div>
          ))}
        </>
      )}
    </main>
  );
}