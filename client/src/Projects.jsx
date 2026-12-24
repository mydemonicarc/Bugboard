import { useEffect, useState } from "react";
import { api } from "./api";
import Board from "./Board";
import Modal from "./Modal";
import "./theme.css";
import "./projects.css";

// reads the logged-in user's id from the token
function myId() {
  const part = localStorage.getItem("token").split(".")[1];
  return JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/"))).id;
}

export default function Projects({ onLogout }) {
  const [projects, setProjects] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [popup, setPopup] = useState(null); // "project" or "member"
  const [error, setError] = useState("");
  const me = myId();

  const load = () => api("/projects").then(setProjects).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const project = projects.find((p) => p._id === selectedId);
  const headOf = (p) => p.members.find((m) => m._id === p.owner);

  function show(name) {
    setError("");
    setPopup(name);
  }

  async function submit(e, path) {
    e.preventDefault();
    try {
      await api(path, "POST", Object.fromEntries(new FormData(e.target)));
      show(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeMember(member) {
    if (!window.confirm(`Remove ${member.name} from this project?`)) return;
    try {
      await api(`/projects/${project._id}/members/${member._id}`, "DELETE");
      setError("");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app">
      <nav className="a-nav">
        <b>BugBoard</b>
        <button onClick={onLogout}>Log out</button>
      </nav>

      <main>
        {!popup && error && <p className="a-error">{error}</p>}
        {project ? (
          <>
            <button className="a-ghost" onClick={() => setSelectedId(null)}>Back to projects</button>
            <div className="a-bar">
              <div>
                <h1>{project.name}</h1>
                <p>Project head: <b>{headOf(project)?.name}</b>{project.owner === me && " (you)"}</p>
              </div>
              <div className="a-people">
                {project.members.map((m) => <i key={m._id} title={m.name}>{m.name[0]}</i>)}
                {project.owner === me && <button onClick={() => show("member")}>Manage members</button>}
              </div>
            </div>
            <Board key={`${project._id}-${project.members.length}`} project={project} />
          </>
        ) : (
          <>
            <div className="a-bar">
              <h1>My projects</h1>
              <button onClick={() => show("project")}>New project</button>
            </div>
            {projects.length === 0 && <p>No projects yet. Create your first one.</p>}
            <div className="a-tiles">
              {projects.map((p) => (
                <button key={p._id} className="a-tile" onClick={() => setSelectedId(p._id)}>
                  <h2>{p.name}</h2>
                  <span>Head: {headOf(p)?.name}</span>
                  <span>{p.members.length} member{p.members.length > 1 && "s"}</span>
                  <span className="p-faces">
                    {p.members.map((m) => <i key={m._id} title={m.name}>{m.name[0]}</i>)}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
      </main>

      {popup === "project" && (
        <Modal title="New project" error={error} onClose={() => show(null)}>
          <form onSubmit={(e) => submit(e, "/projects")}>
            <input name="name" placeholder="Project name" required />
            <button>Create project</button>
          </form>
        </Modal>
      )}
      {popup === "member" && project && (
        <Modal title="Members" error={error} onClose={() => show(null)}>
          {project.members.map((m) => (
            <div className="a-bar" key={m._id}>
              <b>{m.name}</b>
              {m._id === project.owner
                ? <span>Project head</span>
                : <button className="a-danger" onClick={() => removeMember(m)}>Remove</button>}
            </div>
          ))}
          <h3>Add a member</h3>
          <form onSubmit={(e) => submit(e, `/projects/${project._id}/members`)}>
            <input name="name" placeholder="Member's name" required />
            <input name="email" type="email" placeholder="Member's email" required />
            <button>Add member</button>
          </form>
        </Modal>
      )}
    </div>
  );
}