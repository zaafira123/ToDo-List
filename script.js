// Get HTML elements
const todoInput = document.getElementById('todoInput');
const prioritySelect = document.getElementById('prioritySelect');
const dueDate = document.getElementById('dueDate');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const searchInput = document.getElementById('searchInput');
const darkModeBtn = document.getElementById('darkModeBtn');
const emptyState = document.getElementById('emptyState');
const filterBtns = document.querySelectorAll('.filter-btn');

// Sound effects
const addSound = document.getElementById('addSound');
const completeSound = document.getElementById('completeSound');

// Store tasks
let tasks = [];
let currentFilter = 'all';
let searchTerm = '';

// Load tasks when page opens
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    loadDarkMode();
    setMinDate();
});

// Add task listeners
addBtn.addEventListener('click', addTask);
todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

// Search
searchInput.addEventListener('input', (e) => {
    searchTerm = e.target.value.toLowerCase();
    displayTasks();
});

// Filter buttons
filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter;
        displayTasks();
    });
});

// Dark mode
darkModeBtn.addEventListener('click', toggleDarkMode);

// FUNCTION: Add a new task
function addTask() {
    const taskText = todoInput.value.trim();
    
    if (taskText === '') {
        alert('Please enter a task! 📝');
        return;
    }
    
    const task = {
        id: Date.now(),
        text: taskText,
        priority: prioritySelect.value,
        dueDate: dueDate.value,
        completed: false,
        createdAt: new Date().toLocaleDateString()
    };
    
    tasks.push(task);
    saveTasks();
    displayTasks();
    
    // Clear inputs
    todoInput.value = '';
    dueDate.value = '';
    prioritySelect.value = 'medium';
    todoInput.focus();
    
    // Play sound
    playSound(addSound);
    
    updateStats();
}

// FUNCTION: Display tasks based on filter and search
function displayTasks() {
    todoList.innerHTML = '';
    
    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.text.toLowerCase().includes(searchTerm);
        const matchesFilter = 
            currentFilter === 'all' ||
            (currentFilter === 'active' && !task.completed) ||
            (currentFilter === 'completed' && task.completed);
        
        return matchesSearch && matchesFilter;
    });
    
    if (filteredTasks.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }
    
    emptyState.classList.add('hidden');
    
    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `todo-item ${task.priority}-priority`;
        if (task.completed) li.classList.add('completed');
        
        const dueText = task.dueDate ? `📅 ${formatDate(task.dueDate)}` : '';
        const priorityEmoji = {
            high: '❤️',
            medium: '💛',
            low: '📗'
        }[task.priority];
        
        li.innerHTML = `
            <div class="todo-content">
                <div class="todo-text">${escapeHtml(task.text)}</div>
                <div class="todo-meta">
                    <span class="todo-priority priority-${task.priority}">${priorityEmoji} ${task.priority.toUpperCase()}</span>
                    ${dueText ? `<span>${dueText}</span>` : ''}
                </div>
            </div>
            <div class="button-group">
                <button class="todo-btn complete-btn">${task.completed ? '↩️ Undo' : '✓'}</button>
                <button class="todo-btn edit-btn">✏️</button>
                <button class="todo-btn delete-btn">✕</button>
            </div>
        `;
        
        // Complete button
        li.querySelector('.complete-btn').addEventListener('click', () => {
            task.completed = !task.completed;
            saveTasks();
            displayTasks();
            playSound(completeSound);
            updateStats();
        });
        
        // Edit button
        li.querySelector('.edit-btn').addEventListener('click', () => {
            editTask(task);
        });
        
        // Delete button
        li.querySelector('.delete-btn').addEventListener('click', () => {
            if (confirm('Delete this task? 🗑️')) {
                tasks = tasks.filter(t => t.id !== task.id);
                saveTasks();
                displayTasks();
                updateStats();
            }
        });
        
        todoList.appendChild(li);
    });
}

// FUNCTION: Edit task
function editTask(task) {
    const newText = prompt('Edit task:', task.text);
    if (newText && newText.trim() !== '') {
        task.text = newText.trim();
        saveTasks();
        displayTasks();
    }
}

// FUNCTION: Update stats and progress
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const high = tasks.filter(t => t.priority === 'high' && !t.completed).length;
    const medium = tasks.filter(t => t.priority === 'medium' && !t.completed).length;
    const low = tasks.filter(t => t.priority === 'low' && !t.completed).length;
    
    document.getElementById('totalCount').textContent = total;
    document.getElementById('completedCount').textContent = completed;
    document.getElementById('highCount').textContent = high;
    document.getElementById('mediumCount').textContent = medium;
    document.getElementById('lowCount').textContent = low;
    
    const progressPercent = total === 0 ? 0 : (completed / total) * 100;
    document.getElementById('progressFill').style.width = progressPercent + '%';
}

// FUNCTION: Save tasks
function saveTasks() {
    localStorage.setItem('todoTasks', JSON.stringify(tasks));
}

// FUNCTION: Load tasks
function loadTasks() {
    const saved = localStorage.getItem('todoTasks');
    if (saved) {
        tasks = JSON.parse(saved);
        displayTasks();
        updateStats();
    }
}

// FUNCTION: Format date
function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// FUNCTION: Play sound
function playSound(audio) {
    try {
        audio.currentTime = 0;
        audio.play().catch(err => console.log('Sound play failed:', err));
    } catch (err) {
        console.log('Sound error:', err);
    }
}

// FUNCTION: Dark mode
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
}

function loadDarkMode() {
    if (localStorage.getItem('darkMode') === 'true') {
        document.body.classList.add('dark-mode');
    }
}

// FUNCTION: Set minimum date to today
function setMinDate() {
    const today = new Date().toISOString().split('T')[0];
    dueDate.min = today;
}

// FUNCTION: Escape HTML (security)
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}