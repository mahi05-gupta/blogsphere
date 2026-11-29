// Kept as a plain array (not stored per-post as free text) so filtering
// stays consistent everywhere it's used: category dropdown, Post schema
// enum, and the /api/posts?category= filter.
const CATEGORIES = [
  "Technology",
  "Food",
  "Travel",
  "Sports",
  "Lifestyle",
  "Education",
  "Entertainment",
  "Health & Fitness",
  "Business",
  "Other",
];

module.exports = CATEGORIES;