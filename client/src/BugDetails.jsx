import { useEffect, useState } from "react";
import { api } from "./api";

export default function BugDetails({ bug, path, memberOptions, priorityOptions, run, error, onClose }) {
  const [comments, setComments] = useState([]);

  useEffect(() => {
    api(`${path}/comments`).then(setComments).catch(() => setComments([]));
  }, [path]);

  function save(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    run(async () => {
      await api(path, "PATCH", body);
      onClose();
    });
  }

  function addComment(e) {
    e.preventDefault();
    const form = e.target;
    run(async () => {
      await api(`${path}/comments`, "POST", Object.fromEntries(new FormData(form)));
      form.reset();
      setComments(await api(`${path}/comments`));
    });
  }

  function remove() {
    run(async () => {
      await api(path, "DELETE");
      onClose();
    });
  }

  return (
    <div className="overlay">
      <div className="details">
        <header>
          <h2>Bug details</h2>
          <button className="link" onClick={onClose}>✕ Close</button>
        </header>
        {error && <p className="error">{error}</p>}

        <form onSubmit={save}>
          <label>Title<input name="title" defaultValue={bug.title} required /></label>
          <label>Description<textarea name="description" rows={3} defaultValue={bug.description} /></label>
          <label>Priority<select name="priority" defaultValue={bug.priority}>{priorityOptions}</select></label>
          <label>Assignee
            <select name="assignee" defaultValue={bug.assignee?._id || ""}>
              <option value="">Unassigned</option>{memberOptions}
            </select>
          </label>
          <button>Save changes</button>
        </form>

        <h3>Comments</h3>
        {comments.length === 0 && <p>No comments yet.</p>}
        {comments.map((c) => <p key={c._id}><b>{c.author?.name}:</b> {c.text}</p>)}
        <form onSubmit={addComment}>
          <input name="text" placeholder="Write a comment" required />
          <button>Add comment</button>
        </form>

        <button className="danger" onClick={remove}>Delete bug</button>
      </div>
    </div>
  );
}