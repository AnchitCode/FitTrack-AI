const path = require("path");
const fs = require("fs");
const dotenv = require("dotenv");

const connectDB = require("../config/db");
const Food = require("../models/Food");
const Exercise = require("../models/Exercise");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

function readJson(rel) {
  const p = path.join(__dirname, "..", rel);
  return JSON.parse(fs.readFileSync(p, "utf-8"));
}

async function seed() {
  await connectDB();

  const foods = readJson("data/foods.json");
  const exercises = readJson("data/exercises.json");

  await Food.deleteMany({});
  await Exercise.deleteMany({});

  await Food.insertMany(foods);
  await Exercise.insertMany(exercises);

  // eslint-disable-next-line no-console
  console.log(`Seeded foods: ${foods.length}, exercises: ${exercises.length}`);
  process.exit(0);
}

seed().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
