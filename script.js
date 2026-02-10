// Dashboard Script - Handles data fetching and interactivity

// Configuration
const CONFIG = {
    // Quick links - can be edited via modal
    links: [
        { name: 'Gumroad', url: 'https://gumroad.com/dashboard', icon: 'fa-shopping-cart' },
        { name: 'GitHub', url: 'https://github.com', icon: 'fa-github' },
        { name: 'Calendar', url: 'https://calendar.google.com', icon: 'fa-calendar' },
        { name: 'Email', url: 'https://mail.google.com', icon: 'fa-envelope' },
        { name: 'Polymarket', url: 'https://polymarket.com', icon: 'fa-chart-line' }
    ],
    
    // Income streams - can be edited via modal
    incomeStreams: [
        { name: 'Gumroad Sales', value: 0, change: 0 },
        { name: 'Investments', value: 0, change: 0 },
        { name: 'Other', value: 0, change: 0 }
    ],
    
    // Active projects - can be edited via modal
    projects: [
        { name: 'Upload Estate Docs to Gumroad', status: 'pending', description: '10 .docx files ready' },
        { name: 'Morning Reports', status: 'active', description: '9am daily via Telegram' },
        { name: 'Income Stream Planning', status: 'pending', description: 'Develop revenue strategy' }
    ],
    
    // Focus area for today
    focusArea: 'Review estate planning documents',
    
    // Data storage file
    dataFile: 'dashboard-data.json'
};

// State
let state = {
    calendarEvents: [],
    tasks: [],
    gumroadStats: {
        todaySales: 0,
        weekSales: 0,
        monthSales: 0,
        totalProducts: 0
    }
};

// Initialize dashboard
document.addEventListener('DOMContentLoaded', () => {
    loadSavedData();
    setGreeting();
    updateDate();
    fetchCalendarEvents();
    fetchTasks();
    fetchGumroadStats();
    fetchNews();
    renderLinks();
    renderIncomeStreams();
    renderProjects();
    loadNotes();
    updateLastUpdate();
});

// Set greeting based on time
function setGreeting() {
    const hour = new Date().getHours();
    let greeting = 'Good Evening';
    
    if (hour < 12) greeting = 'Good Morning';
    else if (hour < 17) greeting = 'Good Afternoon';
    
    document.getElementById('greeting').textContent = greeting;
}

// Update current date
function updateDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('current-date').textContent = new Date().toLocaleDateString('en-US', options);
}

// Fetch calendar events using icalBuddy
async function fetchCalendarEvents() {
    try {
        const response = await execCommand('/opt/homebrew/Cellar/ical-buddy/1.10.1_1/bin/icalBuddy eventsToday');
        parseAndRenderEvents(response);
    } catch (error) {
        console.error('Calendar fetch error:', error);
        document.getElementById('calendar-events').innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar-times"></i>
                <p>No calendar access configured</p>
            </div>
        `;
    }
}

function parseAndRenderEvents(output) {
    const container = document.getElementById('calendar-events');
    
    if (!output || output.trim() === '') {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar"></i>
                <p>No events scheduled for today</p>
            </div>
        `;
        document.getElementById('events-count').textContent = '0';
        return;
    }
    
    const lines = output.split('\n');
    const events = [];
    
    lines.forEach(line => {
        if (line.trim() && !line.includes('No events')) {
            // Parse event line (format: "Event Name at HH:MM AM")
            const match = line.match(/^(.+?)\s+(?:at|on)\s+(\d{1,2}:\d{2}\s*[AP]M)/i);
            if (match) {
                events.push({
                    time: match[2],
                    title: match[1].trim()
                });
            }
        }
    });
    
    state.calendarEvents = events;
    
    if (events.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar"></i>
                <p>No events scheduled for today</p>
            </div>
        `;
    } else {
        container.innerHTML = events.map(event => `
            <div class="event-item">
                <span class="event-time">${event.time}</span>
                <span class="event-title">${event.title}</span>
            </div>
        `).join('');
    }
    
    document.getElementById('events-count').textContent = events.length;
}

// Fetch tasks using remindctl
async function fetchTasks() {
    try {
        const response = await execCommand('remindctl today --json');
        parseAndRenderTasks(response);
    } catch (error) {
        console.error('Tasks fetch error:', error);
        document.getElementById('tasks-list').innerHTML = `
            <div class="empty-state">
                <i class="fas fa-tasks"></i>
                <p>No reminders configured</p>
            </div>
        `;
    }
}

function parseAndRenderTasks(jsonOutput) {
    const container = document.getElementById('tasks-list');
    
    try {
        const data = JSON.parse(jsonOutput);
        const tasks = data.reminders || [];
        state.tasks = tasks;
        
        if (tasks.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-check-circle"></i>
                    <p>All caught up! No tasks for today.</p>
                </div>
            `;
        } else {
            container.innerHTML = tasks.map((task, index) => `
                <div class="task-item" data-index="${index}">
                    <div class="task-checkbox" onclick="toggleTask(${index})"></div>
                    <span class="task-text">${task.title || task}</span>
                </div>
            `).join('');
        }
        
        document.getElementById('tasks-count').textContent = tasks.length;
    } catch (error) {
        // Fallback for plain text output
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-tasks"></i>
                <p>No reminders found</p>
            </div>
        `;
        document.getElementById('tasks-count').textContent = '0';
    }
}

function toggleTask(index) {
    const checkbox = document.querySelectorAll('.task-checkbox')[index];
    const text = document.querySelectorAll('.task-text')[index];
    
    checkbox.classList.toggle('checked');
    text.classList.toggle('completed');
}

// Fetch Gumroad stats
async function fetchGumroadStats() {
    const container = document.getElementById('gumroad-stats');
    
    container.innerHTML = `
        <div class="stat-row">
            <span class="stat-name">Today's Sales</span>
            <span class="stat-amount">$0.00</span>
        </div>
        <div class="stat-row">
            <span class="stat-name">This Week</span>
            <span class="stat-amount">$0.00</span>
        </div>
        <div class="stat-row">
            <span class="stat-name">This Month</span>
            <span class="stat-amount">$0.00</span>
        </div>
        <div class="stat-row">
            <span class="stat-name">Active Products</span>
            <span class="stat-amount">10</span>
        </div>
    `;
    
    document.getElementById('today-sales').textContent = '$0';
    
    // Note: Gumroad API requires authentication
    // To enable: Add your Gumroad API key to CONFIG
}

// Render quick links
function renderLinks() {
    const container = document.getElementById('quick-links');
    
    if (CONFIG.links.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-link"></i>
                <p>No links configured</p>
            </div>
        `;
    } else {
        container.innerHTML = CONFIG.links.map(link => `
            <a href="${link.url}" target="_blank" class="link-item">
                <i class="fas ${link.icon || 'fa-link'}"></i>
                <span>${link.name}</span>
            </a>
        `).join('');
    }
}

// Render income streams
function renderIncomeStreams() {
    const container = document.getElementById('income-streams');
    
    if (CONFIG.incomeStreams.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-chart-line"></i>
                <p>No income streams configured</p>
            </div>
        `;
    } else {
        container.innerHTML = CONFIG.incomeStreams.map(stream => `
            <div class="income-item">
                <span class="income-name">${stream.name}</span>
                <span>
                    <span class="income-value">$${stream.value.toLocaleString()}</span>
                    ${stream.change !== 0 ? `
                        <span class="income-change ${stream.change > 0 ? 'positive' : 'negative'}">
                            ${stream.change > 0 ? '+' : ''}${stream.change}%
                        </span>
                    ` : ''}
                </span>
            </div>
        `).join('');
    }
}

// Notes functionality
function loadNotes() {
    const saved = localStorage.getItem('dashboard-notes');
    if (saved) {
        document.getElementById('daily-notes').value = saved;
    }
}

function saveNotes() {
    const notes = document.getElementById('daily-notes').value;
    localStorage.setItem('dashboard-notes', notes);
    
    // Visual feedback
    const btn = document.querySelector('.notes-card .btn-small');
    const originalText = btn.textContent;
    btn.textContent = 'Saved!';
    setTimeout(() => btn.textContent = originalText, 1500);
}

// Edit modal
function editDashboard() {
    document.getElementById('focus-input').value = CONFIG.focusArea;
    document.getElementById('links-input').value = CONFIG.links.map(l => `${l.name}|${l.url}`).join('\n');
    document.getElementById('income-input').value = CONFIG.incomeStreams.map(i => `${i.name}|${i.value}`).join('\n');
    document.getElementById('edit-modal').classList.add('active');
}

function closeEditModal() {
    document.getElementById('edit-modal').classList.remove('active');
}

function saveEdits() {
    // Save focus area
    CONFIG.focusArea = document.getElementById('focus-input').value || '--';
    document.getElementById('focus-area').textContent = CONFIG.focusArea;
    
    // Save links
    const linksText = document.getElementById('links-input').value;
    CONFIG.links = linksText.split('\n')
        .filter(line => line.trim())
        .map(line => {
            const [name, url] = line.split('|');
            return { name: name.trim(), url: url.trim(), icon: 'fa-link' };
        });
    renderLinks();
    
    // Save income streams
    const incomeText = document.getElementById('income-input').value;
    CONFIG.incomeStreams = incomeText.split('\n')
        .filter(line => line.trim())
        .map(line => {
            const [name, value] = line.split('|');
            return { name: name.trim(), value: parseFloat(value) || 0, change: 0 };
        });
    renderIncomeStreams();
    
    // Save to file
    saveDataToFile();
    
    closeEditModal();
}

// Data persistence
function saveDataToFile() {
    const data = {
        config: CONFIG,
        lastUpdate: new Date().toISOString()
    };
    
    // Save to localStorage as backup
    localStorage.setItem('dashboard-config', JSON.stringify(data));
}

function loadSavedData() {
    const saved = localStorage.getItem('dashboard-config');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            if (data.config) {
                Object.assign(CONFIG, data.config);
            }
            document.getElementById('focus-area').textContent = CONFIG.focusArea;
        } catch (error) {
            console.error('Error loading saved data:', error);
        }
    }
}

function updateLastUpdate() {
    const now = new Date();
    document.getElementById('last-update').textContent = now.toLocaleTimeString();
}

// Refresh dashboard
function refreshDashboard() {
    setGreeting();
    fetchCalendarEvents();
    fetchTasks();
    fetchGumroadStats();
    updateLastUpdate();
    
    // Visual feedback
    const btn = document.querySelector('.header .btn-icon');
    btn.style.transform = 'rotate(180deg)';
    setTimeout(() => btn.style.transform = '', 500);
}

// Add task (placeholder - would integrate with remindctl)
function addTask() {
    const title = prompt('Enter task title:');
    if (title) {
        // Would use: remindctl add title
        alert('Task added! (Note: This requires remindctl integration)');
    }
}

// Helper function to execute shell commands
function execCommand(cmd) {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/exec', true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.onload = () => {
            if (xhr.status === 200) {
                resolve(xhr.responseText);
            } else {
                reject(new Error('Command failed'));
            }
        };
        xhr.onerror = () => reject(new Error('Network error'));
        xhr.send(JSON.stringify({ command: cmd }));
    });
}

// Expose functions globally for onclick handlers
window.refreshDashboard = refreshDashboard;
window.editDashboard = editDashboard;
window.closeEditModal = closeEditModal;
window.saveEdits = saveEdits;
window.toggleTask = toggleTask;
window.addTask = addTask;
window.saveNotes = saveNotes;
window.editLinks = editDashboard;
window.fetchNews = fetchNews;
window.editProjects = editProjects;

// ============================================
// News Section
// ============================================

async function fetchNews() {
    const container = document.getElementById('news-list');
    container.innerHTML = '<p class="loading">Loading news...</p>';
    
    // Try to fetch news from a simple RSS feed or API
    try {
        // Using a simple news API endpoint
        const response = await fetch('https://api.allorigins.win/raw?url=https://feeds.bbci.co.uk/news/rss.xml');
        const text = await response.text();
        
        // Parse RSS feed
        const parser = new DOMParser();
        const xml = parser.parseFromString(text, 'text/xml');
        const items = xml.querySelectorAll('item');
        
        // Get top 5 headlines
        const headlines = [];
        items.forEach((item, index) => {
            if (index < 5) {
                headlines.push({
                    title: item.querySelector('title')?.textContent || '',
                    link: item.querySelector('link')?.textContent || '#'
                });
            }
        });
        
        renderNews(headlines);
    } catch (error) {
        // Fallback to sample news if fetch fails
        console.error('News fetch error:', error);
        renderNews([
            { title: 'Unable to fetch news - check connection', link: '#' },
            { title: 'Configure news API for live updates', link: '#' }
        ]);
    }
}

function renderNews(headlines) {
    const container = document.getElementById('news-list');
    
    if (headlines.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-newspaper"></i>
                <p>No news available</p>
            </div>
        `;
    } else {
        container.innerHTML = headlines.map((news, index) => `
            <div class="news-item">
                <span class="news-number">${index + 1}</span>
                <a href="${news.link}" target="_blank" class="news-title">${news.title}</a>
            </div>
        `).join('');
    }
}

// ============================================
// Projects Section
// ============================================

function renderProjects() {
    const container = document.getElementById('projects-list');
    
    if (CONFIG.projects.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-tasks"></i>
                <p>No active projects</p>
            </div>
        `;
    } else {
        container.innerHTML = CONFIG.projects.map((project, index) => `
            <div class="project-item">
                <div class="project-status ${project.status}"></div>
                <div class="project-info">
                    <span class="project-name">${project.name}</span>
                    <span class="project-desc">${project.description}</span>
                </div>
            </div>
        `).join('');
    }
}

function editProjects() {
    // Build projects input text
    const projectsText = CONFIG.projects.map(p => `${p.name}|${p.status}|${p.description}`).join('\n');
    
    // Create modal if it doesn't exist
    let modal = document.getElementById('projects-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'projects-modal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Edit Projects</h3>
                    <button class="close" onclick="closeProjectsModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <label>Projects (one per line: name|status|description):</label>
                    <textarea id="projects-input" rows="8" placeholder="Upload Estate Docs|pending|10 .docx files ready"></textarea>
                </div>
                <div class="modal-footer">
                    <button class="btn-secondary" onclick="closeProjectsModal()">Cancel</button>
                    <button class="btn-primary" onclick="saveProjects()">Save Changes</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }
    
    document.getElementById('projects-input').value = projectsText;
    modal.classList.add('active');
}

function closeProjectsModal() {
    const modal = document.getElementById('projects-modal');
    if (modal) {
        modal.classList.remove('active');
    }
}

function saveProjects() {
    const projectsText = document.getElementById('projects-input').value;
    CONFIG.projects = projectsText.split('\n')
        .filter(line => line.trim())
        .map(line => {
            const parts = line.split('|');
            return {
                name: parts[0]?.trim() || '',
                status: parts[1]?.trim() || 'pending',
                description: parts[2]?.trim() || ''
            };
        });
    
    renderProjects();
    saveDataToFile();
    closeProjectsModal();
}
