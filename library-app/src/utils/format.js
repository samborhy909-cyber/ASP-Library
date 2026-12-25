export const initials = (n = "") => n.split(" ").map((w) => w[0]).join("").slice(0, 2);
export const opt = (list, text) => list.map((x) => ({ value: x.id, label: text(x) }));
