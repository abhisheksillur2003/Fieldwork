const samples = [
  [
    "Replace workshop stool",
    "Workshop",
    "Furniture",
    "Low",
    "Resolved",
    "Sam Rivera",
    "The adjustable stool at the assembly bench has a broken footrest.",
  ],
  [
    "Repair kitchen sink leak",
    "Common areas",
    "Plumbing",
    "High",
    "Resolved",
    "Jamie Chen",
    "Water collects under the kitchen sink after use. Check the drain seal.",
  ],
  [
    "Reset conference room display",
    "Meeting rooms",
    "Technology",
    "Low",
    "In progress",
    "Sam Rivera",
    "The display loses its input when waking from standby.",
  ],
  [
    "Service the air conditioning",
    "Main studio",
    "HVAC",
    "High",
    "In progress",
    "Alex Morgan",
    "The unit above the east windows blows warm air.",
  ],
  [
    "Fix sticking entry door",
    "Workshop",
    "General",
    "Medium",
    "In progress",
    "Taylor Brooks",
    "The workshop entry door catches on the frame.",
  ],
  [
    "Adjust meeting table height",
    "Meeting rooms",
    "Furniture",
    "Low",
    "Open",
    "Taylor Brooks",
    "Level the large meeting table and check each adjustable foot.",
  ],
  [
    "Unblock kitchenette drain",
    "Common areas",
    "Plumbing",
    "Medium",
    "Open",
    "Jamie Chen",
    "The kitchenette basin drains slowly after the morning rush.",
  ],
  [
    "Replace flickering track lights",
    "Main studio",
    "Electrical",
    "High",
    "Open",
    "Alex Morgan",
    "Two track lights above the print station flicker throughout the day.",
  ],
];

// Stable sample keys make a retried or concurrent seed safe.
export async function seedSamples(db) {
  for (const [index, row] of samples.entries()) {
    const [title, location, category, priority, status, owner, description] =
      row;
    const number = index + 1;
    const now = new Date();
    await db.collection("orders").updateOne(
      { number },
      {
        $setOnInsert: {
          number,
          title,
          location,
          category,
          priority,
          status,
          owner,
          description,
          createdAt: now,
          updatedAt: now,
          version: 1,
        },
      },
      { upsert: true },
    );
  }
  await db
    .collection("counters")
    .updateOne(
      { _id: "orders" },
      { $max: { value: samples.length } },
      { upsert: true },
    );
}
