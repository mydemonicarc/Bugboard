import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import BugDetails from "./BugDetails";
import Modal from "./Modal";

const STATUSES = ["To Do", "In Progress", "Done"];
const PRIORITIES = ["Low", "Medium", "High"];

export default function Board({ project }) {
  const base = `/projects/${project._id}/bugs`;
  const [bugs, setBugs] = useState([]);
  const [filter, setFilter] = useState({ priority: "", assignee: "" });
  const [openId, setOpenId] = useState(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api(`${base}?${new URLSearchParams(filter)}`).then(setBugs).catch((e) => setError(e.message));
  }, [base, filter]);
  useEffect(() => { load(); }, [load]);

  async function run(action) {
    setError("");
    try {
      await action();
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const move = (id, status) => run(() => api(`${base}/${id}`, "PATCH", { status }));

  function addBug(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    run(async () => {
      await api(base, "POST", body);
      setAdding(false);
    });
  }

  const memberOptions = project.members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>);
  const priorityOptions = PRIORITIES.map((p) => <option key={p}>{p}</option>);
  const openBug = bugs.find((b) => b._id === openId);

  return (
    <>
      <div className="a-bar">
        <button onClick={() => { setError(""); setAdding(true); }}>New bug</button>
        <div className="a-filters">
          <select aria-label="Priority" value={filter.priority} onChange={(e) => setFilter({ ...filter, priority: e.target.value })}>
            <option value="">All priorities</option>{priorityOptions}
          </select>
          <select aria-label="Assignee" value={filter.assignee} onChange={(e) => setFilter({ ...filter, assignee: e.target.value })}>
            <option value="">All assignees</option>{memberOptions}
          </select>
        </div>
      </div>
      {error && !adding && !openBug && <p className="a-error">{error}</p>}

      <div className="a-board">
        {STATUSES.map((status) => {
          const list = bugs.filter((b) => b.status === status);
          return (
            <div
              className="a-column"
              key={status}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const id = e.dataTransfer.getData("text/plain");
                if (bugs.some((b) => b._id === id)) move(id, status);
              }}
            >
              <h3>{status} ({list.length})</h3>
              {list.length === 0 && <p className="a-hint">Drag a bug here</p>}
              {list.map((bug) => (
                <article
                  key={bug._id}
                  className={`a-bug ${bug.priority}`}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", bug._id)}
                  onClick={() => { setError(""); setOpenId(bug._id); }}
                >
                  <button className="a-title">{bug.title}</button>
                  <span>{bug.priority} priority, {bug.assignee?.name || "Unassigned"}</span>
                  <select
                    aria-label="Status"
                    value={bug.status}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => move(bug._id, e.target.value)}
                  >
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </article>
              ))}
            </div>
          );
        })}
      </div>

      {adding && (
        <Modal title="New bug" error={error} onClose={() => setAdding(false)}>
          <form onSubmit={addBug}>
            <input name="title" placeholder="What's broken?" required />
            <textarea name="description" rows={3} placeholder="Description (optional)" />
            <select name="priority" aria-label="Priority" defaultValue="Medium">{priorityOptions}</select>
            <select name="assignee" aria-label="Assignee"><option value="">Unassigned</option>{memberOptions}</select>
            <button>Add bug</button>
          </form>
        </Modal>
      )}
      {openBug && (
        <BugDetails
          key={openBug._id}
          bug={openBug}
          path={`${base}/${openBug._id}`}
          memberOptions={memberOptions}
          priorityOptions={priorityOptions}
          run={run}
          headId={project.owner}
          error={error}
          onClose={() => setOpenId(null)}
        />
      )}
    </>
  );
}