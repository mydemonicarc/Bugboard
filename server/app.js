const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/projects", require("./routes/projects"));
app.use("/api/projects/:projectId/bugs", require("./routes/bugs"));

app.use((err, req, res, next) => {
  console.error(err);
  if (["ValidationError", "CastError"].includes(err.name)) err.status = 400;
const status = err.status || 500;
  res.status(status).json({ message: status === 500 ? "Something went wrong" : err.message });
});

module.exports = app;