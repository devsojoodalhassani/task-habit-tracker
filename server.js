const express = require("express");
const path = require("path");
require("dotenv").config();

const tasksRoutes = require("./routes/tasks.routes");
const habitsRoutes = require("./routes/habits.routes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use("/api/tasks", tasksRoutes);
app.use("/api/habits", habitsRoutes);

app.listen(PORT, () => {
  console.log("Server is running on http://localhost:" + PORT);
});
