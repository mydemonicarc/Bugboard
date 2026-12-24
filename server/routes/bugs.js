const router = require("express").Router({ mergeParams: true });
const auth = require("../middleware/auth");
const Project = require("../models/Project");
const Bug = require("../models/Bug");
const Comment = require("../models/Comment");

const fields = ["title", "description", "priority", "status", "assignee"];
const pick = (source = {}) =>
  Object.fromEntries(fields.filter((f) => source[f] !== undefined).map((f) => [f, source[f]]));

// only project members get past this
router.use(auth, async (req, res, next) => {
  req.project = await Project.findOne({ _id: req.params.projectId, members: req.userId });
  if (!req.project) return res.status(404).json({ message: "Project not found" });
  next();
});

const assigneeOk = (project, id) => !id || project.members.some((m) => m.equals(id));

router.get("/", async (req, res) => {
  const { status, priority, assignee } = pick(req.query);
  const filter = { project: req.project._id };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (assignee) filter.assignee = assignee;
  res.json(await Bug.find(filter).populate("assignee", "name").sort("-createdAt"));
});

router.post("/", async (req, res) => {
  const data = pick(req.body);
  if (!assigneeOk(req.project, data.assignee)) {
    return res.status(400).json({ message: "Assignee must be a project member" });
  }
  const bug = await Bug.create({
    ...data,
    assignee: data.assignee || null,
    project: req.project._id,
    createdBy: req.userId,
  });
  res.status(201).json(bug);
});

const findBug = async (req, res, next) => {
  req.bug = await Bug.findOne({ _id: req.params.bugId, project: req.project._id });
  if (!req.bug) return res.status(404).json({ message: "Bug not found" });
  next();
};

router.patch("/:bugId", findBug, async (req, res) => {
  const data = pick(req.body);
  if (!assigneeOk(req.project, data.assignee)) {
    return res.status(400).json({ message: "Assignee must be a project member" });
  }
  if (data.assignee === "") data.assignee = null;
  req.bug.set(data);
  res.json(await req.bug.save());
});

router.delete("/:bugId", findBug, async (req, res) => {
  await Comment.deleteMany({ bug: req.bug._id });
  await req.bug.deleteOne();
  res.status(204).end();
});

router.get("/:bugId/comments", findBug, async (req, res) => {
  res.json(await Comment.find({ bug: req.bug._id }).populate("author", "name").sort("createdAt"));
});

router.post("/:bugId/comments", findBug, async (req, res) => {
  const { text } = req.body || {};
  if (typeof text !== "string" || !text.trim()) {
    return res.status(400).json({ message: "Comment can't be empty" });
  }
  res.status(201).json(await Comment.create({ bug: req.bug._id, author: req.userId, text }));
});

// only the comment's writer or the project head can delete it
router.delete("/:bugId/comments/:commentId", findBug, async (req, res) => {
  const comment = await Comment.findOne({ _id: req.params.commentId, bug: req.bug._id });
  if (!comment) return res.status(404).json({ message: "Comment not found" });
  if (!comment.author.equals(req.userId) && !req.project.owner.equals(req.userId)) {
    return res.status(403).json({ message: "You can't delete this comment" });
  }
  await comment.deleteOne();
  res.status(204).end();
});

module.exports = router;