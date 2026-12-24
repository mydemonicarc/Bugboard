const router = require("express").Router();
const auth = require("../middleware/auth");
const Project = require("../models/Project");
const User = require("../models/User");
const Bug = require("../models/Bug");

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
  const { name, email } = req.body || {};
  if (typeof email !== "string" || typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ message: "Name and email are required" });
  }
  const project = await Project.findOne({ _id: req.params.id, owner: req.userId });
  if (!project) {
    return res.status(404).json({ message: "Project not found, or you're not the project head" });
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user) return res.status(404).json({ message: "No user with that email" });
  if (user.name.trim().toLowerCase() !== name.trim().toLowerCase()) {
    return res.status(400).json({ message: "That name doesn't match the account for this email" });
  }

  project.members.addToSet(user._id);
  await project.save();
  res.json(project);
});

router.delete("/:id/members/:userId", async (req, res) => {
  const project = await Project.findOne({ _id: req.params.id, owner: req.userId });
  if (!project) {
    return res.status(404).json({ message: "Project not found, or you're not the project head" });
  }
  if (project.owner.equals(req.params.userId)) {
    return res.status(400).json({ message: "The project head can't be removed" });
  }
  project.members.pull(req.params.userId);
  await project.save();
  await Bug.updateMany({ project: project._id, assignee: req.params.userId }, { assignee: null });
  res.status(204).end();
});

module.exports = router;