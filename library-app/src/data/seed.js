import { shift, addDays } from "../utils/date.js";

export const RULES = { Student: { days: 7, max: 3 }, Staff: { days: 14, max: 5 } };

const loan = (id, bookId, userId, ago) => {
  const out = shift(-ago);
  return { id, bookId, userId, staffId: "T01", out, due: addDays(out, userId[0] === "T" ? 14 : 7), returned: "", rate: 0.5 };
};

export const SEED = {
  books: [
    { id: "B01", title: "Clean Code", total: "5", category: "Programming", author: "Robert C. Martin" },
    { id: "B02", title: "Effective Java", total: "3", category: "Java", author: "Joshua Bloch" },
    { id: "B03", title: "Head First Java", total: "4", category: "Java", author: "Kathy Sierra" },
    { id: "B04", title: "Design Patterns", total: "2", category: "Design", author: "Erich Gamma" },
  ],
  users: [
    { id: "S01", role: "Student", name: "Dara Sok", gender: "F", age: "21", phone: "012345678", course: "IT", year: "3" },
    { id: "S02", role: "Student", name: "Vichea Lim", gender: "M", age: "20", phone: "098765432", course: "Business", year: "2" },
    { id: "T01", role: "Staff", name: "Sophea Chan", gender: "F", age: "30", phone: "011222333", hired: "2024-01-15", position: "Librarian", salary: "500" },
  ],
  loans: [loan("L01", "B01", "S01", 12), loan("L02", "B02", "S02", 3),
    ...[["L03", "B03", "S01", 40, 30], ["L04", "B04", "T01", 75, 65], ["L05", "B01", "S02", 80, 74], ["L06", "B02", "S01", 110, 104], ["L07", "B01", "T01", 140, 128]]
      .map(([id, b, u, ago, back]) => ({ ...loan(id, b, u, ago), returned: shift(-back) }))],
};
