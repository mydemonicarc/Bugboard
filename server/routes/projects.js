const router = require("express").Router();
const auth = require("../middleware/auth");
const Project = require("../models/Project");
const User = require("../models/User");

router.use(auth);

router.get("/", async (req, res) => {
  const projects = await Project.find({ members: req.userId }).populate("members", "name email");
  res.json(projects);
});

router.post("/", async (req, res) => {
  const { name } = req.body || {};
  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ message: "Project name is required" });
  }
  const project = await Project.create({ name, owner: req.userId, members: [req.userId] });
  res.status(201).json(project);
});

router.post("/:id/members", async (req, res) => {
  const { email } = req.body || {};
  if (typeof email !== "string") {
    return res.status(400).json({ message: "Email is required" });
  }
  const project = await Project.findOne({ _id: req.params.id, owner: req.userId });
  if (!project) {
    return res.status(404).json({ message: "Project not found, or you're not the owner" });
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user) return res.status(404).json({ message: "No user with that email" });

  project.members.addToSet(user._id);
  await project.save();
  res.json(project);
});

module.exports = router;