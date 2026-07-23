const { generateLatestReview } = require("./services/reviewEngine");
const WorkoutPlan = require("./models/WorkoutPlan");
const UserFitnessProfile = require("./models/UserFitnessProfile");

jest = { clearAllMocks: () => {}, useFakeTimers: () => ({ setSystemTime: () => {} }), useRealTimers: () => {} };
// Mock mongoose models roughly to reproduce the nutrition test locally without jest
