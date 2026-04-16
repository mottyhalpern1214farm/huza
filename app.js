// App State Configuration
const AppState = {
    view: 'login', // login, boss_dash, worker_dash, task_detail, add_task
    user: null, // 'boss' or 'jose'
    pinInput: '',
    selectedUser: 'boss',
    activeTask: null,
    workerCheckedIn: false,
    
    // Default Data Elements
    tasks: JSON.parse(localStorage.getItem('finca_tasks')) || [
        { id: 1, title: 'Check Lake Dock', zone: 'Lake', priority: 'red', steps: ['Walk main pier', 'Check for loose boards', 'Tighten rope ties'], photoReq: true, status: 'pending', time: null },
        { id: 2, title: 'Feed Farm Animals', zone: 'Farm', priority: 'yellow', steps: ['Give grain to horses', 'Check water troughs'], photoReq: false, status: 'pending', time: null },
        { id: 3, title: 'Charge Golf Carts', zone: 'Golf', priority: 'green', steps: ['Plug in all carts', 'Wipe down seats'], photoReq: false, status: 'pending', time: null }
    ]
};

// --- DATA PERSISTENCE ---
function saveTasks() {
    localStorage.setItem('finca_tasks', JSON.stringify(AppState.tasks));
}

// --- CORE RENDER FUNCTION ---
function render() {
    const appEl = document.getElementById('app');
    
    let html = '';
    switch(AppState.view) {
        case 'login': html = renderLogin(); break;
        case 'boss_dash': html = renderBossDash(); break;
        case 'worker_dash': html = renderWorkerDash(); break;
        case 'task_detail': html = renderTaskDetail(); break;
        case 'add_task': html = renderAddTask(); break;
    }
    
    appEl.innerHTML = html;
    attachEventListeners();
}

// --- VIEW BUILDERS ---
function renderLogin() {
    return `
        <div class="login-screen">
            <div class="login-header">
                <h1>FINCA</h1>
                <p>Estate Management</p>
            </div>
            
            <div class="user-select">
                <div class="glass-panel user-card ${AppState.selectedUser === 'boss' ? 'active' : ''}" data-user="boss">
                    <div class="user-icon">👔</div>
                    <div>Boss</div>
                </div>
                <div class="glass-panel user-card ${AppState.selectedUser === 'jose' ? 'active' : ''}" data-user="jose">
                    <div class="user-icon">🛠️</div>
                    <div>Jose</div>
                </div>
            </div>
            
            <div class="pin-display">
                ${'*'.repeat(AppState.pinInput.length)}
                ${AppState.pinInput.length === 0 ? '<span style="color:var(--text-muted);font-size:1rem;">Enter PIN</span>' : ''}
            </div>
            
            <div class="pin-pad">
                ${[1,2,3,4,5,6,7,8,9].map(n => `<button class="pin-btn" data-num="${n}">${n}</button>`).join('')}
                <button class="pin-btn" data-action="clear" style="font-size:1rem">CLR</button>
                <button class="pin-btn" data-num="0">0</button>
                <button class="pin-btn" data-action="enter" style="color:var(--accent)">→</button>
            </div>
        </div>
    `;
}

function renderBossDash() {
    const pendingTasks = AppState.tasks.filter(t => t.status === 'pending').length;
    const completedTasks = AppState.tasks.filter(t => t.status === 'complete').length;
    
    return `
        <div class="dashboard">
            <div class="top-nav">
                <h2>Boss Dashboard</h2>
                <button class="btn" style="width:auto; padding: 6px 12px" id="logoutBtn">Log out</button>
            </div>
            
            <div class="glass-panel" style="padding: 1.5rem; margin-bottom: 2rem;">
                <h3>Overview</h3>
                <div style="display:flex; justify-content:space-between; margin-top:1rem;">
                    <div>
                        <div style="font-size:2rem; font-weight:700; color:var(--urgent)">${pendingTasks}</div>
                        <div style="font-size:0.8rem; color:var(--text-muted)">Pending</div>
                    </div>
                    <div>
                        <div style="font-size:2rem; font-weight:700; color:var(--flexible)">${completedTasks}</div>
                        <div style="font-size:0.8rem; color:var(--text-muted)">Completed</div>
                    </div>
                </div>
            </div>
            
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1rem;">
                <h3>Current Tasks</h3>
                <button class="btn btn-primary" id="fabAddTask" style="width: auto; padding: 8px 16px;">+ Add Task</button>
            </div>
            
            <div class="task-list">
                ${AppState.tasks.map(t => `
                    <div class="glass-panel task-card priority-${t.priority}" data-id="${t.id}">
                        <div class="task-header">
                            <span class="task-title" style="text-decoration: ${t.status === 'complete' ? 'line-through' : 'none'}">${t.title}</span>
                            <span class="zone-badge">${t.zone}</span>
                        </div>
                        <p style="font-size: 0.85rem; margin-top:4px;">Status: ${t.status}</p>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function renderWorkerDash() {
    const isCheckedIn = AppState.workerCheckedIn;
    const myTasks = AppState.tasks.filter(t => t.status === 'pending');
    
    return `
        <div class="dashboard">
            <div class="top-nav">
                <h2>Jose's Work</h2>
                <button class="btn" style="width:auto; padding: 6px 12px" id="logoutBtn">Log out</button>
            </div>
            
            <div class="glass-panel text-center" style="padding: 2rem; margin-bottom: 2rem;">
                ${!isCheckedIn ? `
                    <p class="mb-1">You are not checked in.</p>
                    <button class="btn btn-primary" id="checkInBtn" style="font-size: 1.2rem; padding: 1rem;">Clock In to Start</button>
                ` : `
                    <div style="color: var(--flexible); font-weight:600; font-size:1.2rem; margin-bottom:0.5rem">🟢 Shift Active</div>
                    <p class="mb-1">Time tracked automatically.</p>
                    <button class="btn" id="checkOutBtn">Clock Out</button>
                `}
            </div>
            
            ${isCheckedIn ? `
                <h3 class="mb-1">Your Tasks</h3>
                <div class="task-list">
                    ${myTasks.length === 0 ? '<p>No pending tasks!</p>' : ''}
                    ${myTasks.sort((a,b) => {
                        const w = {red:3, yellow:2, green:1};
                        return w[b.priority] - w[a.priority];
                    }).map(t => `
                        <div class="glass-panel task-card priority-${t.priority}" data-id="${t.id}">
                            <div class="task-header">
                                <span class="task-title">${t.title}</span>
                                <span class="zone-badge">${t.zone}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            ` : `<p class="text-center text-muted">Clock in to view your tasks.</p>`}
        </div>
    `;
}

function renderTaskDetail() {
    const t = AppState.activeTask;
    if(!t) return '';
    return `
        <div class="details-view">
            <div class="top-nav">
                <button class="btn" id="backBtn" style="width:auto; padding: 6px 12px">← Back</button>
                <span class="zone-badge" style="background:var(--${t.priority}); color:white;">${t.priority.toUpperCase()}</span>
            </div>
            
            <h2 style="margin-bottom: 0.5rem">${t.title}</h2>
            <p class="mb-1">Zone: ${t.zone} | Proof: ${t.photoReq ? 'Required' : 'None'}</p>
            
            <div class="glass-panel" style="padding: 1.5rem; margin-bottom: 2rem; background:rgba(0,0,0,0.2)">
                <h3 style="font-size:1rem; margin-bottom:0.5rem; color:var(--text-muted)">Steps:</h3>
                <ul style="padding-left:1.2rem; line-height: 1.6;">
                    ${t.steps.map(s => `<li>${s}</li>`).join('')}
                </ul>
            </div>
            
            ${AppState.user === 'jose' && AppState.workerCheckedIn ? `
                <div style="display:flex; flex-direction:column; gap:1rem; margin-top:2rem;">
                    <button class="btn btn-primary" style="padding: 1rem; font-size:1.1rem" onclick="alert('Timer Started!')">▶️ Start Timer</button>
                    ${t.photoReq ? `<button class="btn" onclick="alert('Camera opened!')">📷 Take Photo</button>` : ''}
                    <button class="btn btn-success" id="markComplete" style="padding: 1rem; font-size:1.1rem">✔️ Mark Complete</button>
                </div>
            ` : ''}
            
            ${AppState.user === 'boss' && t.status === 'pending' ? `
                <button class="btn btn-danger mt-2" id="deleteTaskBtn">Delete Task</button>
            ` : ''}
        </div>
    `;
}

function renderAddTask() {
    return `
        <div class="details-view">
            <div class="top-nav">
                <button class="btn" id="backBtn" style="width:auto; padding: 6px 12px">Cancel</button>
                <h2>New Task</h2>
            </div>
            
            <div class="glass-panel" style="padding: 1.5rem">
                <input type="text" id="newTaskTitle" placeholder="Task Title (e.g. Fix Fence)" />
                
                <select id="newTaskZone">
                    <option value="Lake">Lake</option>
                    <option value="Farm">Farm</option>
                    <option value="Golf">Golf</option>
                </select>
                
                <select id="newTaskPriority">
                    <option value="red">🔴 URGENT (Red)</option>
                    <option value="yellow">🟡 IMPORTANT (Yellow)</option>
                    <option value="green">🟢 FLEXIBLE (Green)</option>
                </select>
                
                <textarea id="newTaskSteps" placeholder="Steps (one per line)..." rows="4"></textarea>
                
                <label style="display:flex; align-items:center; gap: 10px; margin-bottom: 2rem;">
                    <input type="checkbox" id="newPhotoReq" style="width:20px; margin:0;" />
                    Require Photo Validation
                </label>
                
                <button class="btn btn-primary" id="saveTaskBtn">Create Task</button>
            </div>
        </div>
    `;
}

// --- EVENT LISTENERS ---
function attachEventListeners() {
    // Login Screen Events
    document.querySelectorAll('.user-card').forEach(card => {
        card.addEventListener('click', (e) => {
            AppState.selectedUser = e.currentTarget.dataset.user;
            AppState.pinInput = '';
            render();
        });
    });
    
    document.querySelectorAll('.pin-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const num = e.target.dataset.num;
            const action = e.target.dataset.action;
            
            if (num) {
                if (AppState.pinInput.length < 4) AppState.pinInput += num;
            } else if (action === 'clear') {
                AppState.pinInput = '';
            } else if (action === 'enter') {
                // Hardcoded validation based on SOP
                if (AppState.selectedUser === 'boss' && AppState.pinInput === '1234') {
                    AppState.user = 'boss';
                    AppState.view = 'boss_dash';
                } else if (AppState.selectedUser === 'jose' && AppState.pinInput === '5678') {
                    AppState.user = 'jose';
                    AppState.view = 'worker_dash';
                } else {
                    alert('Incorrect PIN');
                    AppState.pinInput = '';
                }
            }
            render();
        });
    });
    
    // Global Dashboard Actions
    const logoutBtn = document.getElementById('logoutBtn');
    if(logoutBtn) logoutBtn.addEventListener('click', () => {
        AppState.user = null;
        AppState.pinInput = '';
        AppState.view = 'login';
        render();
    });
    
    // Boss Actions
    const fabAddTask = document.getElementById('fabAddTask');
    if(fabAddTask) fabAddTask.addEventListener('click', () => {
        AppState.view = 'add_task';
        render();
    });
    
    const saveTaskBtn = document.getElementById('saveTaskBtn');
    if(saveTaskBtn) saveTaskBtn.addEventListener('click', () => {
        const title = document.getElementById('newTaskTitle').value;
        const zone = document.getElementById('newTaskZone').value;
        const priority = document.getElementById('newTaskPriority').value;
        const steps = document.getElementById('newTaskSteps').value.split('\\n').filter(s=>s.trim()!=='');
        const req = document.getElementById('newPhotoReq').checked;
        
        if(!title) return alert("Title required!");
        
        AppState.tasks.push({
            id: Date.now(),
            title, zone, priority, steps, photoReq: req, status: 'pending'
        });
        saveTasks();
        AppState.view = 'boss_dash';
        render();
    });
    
    // Worker Actions
    const checkInBtn = document.getElementById('checkInBtn');
    if(checkInBtn) checkInBtn.addEventListener('click', () => {
        AppState.workerCheckedIn = true;
        render();
    });
    
    const checkOutBtn = document.getElementById('checkOutBtn');
    if(checkOutBtn) checkOutBtn.addEventListener('click', () => {
        AppState.workerCheckedIn = false;
        render();
    });
    
    // Task Detail Navigation
    document.querySelectorAll('.task-card').forEach(card => {
        card.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.dataset.id);
            AppState.activeTask = AppState.tasks.find(t => t.id === id);
            AppState.view = 'task_detail';
            render();
        });
    });
    
    const backBtn = document.getElementById('backBtn');
    if(backBtn) backBtn.addEventListener('click', () => {
        AppState.activeTask = null;
        AppState.view = AppState.user === 'boss' ? 'boss_dash' : 'worker_dash';
        render();
    });
    
    // Mark Complete
    const markComplete = document.getElementById('markComplete');
    if(markComplete) markComplete.addEventListener('click', () => {
        if(AppState.activeTask.photoReq) {
            alert('A photo has been attached successfully!');
        }
        AppState.activeTask.status = 'complete';
        saveTasks();
        AppState.activeTask = null;
        AppState.view = 'worker_dash';
        render();
    });
    
    // Delete Task
    const deleteTask = document.getElementById('deleteTaskBtn');
    if(deleteTask) deleteTask.addEventListener('click', () => {
        if(confirm('Are you sure you want to delete this task?')) {
            AppState.tasks = AppState.tasks.filter(t => t.id !== AppState.activeTask.id);
            saveTasks();
            AppState.activeTask = null;
            AppState.view = 'boss_dash';
            render();
        }
    });
}

// Init App
document.addEventListener('DOMContentLoaded', () => {
    render();
});
