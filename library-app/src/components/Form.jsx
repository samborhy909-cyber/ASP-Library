import { shrink } from "../utils/files.js";
import { t } from "../utils/i18n.js";
import { useState } from "react";
import { validate } from "../utils/validate.js";

export default function Form({ fields, initial = {}, action, onSubmit, lockId }) {
  const [v, setV] = useState(initial);
  const [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    const values = Object.fromEntries(fields.map((f) => [f.key, String(v[f.key] ?? (f.options ? f.options[0]?.value ?? f.options[0] ?? "" : "")).trim()]));
    const msg = validate(values, fields) || await onSubmit(values);
    setError(msg || "");
    if (!msg) setV({});
  };
  return (
    <form className="card form" onSubmit={submit}>
      {fields.map((f) => (
        <label key={f.key}>{t(f.label)}
          {f.type === "file" ? (
            <input type="file" accept="image/*" onChange={async (e) => {
              const file = e.target.files[0];
              if (!file) return;
              try { const cover = await shrink(file); setV((old) => ({ ...old, [f.key]: cover })); }
              catch { setError("That file isn’t a readable image."); }
            }} />
          ) : f.options ? (
            <select value={v[f.key] ?? ""} onChange={(e) => setV({ ...v, [f.key]: e.target.value })}>
              {f.options.map((o) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
            </select>
          ) : (
            <input type={f.type} step="any" disabled={lockId && f.key === "id"} value={v[f.key] ?? ""} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} />
          )}
        </label>
      ))}
      <button className="btn">{t(action)}</button>
      {error && <p role="alert" className="error">{error}</p>}
    </form>
  );
}
