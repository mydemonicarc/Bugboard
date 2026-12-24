import { useEffect, useState } from "react";
import { api } from "./api";
import Modal from "./Modal";

export default function BugDetails({ bug, path, memberOptions, priorityOptions, run, error, headId, onClose }) {
  const part = localStorage.getItem("token").split(".")[1];
  const me = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/"))).id;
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

  function removeComment(id) {
    run(async () => {
      await api(`${path}/comments/${id}`, "DELETE");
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
    <Modal title="Bug details" error={error} onClose={onClose}>
      <form onSubmit={save}>
        <input name="title" aria-label="Title" defaultValue={bug.title} required />
        <textarea name="description" aria-label="Description" rows={3} placeholder="Description" defaultValue={bug.description} />
        <select name="priority" aria-label="Priority" defaultValue={bug.priority}>{priorityOptions}</select>
        <select name="assignee" aria-label="Assignee" defaultValue={bug.assignee?._id || ""}>
          <option value="">Unassigned</option>{memberOptions}
        </select>
        <button>Save changes</button>
      </form>

      <h3>Comments</h3>
      {comments.length === 0 && <p>No comments yet.</p>}
      {comments.map((c) => (
        <div className="a-bar" key={c._id}>
          <span><b>{c.author?.name}:</b> {c.text}</span>
          {(c.author?._id === me || headId === me) && (
            <button className="a-ghost" onClick={() => removeComment(c._id)}>Delete</button>
          )}
        </div>
      ))}
      <form onSubmit={addComment}>
        <input name="text" placeholder="Write a comment" required />
        <button>Add comment</button>
      </form>
      <button className="a-danger" onClick={remove}>Delete bug</button>
    </Modal>
  );
}