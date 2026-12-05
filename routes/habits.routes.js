const express = require("express");
const router = express.Router();
const habitsController = require("../controllers/habits.controller");

router.get("/", habitsController.getAllHabits);
router.post("/", habitsController.createHabit);
router.patch("/:id/complete", habitsController.completeHabitToday);
router.delete("/:id", habitsController.deleteHabit);

module.exports = router;