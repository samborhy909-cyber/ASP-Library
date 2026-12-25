export const day = 86400000;
export const iso = (d = new Date()) => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
export const shift = (n) => iso(new Date(Date.now() + n * day));
export const addDays = (s, n) => new Date(Date.parse(s) + n * day).toISOString().slice(0, 10);
export const late = (l) => Math.max(0, Math.round((Date.parse(l.returned || iso()) - Date.parse(l.due)) / day));
export const status = (l) => (l.returned ? "Returned" : late(l) ? "Overdue" : "Borrowed");
export const gap = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / day);
