export const statuses = ["Open", "In progress", "Resolved"];
export const priorities = ["Low", "Medium", "High"];
export const categories = [
  "Electrical",
  "Plumbing",
  "HVAC",
  "Furniture",
  "Technology",
  "General",
];
export const locations = [
  "Main studio",
  "Meeting rooms",
  "Common areas",
  "Workshop",
];
export const team = [
  { name: "Alex Morgan", role: "Facilities lead", color: "mint" },
  { name: "Jamie Chen", role: "Maintenance technician", color: "peach" },
  { name: "Sam Rivera", role: "Studio technician", color: "lavender" },
  { name: "Taylor Brooks", role: "Operations coordinator", color: "blue" },
];
export const code = (number) => "WO-" + String(number).padStart(4, "0");
