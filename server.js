const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Setup Multer for File Uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, 'public', 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage: storage });

// MongoDB Connection
let useMongoDB = false;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://sarthakneema2606_db_user:Sarthak%40123495@sarthak.uyfd4vf.mongodb.net/?retryWrites=true&w=majority&appName=Sarthak';

mongoose.connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 3000
})
    .then(() => {
        useMongoDB = true;
        console.log('Connected to MongoDB Atlas successfully.');
    })
    .catch((err) => {
        useMongoDB = false;
        console.log('MongoDB connection failed. Falling back to local SQLite database.');
        console.log('MongoDB error details:', err.message);
    });

// SQLite setup
const sqlite3 = require('sqlite3').verbose();
const sqliteDb = new sqlite3.Database(path.join(__dirname, 'database.sqlite'));

sqliteDb.serialize(() => {
    sqliteDb.run("CREATE TABLE IF NOT EXISTS courses (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, platform TEXT, status TEXT)");
    sqliteDb.run("CREATE TABLE IF NOT EXISTS projects (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, description TEXT, tech_stack TEXT, link TEXT)");
    sqliteDb.run("CREATE TABLE IF NOT EXISTS skills (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, category TEXT, proficiency INTEGER)");
    sqliteDb.run("CREATE TABLE IF NOT EXISTS leetcode (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, difficulty TEXT, status TEXT, link TEXT)");
    sqliteDb.run("CREATE TABLE IF NOT EXISTS files (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, filepath TEXT, description TEXT)");
    sqliteDb.run("CREATE TABLE IF NOT EXISTS experience (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, company TEXT, duration TEXT, description TEXT)");
    sqliteDb.run("CREATE TABLE IF NOT EXISTS contacts (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, email TEXT, message TEXT, date DATETIME DEFAULT CURRENT_TIMESTAMP)");
});

// Helper to run sqlite query as promise
const sqliteAll = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        sqliteDb.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
};

const sqliteRun = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        sqliteDb.run(sql, params, function(err) {
            if (err) reject(err);
            else resolve({ id: this.lastID, changes: this.changes });
        });
    });
};

const sqliteGet = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        sqliteDb.get(sql, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
};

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


// API Routes

// --- Courses ---
app.get('/api/courses', async (req, res) => {
    try {
        let docs;
        if (useMongoDB) {
            docs = await Course.find();
        } else {
            docs = await sqliteAll("SELECT * FROM courses");
        }
        res.json(normalizeDocs(docs));
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});
app.post('/api/courses', async (req, res) => {
    try {
        let doc;
        if (useMongoDB) {
            doc = await Course.create(req.body);
        } else {
            const { title, platform, status } = req.body;
            const result = await sqliteRun("INSERT INTO courses (title, platform, status) VALUES (?, ?, ?)", [title, platform, status]);
            doc = { id: result.id, title, platform, status };
        }
        res.status(201).json(normalizeDoc(doc));
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});
app.delete('/api/courses/:id', async (req, res) => {
    try {
        const id = req.params.id;
        if (useMongoDB) {
            await Course.findByIdAndDelete(id);
        } else {
            await sqliteRun("DELETE FROM courses WHERE id = ?", [id]);
        }
        res.json({ message: 'Deleted' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// --- Projects ---
app.get('/api/projects', async (req, res) => {
    try {
        let docs;
        if (useMongoDB) {
            docs = await Project.find();
        } else {
            docs = await sqliteAll("SELECT * FROM projects");
        }
        res.json(normalizeDocs(docs));
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});
app.post('/api/projects', async (req, res) => {
    try {
        let doc;
        if (useMongoDB) {
            doc = await Project.create(req.body);
        } else {
            const { title, description, tech_stack, link } = req.body;
            const result = await sqliteRun("INSERT INTO projects (title, description, tech_stack, link) VALUES (?, ?, ?, ?)", [title, description, tech_stack, link]);
            doc = { id: result.id, title, description, tech_stack, link };
        }
        res.status(201).json(normalizeDoc(doc));
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});
app.delete('/api/projects/:id', async (req, res) => {
    try {
        const id = req.params.id;
        if (useMongoDB) {
            await Project.findByIdAndDelete(id);
        } else {
            await sqliteRun("DELETE FROM projects WHERE id = ?", [id]);
        }
        res.json({ message: 'Deleted' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// --- Skills ---
app.get('/api/skills', async (req, res) => {
    try {
        let docs;
        if (useMongoDB) {
            docs = await Skill.find();
        } else {
            docs = await sqliteAll("SELECT * FROM skills");
        }
        res.json(normalizeDocs(docs));
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});
app.post('/api/skills', async (req, res) => {
    try {
        let doc;
        if (useMongoDB) {
            doc = await Skill.create(req.body);
        } else {
            const { name, category, proficiency } = req.body;
            const result = await sqliteRun("INSERT INTO skills (name, category, proficiency) VALUES (?, ?, ?)", [name, category, parseInt(proficiency) || 0]);
            doc = { id: result.id, name, category, proficiency };
        }
        res.status(201).json(normalizeDoc(doc));
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});
app.delete('/api/skills/:id', async (req, res) => {
    try {
        const id = req.params.id;
        if (useMongoDB) {
            await Skill.findByIdAndDelete(id);
        } else {
            await sqliteRun("DELETE FROM skills WHERE id = ?", [id]);
        }
        res.json({ message: 'Deleted' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// --- LeetCode ---
app.get('/api/leetcode', async (req, res) => {
    try {
        let docs;
        if (useMongoDB) {
            docs = await Leetcode.find();
        } else {
            docs = await sqliteAll("SELECT * FROM leetcode");
        }
        res.json(normalizeDocs(docs));
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});
app.post('/api/leetcode', async (req, res) => {
    try {
        let doc;
        if (useMongoDB) {
            doc = await Leetcode.create(req.body);
        } else {
            const { title, difficulty, status, link } = req.body;
            const result = await sqliteRun("INSERT INTO leetcode (title, difficulty, status, link) VALUES (?, ?, ?, ?)", [title, difficulty, status, link]);
            doc = { id: result.id, title, difficulty, status, link };
        }
        res.status(201).json(normalizeDoc(doc));
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});
app.delete('/api/leetcode/:id', async (req, res) => {
    try {
        const id = req.params.id;
        if (useMongoDB) {
            await Leetcode.findByIdAndDelete(id);
        } else {
            await sqliteRun("DELETE FROM leetcode WHERE id = ?", [id]);
        }
        res.json({ message: 'Deleted' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// --- Files ---
app.get('/api/files', async (req, res) => {
    try {
        let docs;
        if (useMongoDB) {
            docs = await FileModel.find();
        } else {
            docs = await sqliteAll("SELECT * FROM files");
        }
        res.json(normalizeDocs(docs));
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});
app.post('/api/files', upload.single('file'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    try {
        const filepath = '/uploads/' + req.file.filename;
        let doc;
        if (useMongoDB) {
            doc = await FileModel.create({ title: req.body.title, description: req.body.description, filepath });
        } else {
            const { title, description } = req.body;
            const result = await sqliteRun("INSERT INTO files (title, filepath, description) VALUES (?, ?, ?)", [title, filepath, description]);
            doc = { id: result.id, title, filepath, description };
        }
        res.status(201).json(normalizeDoc(doc));
    } catch (e) { res.status(500).json({ error: e.message }); }
});
app.delete('/api/files/:id', async (req, res) => {
    try {
        const id = req.params.id;
        let filepath = '';
        if (useMongoDB) {
            const fileDoc = await FileModel.findById(id);
            if (fileDoc) filepath = fileDoc.filepath;
            await FileModel.findByIdAndDelete(id);
        } else {
            const fileRow = await sqliteGet("SELECT filepath FROM files WHERE id = ?", [id]);
            if (fileRow) filepath = fileRow.filepath;
            await sqliteRun("DELETE FROM files WHERE id = ?", [id]);
        }
        if (filepath) {
            const fullPath = path.join(__dirname, 'public', filepath);
            if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
        }
        res.json({ message: 'Deleted' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- Experience ---
app.get('/api/experience', async (req, res) => {
    try {
        let docs;
        if (useMongoDB) {
            docs = await Experience.find();
        } else {
            docs = await sqliteAll("SELECT * FROM experience");
        }
        res.json(normalizeDocs(docs));
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});
app.post('/api/experience', async (req, res) => {
    try {
        let doc;
        if (useMongoDB) {
            doc = await Experience.create(req.body);
        } else {
            const { title, company, duration, description } = req.body;
            const result = await sqliteRun("INSERT INTO experience (title, company, duration, description) VALUES (?, ?, ?, ?)", [title, company, duration, description]);
            doc = { id: result.id, title, company, duration, description };
        }
        res.status(201).json(normalizeDoc(doc));
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});
app.delete('/api/experience/:id', async (req, res) => {
    try {
        const id = req.params.id;
        if (useMongoDB) {
            await Experience.findByIdAndDelete(id);
        } else {
            await sqliteRun("DELETE FROM experience WHERE id = ?", [id]);
        }
        res.json({ message: 'Deleted' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// --- Contacts (Messages) ---
app.get('/api/contact', async (req, res) => {
    try {
        let docs;
        if (useMongoDB) {
            docs = await Contact.find().sort({ date: -1 });
        } else {
            docs = await sqliteAll("SELECT * FROM contacts ORDER BY date DESC");
        }
        res.json(normalizeDocs(docs));
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});
app.post('/api/contact', async (req, res) => {
    try {
        let doc;
        if (useMongoDB) {
            doc = await Contact.create(req.body);
        } else {
            const { name, email, message } = req.body;
            const date = new Date().toISOString();
            const result = await sqliteRun("INSERT INTO contacts (name, email, message, date) VALUES (?, ?, ?, ?)", [name, email, message, date]);
            doc = { id: result.id, name, email, message, date };
        }
        res.status(201).json(normalizeDoc(doc));
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});
app.delete('/api/contact/:id', async (req, res) => {
    try {
        const id = req.params.id;
        if (useMongoDB) {
            await Contact.findByIdAndDelete(id);
        } else {
            await sqliteRun("DELETE FROM contacts WHERE id = ?", [id]);
        }
        res.json({ message: 'Deleted' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});


// Catch-all to serve index.html for unknown routes (SPA-like)
app.get(/(.*)/, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
