export const F = (key, label, type = "text", options) => ({ key, label, type, options });
const PERSON = [F("id", "ID"), F("name", "Name"), F("gender", "Gender", "select", ["F", "M"]), F("age", "Age", "number"), F("phone", "Phone")];
export const FIELDS = {
  Books: [F("id", "Book ID"), F("title", "Title"), F("author", "Author"), F("total", "Total copies", "number"), F("cover", "Cover image", "file"), F("category", "Category", "select", ["Programming", "Java", "Design", "Other"])],
  Students: [...PERSON, F("course", "Course"), F("year", "Study year", "number")],
  Staff: [...PERSON, F("hired", "Hire date", "date"), F("position", "Position"), F("salary", "Salary", "number")],
};
