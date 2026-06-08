const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://sarthakneema2606_db_user:Sarthak%40123495@sarthak.uyfd4vf.mongodb.net/?retryWrites=true&w=majority&appName=Sarthak';

mongoose.connect(MONGODB_URI)
    .then(() => console.log('Connected to MongoDB Atlas successfully.'))
    .catch((err) => console.error('MongoDB connection error:', err));

// Mongoose Schemas & Models
const CourseSchema = new mongoose.Schema({ title: String, platform: String, status: String });
const Course = mongoose.model('Course', CourseSchema);

const ProjectSchema = new mongoose.Schema({ title: String, description: String, tech_stack: String, link: String });
const Project = mongoose.model('Project', ProjectSchema);

const SkillSchema = new mongoose.Schema({ name: String, category: String, proficiency: Number });
const Skill = mongoose.model('Skill', SkillSchema);

const LeetcodeSchema = new mongoose.Schema({ title: String, difficulty: String, status: String, link: String });
const Leetcode = mongoose.model('Leetcode', LeetcodeSchema);

const FileSchema = new mongoose.Schema({ title: String, filepath: String, description: String });
const FileModel = mongoose.model('File', FileSchema);

const ContactSchema = new mongoose.Schema({ name: String, email: String, message: String, date: { type: Date, default: Date.now } });
const Contact = mongoose.model('Contact', ContactSchema);

const ExperienceSchema = new mongoose.Schema({ title: String, company: String, duration: String, description: String });
const Experience = mongoose.model('Experience', ExperienceSchema);
// Normalize data helper (ensures both id and _id exist)
const normalizeDoc = (doc) => {
    if (!doc) return null;
    const item = doc.toObject ? doc.toObject() : { ...doc };
    if (item._id && !item.id) item.id = item._id.toString();
    if (item.id && !item._id) item._id = item.id.toString();
    return item;
};

const normalizeDocs = (docs) => {
    return docs.map(normalizeDoc);
};

// API Routes
app.get('/api/courses', async (req, res) => {
    try { const docs = await Course.find(); res.json(normalizeDocs(docs)); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/courses', async (req, res) => {
    try { const doc = await Course.create(req.body); res.status(201).json(normalizeDoc(doc)); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.delete('/api/courses/:id', async (req, res) => {
    try { await Course.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' }); } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/projects', async (req, res) => {
    try { const docs = await Project.find(); res.json(normalizeDocs(docs)); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/projects', async (req, res) => {
    try { const doc = await Project.create(req.body); res.status(201).json(normalizeDoc(doc)); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.delete('/api/projects/:id', async (req, res) => {
    try { await Project.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' }); } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/skills', async (req, res) => {
    try { const docs = await Skill.find(); res.json(normalizeDocs(docs)); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/skills', async (req, res) => {
    try { const doc = await Skill.create(req.body); res.status(201).json(normalizeDoc(doc)); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.delete('/api/skills/:id', async (req, res) => {
    try { await Skill.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' }); } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/leetcode', async (req, res) => {
    try { const docs = await Leetcode.find(); res.json(normalizeDocs(docs)); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/leetcode', async (req, res) => {
    try { const doc = await Leetcode.create(req.body); res.status(201).json(normalizeDoc(doc)); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.delete('/api/leetcode/:id', async (req, res) => {
    try { await Leetcode.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' }); } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/files', async (req, res) => {
    try { const docs = await FileModel.find(); res.json(normalizeDocs(docs)); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.delete('/api/files/:id', async (req, res) => {
    try { await FileModel.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' }); } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/experience', async (req, res) => {
    try { const docs = await Experience.find(); res.json(normalizeDocs(docs)); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/experience', async (req, res) => {
    try { const doc = await Experience.create(req.body); res.status(201).json(normalizeDoc(doc)); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.delete('/api/experience/:id', async (req, res) => {
    try { await Experience.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' }); } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/contact', async (req, res) => {
    try { const docs = await Contact.find().sort({ date: -1 }); res.json(normalizeDocs(docs)); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/contact', async (req, res) => {
    try { const doc = await Contact.create(req.body); res.status(201).json(normalizeDoc(doc)); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.delete('/api/contact/:id', async (req, res) => {
    try { await Contact.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' }); } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = app;
