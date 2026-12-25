export function validate(values, fields) {
  for (const f of fields) {
    if (f.type === "file") continue;
    const v = String(values[f.key] ?? "").trim();
    if (!v) return `Enter ${f.label.toLowerCase()}.`;
    if (/[|\r\n]/.test(v)) return `${f.label} cannot contain "|".`;
    if (f.key === "name" && !/^[\p{L}\p{M} .'-]+$/u.test(v)) return "Name can use letters, spaces, dots, hyphens and apostrophes.";
    if (f.key === "phone" && !/^\+?\d{8,15}$/.test(v.replace(/[ -]/g, ""))) return "Phone needs 8 to 15 digits.";
    if (f.type === "number" && Number(v) <= 0) return `${f.label} must be above 0.`;
  }
}
