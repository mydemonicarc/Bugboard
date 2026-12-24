import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import BugDetails from "./BugDetails";

const STATUSES = ["To Do", "In Progress", "Done"];
const PRIORITIES = ["Low", "Medium", "High"];

export default function Board({ project }) {
  const base = `/projects/${project._id}/bugs`;
  const [bugs, setBugs] = useState([]);
  const [filter, setFilter] = useState({ priority: "", assignee: "" });
  const [openId, setOpenId] = useState(null);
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

  function addBug(e) {
    e.preventDefault();
    const form = e.target;
    run(async () => {
      await api(base, "POST", Object.fromEntries(new FormData(form)));
      form.reset();
    });
  }

  const memberOptions = project.members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>);
  const priorityOptions = PRIORITIES.map((p) => <option key={p}>{p}</option>);
  const openBug = bugs.find((b) => b._id === openId);

  return (
    <>
      <form className="row" onSubmit={addBug}>
        <input name="title" placeholder="Bug title" required />
        <select name="priority" defaultValue="Medium">{priorityOptions}</select>
        <select name="assignee"><option value="">Unassigned</option>{memberOptions}</select>
        <button>Add bug</button>
      </form>

      <div className="row">
        <select value={filter.priority} onChange={(e) => setFilter({ ...filter, priority: e.target.value })}>
          <option value="">All priorities</option>{priorityOptions}
        </select>
        <select value={filter.assignee} onChange={(e) => setFilter({ ...filter, assignee: e.target.value })}>
          <option value="">All assignees</option>{memberOptions}
        </select>
      </div>
      {error && <p className="error">{error}</p>}

      <div className="board">
        {STATUSES.map((status) => (
          <section key={status}>
            <h3>{status}</h3>
            {bugs.filter((b) => b.status === status).map((bug) => (
              <div className="bug" key={bug._id}>
                <strong>{bug.title}</strong>
                <p>{bug.priority} · {bug.assignee?.name || "Unassigned"}</p>
                <select
                  value={bug.status}
                  onChange={(e) => run(() => api(`${base}/${bug._id}`, "PATCH", { status: e.target.value }))}
                >
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
                <button className="link" onClick={() => setOpenId(bug._id)}>View details</button>
              </div>
            ))}
          </section>
        ))}
      </div>

      {openBug && (
        <BugDetails
          key={openBug._id}
          bug={openBug}
          path={`${base}/${openBug._id}`}
          memberOptions={memberOptions}
          priorityOptions={priorityOptions}
          run={run}
          error={error}
          onClose={() => setOpenId(null)}
        />
      )}
    </>
  );
}