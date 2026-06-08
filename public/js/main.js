// public/js/main.js

document.addEventListener('DOMContentLoaded', () => {
    // Theme Toggle Logic
    const themeToggle = document.getElementById('themeToggle');
    const currentTheme = localStorage.getItem('theme');
    
    if (currentTheme === 'light') {
        document.body.classList.add('light-mode');
        if (themeToggle) themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('light-mode');
            let theme = 'dark';
            if (document.body.classList.contains('light-mode')) {
                theme = 'light';
                themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
            } else {
                themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
            }
            localStorage.setItem('theme', theme);
        });
    }

    fetchSkills();
    fetchProjects();
    fetchCourses();
    fetchLeetcode();
    fetchFiles();
    fetchExperience();

    // Contact Form Handler
    document.getElementById('portfolioContactForm')?.addEventListener('submit', handleContactSubmit);
});

// Utility to get random icon for skills
const getSkillIcon = (category) => {
    const icons = {
        'Frontend': 'fa-code',
        'Backend': 'fa-server',
        'Database': 'fa-database',
        'Tools': 'fa-wrench',
        'default': 'fa-laptop-code'
    };
    return icons[category] || icons['default'];
};

async function fetchSkills() {
    const container = document.getElementById('skillsContainer');
    try {
        const response = await fetch('/api/skills');
        const skills = await response.json();

        if (skills.length === 0) {
            container.innerHTML = '<div class="empty-state">Assembling tech arsenal...</div>';
            return;
        }

        // We duplicate the list to create a seamless infinite marquee
        const skillItems = [...skills, ...skills, ...skills]; // Triple for safety

        container.innerHTML = skillItems.map(skill => `
            <div class="skill-pill">
                <i class="fas ${getSkillIcon(skill.category)}"></i>
                ${skill.name}
            </div>
        `).join('');

    } catch (error) {
        console.error('Error fetching skills:', error);
        container.innerHTML = '<div class="empty-state">Failed to load skills.</div>';
    }
}

async function fetchProjects() {
    const container = document.getElementById('projectsContainer');
    try {
        const response = await fetch('/api/projects');
        const projects = await response.json();

        if (projects.length === 0) {
            container.innerHTML = '<div class="empty-state">No projects added yet. Go to the dashboard to showcase your work!</div>';
            return;
        }

        container.innerHTML = projects.map(proj => `
            <div class="glass-card project-card">
                <h3>${proj.title}</h3>
                <p>${proj.description}</p>
                <div class="tech-stack">
                    ${proj.tech_stack ? proj.tech_stack.split(',').map(tech => `<span class="tech-badge">${tech.trim()}</span>`).join('') : ''}
                </div>
                ${proj.link ? `<a href="${proj.link}" target="_blank" class="project-link">View Project <i class="fas fa-arrow-right"></i></a>` : ''}
            </div>
        `).join('');

    } catch (error) {
        console.error('Error fetching projects:', error);
        container.innerHTML = '<div class="empty-state">Failed to load projects.</div>';
    }
}

async function fetchCourses() {
    const container = document.getElementById('coursesContainer');
    try {
        const response = await fetch('/api/courses');
        const courses = await response.json();

        if (courses.length === 0) {
            container.innerHTML = '<div class="empty-state">No courses tracked yet. Start tracking your placement prep in the dashboard!</div>';
            return;
        }

        container.innerHTML = courses.map(course => {
            // Remove spaces for class mapping safely
            const statusClass = `status-${course.status.replace(/\s+/g, '')}`;

            return `
            <div class="glass-card course-item">
                <div class="course-info">
                    <h3>${course.title}</h3>
                    <p><i class="fas fa-building" style="margin-right: 5px; color: var(--primary);"></i> Platform: ${course.platform}</p>
                </div>
                <div class="status-badge ${statusClass}">
                    ${course.status}
                </div>
            </div>
        `}).join('');

    } catch (error) {
        console.error('Error fetching courses:', error);
        container.innerHTML = '<div class="empty-state">Failed to load courses.</div>';
    }
}

async function fetchLeetcode() {
    const container = document.getElementById('leetcodeContainer');
    try {
        const response = await fetch('/api/leetcode');
        const leetcode = await response.json();

        if (leetcode.length === 0) {
            container.innerHTML = '<tr><td colspan="4" class="empty-state">No LeetCode problems tracked yet. Head to the dashboard!</td></tr>';
            return;
        }

        container.innerHTML = leetcode.map(l => `
            <tr>
                <td><strong>${l.title}</strong></td>
                <td><span style="color: ${l.difficulty === 'Easy' ? '#4ade80' : l.difficulty === 'Medium' ? '#facc15' : '#ef4444'}; font-weight: 600;">${l.difficulty}</span></td>
                <td><span class="status-badge status-${l.status.replace(/\s+/g, '')}">${l.status}</span></td>
                <td><a href="${l.link}" target="_blank" class="project-link" style="margin-top: 0;">Solve <i class="fas fa-external-link-alt"></i></a></td>
            </tr>
        `).join('');

    } catch (error) {
        console.error('Error fetching leetcode:', error);
        container.innerHTML = '<tr><td colspan="4" class="empty-state">Failed to load LeetCode stats.</td></tr>';
    }
}

async function fetchFiles() {
    const container = document.getElementById('filesContainer');
    try {
        const response = await fetch('/api/files');
        const files = await response.json();

        if (files.length === 0) {
            container.innerHTML = '<div class="empty-state">No files uploaded yet. Add your resume from the dashboard!</div>';
            return;
        }

        container.innerHTML = files.map(f => `
            <div class="glass-card project-card" style="text-align: center; justify-content: center; align-items: center; padding: 3rem;">
                <i class="fas fa-file-pdf" style="font-size: 4rem; color: var(--primary); margin-bottom: 1rem;"></i>
                <h3 style="margin-bottom: 0.5rem;">${f.title}</h3>
                <p style="margin-bottom: 1.5rem;">${f.description || 'Document'}</p>
                <a href="${f.filepath}" target="_blank" class="btn-primary">View File</a>
            </div>
        `).join('');

    } catch (error) {
        console.error('Error fetching files:', error);
        container.innerHTML = '<div class="empty-state">Failed to load files.</div>';
    }
}

async function fetchExperience() {
    const container = document.getElementById('experienceContainer');
    try {
        const response = await fetch('/api/experience');
        const experience = await response.json();

        if (experience.length === 0) {
            container.innerHTML = '<div class="empty-state">No experience logs added yet. Update from the dashboard!</div>';
            return;
        }

        container.innerHTML = experience.map(exp => `
            <div class="glass-card course-item">
                <div class="course-info">
                    <h3>${exp.title}</h3>
                    <p><i class="fas fa-briefcase" style="margin-right: 5px; color: var(--primary);"></i> ${exp.company}</p>
                    <p style="margin-top: 5px; font-size: 0.9rem; color: var(--text-muted);">${exp.description || ''}</p>
                </div>
                <div class="status-badge status-Completed" style="white-space: nowrap;">
                    ${exp.duration}
                </div>
            </div>
        `).join('');

    } catch (error) {
        console.error('Error fetching experience:', error);
        container.innerHTML = '<div class="empty-state">Failed to load experience logs.</div>';
    }
}

async function handleContactSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('contactName').value;
    const email = document.getElementById('contactEmail').value;
    const message = document.getElementById('contactMessage').value;
    const feedback = document.getElementById('contactFeedback');

    try {
        const response = await fetch('/api/contact', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, message })
        });

        if (response.ok) {
            document.getElementById('portfolioContactForm').reset();
            if (feedback) {
                feedback.style.display = 'block';
                setTimeout(() => {
                    feedback.style.display = 'none';
                }, 5000);
            }
        } else {
            alert('Failed to send message.');
        }
    } catch (error) {
        console.error('Error sending message:', error);
        alert('Error sending message.');
    }
}

// ==========================================
// NEW FEATURES & ANIMATIONS
// ==========================================

document.addEventListener('DOMContentLoaded', () => {

    // 2. Scroll-to-Top Button
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    if (scrollTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                scrollTopBtn.classList.add('visible');
            } else {
                scrollTopBtn.classList.remove('visible');
            }
        });
        
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // 3. Live System Widget (Clock)
    const sysTime = document.getElementById('sysTime');
    if (sysTime) {
        setInterval(() => {
            const now = new Date();
            sysTime.innerText = now.toLocaleTimeString('en-US', { hour12: false });
        }, 1000);
    }

    // 4. Auto-Typing Hero Subtitle
    const typingText = document.querySelector('.typing-text');
    if (typingText) {
        const words = ['Full-Stack Developer', 'IT Engineer', 'Problem Solver', 'Tech Enthusiast'];
        let wordIndex = 0;
        let charIndex = 0;
        let isDeleting = false;

        function typeEffect() {
            const currentWord = words[wordIndex];
            
            if (isDeleting) {
                typingText.textContent = currentWord.substring(0, charIndex - 1);
                charIndex--;
            } else {
                typingText.textContent = currentWord.substring(0, charIndex + 1);
                charIndex++;
            }

            let typeSpeed = isDeleting ? 50 : 100;

            if (!isDeleting && charIndex === currentWord.length) {
                typeSpeed = 2000; // Pause at end of word
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                wordIndex = (wordIndex + 1) % words.length;
                typeSpeed = 500; // Pause before typing next word
            }

            setTimeout(typeEffect, typeSpeed);
        }

        // Start effect
        setTimeout(typeEffect, 1000);
    }

    // 5. Advanced 3D Tilt & Spotlight for Cards
    document.addEventListener('mousemove', (e) => {
        const cards = document.querySelectorAll('.glass-card');
        cards.forEach(card => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Spotlight positioning
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);

            // 3D Tilt physics
            // Calculate distance from center to normalize rotation
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const percentX = (x - centerX) / centerX;
            const percentY = (y - centerY) / centerY;
            
            // Limit tile to +/- 10 degrees
            const rotateX = percentY * -10;
            const rotateY = percentX * 10;
            
            // Only apply if mouse is inside or near the card (optional refinement)
            if (x > -50 && x < rect.width + 50 && y > -50 && y < rect.height + 50) {
                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
            }
        });
    });

    // Reset tilt on leave
    document.addEventListener('mouseout', (e) => {
        if (e.target.closest('.glass-card')) {
            const card = e.target.closest('.glass-card');
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)`;
        }
    });

    // 6. Magnetic Buttons (High-level Physics Interaction)
    const magneticElements = document.querySelectorAll('.btn-primary, .nav-links a');
    magneticElements.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            // Calculate center of button
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            // Mouse distance from center
            const x = e.clientX - centerX;
            const y = e.clientY - centerY;
            
            // Adjust pull strength (0.3 is optimal)
            el.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
            el.style.transition = "none";
        });
        
        el.addEventListener('mouseleave', () => {
            el.style.transform = "translate(0, 0)";
            el.style.transition = "transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
        });
    });
});
