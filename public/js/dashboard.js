// public/js/dashboard.js

document.addEventListener('DOMContentLoaded', () => {
    loadCourses();
    loadProjects();
    loadSkills();
    loadLeetcode();
    loadFiles();
    if(typeof loadExperience === 'function') loadExperience();

    // Event Listeners for forms with null checks
    const addListener = (id, handler) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('submit', handler);
    };
    addListener('courseForm', handleAddCourse);
    addListener('projectForm', handleAddProject);
    addListener('skillForm', handleAddSkill);
    addListener('leetcodeForm', handleAddLeetcode);
    addListener('fileForm', handleAddFile);
    addListener('experienceForm', handleAddExperience);
});

// Tab Navigation
window.showSection = function (sectionId, btn) {
    // Hide all sections
    document.querySelectorAll('.data-section').forEach(sec => sec.classList.remove('active'));
    // Remove active class from buttons
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));

    // Show active section and highlight button
    const sec = document.getElementById(sectionId + 'Section');
    if (sec) sec.classList.add('active');
    
    // Safely add class to the clicked button or event target
    if (btn) {
        btn.classList.add('active');
    } else if (typeof event !== 'undefined' && event && event.currentTarget) {
        event.currentTarget.classList.add('active');
    }
};

// --- COURSES ---
async function loadCourses() {
    try {
        const response = await fetch('/api/courses');
        const courses = await response.json();
        const tbody = document.querySelector('#coursesTable tbody');
        tbody.innerHTML = courses.map(c => `
            <tr>
                <td><strong>${c.title}</strong></td>
                <td>${c.platform}</td>
                <td><span class="status-badge status-${c.status.replace(/\s+/g, '')}">${c.status}</span></td>
                <td>
                    <div class="action-btns">
                        <button onclick="deleteResource('courses', '${c.id}', loadCourses)" class="btn-icon delete"><i class="fas fa-trash"></i></button>
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (e) {
        console.error('Error loading courses:', e);
        const tbody = document.querySelector('#coursesTable tbody');
        if (tbody) tbody.innerHTML = '<tr><td colspan="4" style="color: #ef4444; text-align: center;">Failed to connect to Database. Please check your MongoDB IP Whitelist.</td></tr>';
    }
}

async function handleAddCourse(e) {
    e.preventDefault();
    const data = {
        title: document.getElementById('courseTitle').value,
        platform: document.getElementById('coursePlatform').value,
        status: document.getElementById('courseStatus').value
    };
    await postData('/api/courses', data);
    document.getElementById('courseForm').reset();
    loadCourses();
}

// --- PROJECTS ---
async function loadProjects() {
    try {
        const response = await fetch('/api/projects');
        const projects = await response.json();
        const tbody = document.querySelector('#projectsTable tbody');
        tbody.innerHTML = projects.map(p => `
            <tr>
                <td><strong>${p.title}</strong></td>
                <td>${p.tech_stack}</td>
                <td>
                    <div class="action-btns">
                        <button onclick="deleteResource('projects', '${p.id}', loadProjects)" class="btn-icon delete"><i class="fas fa-trash"></i></button>
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (e) {
        console.error('Error loading projects:', e);
        const tbody = document.querySelector('#projectsTable tbody');
        if (tbody) tbody.innerHTML = '<tr><td colspan="3" style="color: #ef4444; text-align: center;">Failed to connect to Database. Please check your MongoDB IP Whitelist.</td></tr>';
    }
}

async function handleAddProject(e) {
    e.preventDefault();
    const data = {
        title: document.getElementById('projectTitle').value,
        description: document.getElementById('projectDesc').value,
        tech_stack: document.getElementById('projectTech').value,
        link: document.getElementById('projectLink').value
    };
    await postData('/api/projects', data);
    document.getElementById('projectForm').reset();
    loadProjects();
}

// --- SKILLS ---
async function loadSkills() {
    try {
        const response = await fetch('/api/skills');
        const skills = await response.json();
        const tbody = document.querySelector('#skillsTable tbody');
        tbody.innerHTML = skills.map(s => `
            <tr>
                <td><strong>${s.name}</strong></td>
                <td>${s.category}</td>
                <td>
                    <div style="background: var(--glass-border); height: 8px; border-radius: 4px; overflow: hidden; width: 100px;">
                        <div style="width: ${s.proficiency}%; height: 100%; background: var(--primary);"></div>
                    </div>
                </td>
                <td>
                    <div class="action-btns">
                        <button onclick="deleteResource('skills', '${s.id}', loadSkills)" class="btn-icon delete"><i class="fas fa-trash"></i></button>
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (e) {
        console.error('Error loading skills:', e);
        const tbody = document.querySelector('#skillsTable tbody');
        if (tbody) tbody.innerHTML = '<tr><td colspan="4" style="color: #ef4444; text-align: center;">Failed to connect to Database. Please check your MongoDB IP Whitelist.</td></tr>';
    }
}

async function handleAddSkill(e) {
    e.preventDefault();
    const data = {
        name: document.getElementById('skillName').value,
        category: document.getElementById('skillCategory').value,
        proficiency: document.getElementById('skillProficiency').value
    };
    await postData('/api/skills', data);
    document.getElementById('skillForm').reset();
    loadSkills();
}

// --- LEETCODE ---
async function loadLeetcode() {
    try {
        const response = await fetch('/api/leetcode');
        const leetcode = await response.json();
        const tbody = document.querySelector('#leetcodeTable tbody');
        tbody.innerHTML = leetcode.map(l => `
            <tr>
                <td><a href="${l.link}" target="_blank" style="color: var(--text-light); text-decoration: none;"><strong>${l.title}</strong> <i class="fas fa-external-link-alt" style="font-size: 0.8em; margin-left: 4px;"></i></a></td>
                <td><span style="color: ${l.difficulty === 'Easy' ? '#4ade80' : l.difficulty === 'Medium' ? '#facc15' : '#ef4444'}; font-weight: 600;">${l.difficulty}</span></td>
                <td><span class="status-badge status-${l.status.replace(/\s+/g, '')}">${l.status}</span></td>
                <td>
                    <div class="action-btns">
                        <button onclick="deleteResource('leetcode', '${l.id}', loadLeetcode)" class="btn-icon delete"><i class="fas fa-trash"></i></button>
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (e) {
        console.error('Error loading leetcode:', e);
        const tbody = document.querySelector('#leetcodeTable tbody');
        if (tbody) tbody.innerHTML = '<tr><td colspan="4" style="color: #ef4444; text-align: center;">Failed to connect to Database. Please check your MongoDB IP Whitelist.</td></tr>';
    }
}

async function handleAddLeetcode(e) {
    e.preventDefault();
    const data = {
        title: document.getElementById('lcTitle').value,
        difficulty: document.getElementById('lcDifficulty').value,
        status: document.getElementById('lcStatus').value,
        link: document.getElementById('lcLink').value
    };
    await postData('/api/leetcode', data);
    document.getElementById('leetcodeForm').reset();
    loadLeetcode();
}

// --- FILES ---
async function loadFiles() {
    try {
        const response = await fetch('/api/files');
        const files = await response.json();
        const tbody = document.querySelector('#filesTable tbody');
        tbody.innerHTML = files.map(f => `
            <tr>
                <td><strong>${f.title}</strong></td>
                <td>${f.description || '-'}</td>
                <td><a href="${f.filepath}" target="_blank" style="color: var(--primary);">View File</a></td>
                <td>
                    <div class="action-btns">
                        <button onclick="deleteResource('files', '${f.id}', loadFiles)" class="btn-icon delete"><i class="fas fa-trash"></i></button>
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (e) {
        console.error('Error loading files:', e);
        const tbody = document.querySelector('#filesTable tbody');
        if (tbody) tbody.innerHTML = '<tr><td colspan="4" style="color: #ef4444; text-align: center;">Failed to connect to Database. Please check your MongoDB IP Whitelist.</td></tr>';
    }
}

async function handleAddFile(e) {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', document.getElementById('fileTitle').value);
    formData.append('description', document.getElementById('fileDesc').value);
    formData.append('file', document.getElementById('fileUpload').files[0]);

    try {
        const response = await fetch('/api/files', {
            method: 'POST',
            body: formData
        });
        if (response.ok) {
            document.getElementById('fileForm').reset();
            loadFiles();
        } else {
            alert('Error uploading file');
        }
    } catch (e) {
        console.error('Error uploading:', e);
    }
}

// --- UTILITIES ---
async function postData(url = '', data = {}) {
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return await response.json();
    } catch (e) {
        console.error('Error posting data:', e);
        alert('Error saving data. Please check the console.');
    }
}

window.deleteResource = async function (resourceType, id, reloadCallback) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
        const response = await fetch(`/api/${resourceType}/${id}`, { method: 'DELETE' });
        if (response.ok) reloadCallback();
        else alert('Failed to delete.');
    } catch (e) {
        console.error('Error deleting:', e);
    }
}

// --- EXPERIENCE ---
async function loadExperience() {
    try {
        const response = await fetch('/api/experience');
        const experiences = await response.json();
        const tbody = document.querySelector('#experienceTable tbody');
        if (tbody) {
            tbody.innerHTML = experiences.map(e => `
                <tr>
                    <td><strong>${e.title}</strong></td>
                    <td>${e.company}</td>
                    <td>${e.duration}</td>
                    <td>
                        <div class="action-btns">
                            <button onclick="deleteResource('experience', '${e._id}', loadExperience)" class="btn-icon delete"><i class="fas fa-trash"></i></button>
                        </div>
                    </td>
                </tr>
            `).join('');
        }
    } catch (e) {
        console.error('Error loading experience:', e);
        const tbody = document.querySelector('#experienceTable tbody');
        if (tbody) tbody.innerHTML = '<tr><td colspan="4" style="color: #ef4444; text-align: center;">Failed to connect to Database. Please check your MongoDB IP Whitelist.</td></tr>';
    }
}

window.handleAddExperience = async function(e) {
    e.preventDefault();
    const data = {
        title: document.getElementById('expTitle').value,
        company: document.getElementById('expCompany').value,
        duration: document.getElementById('expDuration').value,
        description: document.getElementById('expDesc').value
    };
    await postData('/api/experience', data);
    const form = document.getElementById('experienceForm');
    if (form) form.reset();
    loadExperience();
}

// --- MESSAGES (CONTACT) ---
async function loadContact() {
    try {
        const response = await fetch('/api/contact');
        const msgs = await response.json();
        const tbody = document.querySelector('#contactTable tbody');
        if (tbody) {
            tbody.innerHTML = msgs.map(m => `
                <tr>
                    <td>${new Date(m.date).toLocaleDateString()}</td>
                    <td><strong>${m.name}</strong></td>
                    <td><a href="mailto:${m.email}" style="color:var(--text-muted);">${m.email}</a></td>
                    <td>${m.message}</td>
                    <td>
                        <div class="action-btns">
                            <button onclick="deleteResource('contact', '${m._id}', loadContact)" class="btn-icon delete"><i class="fas fa-trash"></i></button>
                        </div>
                    </td>
                </tr>
            `).join('');
        }
    } catch (e) {
        console.error('Error loading messages:', e);
        const tbody = document.querySelector('#contactTable tbody');
        if (tbody) tbody.innerHTML = '<tr><td colspan="5" style="color: #ef4444; text-align: center;">Failed to connect to Database. Please check your MongoDB IP Whitelist.</td></tr>';
    }
}

// Ensure loadExperience and loadContact are run on load
document.addEventListener('DOMContentLoaded', () => {
    loadExperience();
    loadContact();
});
