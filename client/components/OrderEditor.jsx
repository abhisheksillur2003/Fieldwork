import { useEffect, useRef, useState } from "react";
import { ClipboardList, X } from "lucide-react";
import {
  categories,
  code,
  locations,
  priorities,
  statuses,
  team,
} from "../../shared/workspace.js";
import { request } from "../api.js";

export default function OrderEditor({ initial, close, saved, refresh }) {
  const ref = useRef(null);
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState({});
  const editing = Boolean(initial._id);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  function bind(key) {
    return {
      name: key,
      value: form[key],
      "aria-invalid": Boolean(fields[key]),
      "aria-describedby": fields[key] ? key + "-error" : undefined,
      onChange: (e) => {
        setForm({ ...form, [key]: e.target.value });
        setFields({ ...fields, [key]: undefined });
      },
    };
  }
  const fieldError = (key) =>
    fields[key] && <small id={key + "-error"}>{fields[key]}</small>;
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setFields({});
    try {
      const result = await request(
        editing ? "/orders/" + initial._id : "/orders",
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        },
      );
      saved(result, editing);
    } catch (err) {
      setError(err.message);
      setFields(err.fields || {});
      setBusy(false);
      if (err.status === 409 || err.status === 404) refresh();
    }
  }
  return (
    <dialog
      ref={ref}
      aria-labelledby="editor-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <form onSubmit={submit}>
        <header className="dialog-header">
          <span className="dialog-icon">
            <ClipboardList size={21} />
          </span>
          <div>
            {editing && (
              <span className="order-code">{code(initial.number)}</span>
            )}
            <h2 id="editor-title">
              {editing ? "Edit work order" : "New work order"}
            </h2>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Close dialog"
            onClick={close}
            disabled={busy}
          >
            <X size={20} />
          </button>
        </header>
        <fieldset disabled={busy} className="form-fields">
          <label>
            Title
            <input
              autoFocus
              required
              minLength={3}
              maxLength={100}
              placeholder="What needs attention?"
              {...bind("title")}
            />
            {fieldError("title")}
          </label>
          <label>
            Description
            <textarea
              rows="3"
              maxLength={1500}
              placeholder="Add details for the person handling the order"
              {...bind("description")}
            />
            {fieldError("description")}
          </label>
          <div className="form-grid">
            {[
              ["location", "Location", locations],
              ["category", "Category", categories],
              ["priority", "Priority", priorities],
              ["status", "Status", statuses],
              ["owner", "Assigned to", ["", ...team.map((m) => m.name)]],
            ].map(([key, label, values]) => (
              <label key={key}>
                {label}
                <select {...bind(key)}>
                  {values.map((v) => (
                    <option value={v} key={v}>
                      {v || "Unassigned"}
                    </option>
                  ))}
                </select>
                {fieldError(key)}
              </label>
            ))}
          </div>
        </fieldset>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <footer className="dialog-actions">
          <button
            className="outline"
            type="button"
            onClick={close}
            disabled={busy}
          >
            Cancel
          </button>
          <button className="primary" disabled={busy}>
            {busy ? "Saving…" : editing ? "Save changes" : "Create work order"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
