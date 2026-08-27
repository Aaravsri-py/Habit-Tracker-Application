// State Management
let habits = JSON.parse(localStorage.getItem('habitFlow_data')) || [];
let currentFilter = 'All';
let searchQuery = '';

// Constants
const CATEGORIES = {
    health: { icon: 'fa-running', label: 'Health', color: '#ff4d4d' },
    mind: { icon: 'fa-brain', label: 'Mind', color: '#7c4dff' },
    work: { icon: 'fa-laptop-code', label: 'Work', color: '#00d2ff' },
    learn: { icon: 'fa-graduation-cap', label: 'Learn', color: '#00ff88' }
};

// DOM Elements
const habitGrid = document.getElementById('habit-grid');
const addHabitBtn = document.getElementById('add-habit-btn');
const habitModal = document.getElementById('habit-modal');
const habitForm = document.getElementById('habit-form');
const calendarRibbon = document.getElementById('calendar-ribbon');
const searchInput = document.querySelector('.search-bar input');
const filterButtons = document.querySelectorAll('.tab');

// Init
function init() {
    if (habits.length === 0) {
        seedInitialData();
    }
    generateCalendar();
    renderHabits();
    updateDashboard();
    setupEventListeners();
}

function seedInitialData() {
    habits = [
        { id: Date.now() + 1, name: 'Morning Meditation', category: 'mind', frequency: 'daily', streak: 5, lastCompleted: new Date().toDateString(), history: [] },
        { id: Date.now() + 2, name: 'Drink 2L Water', category: 'health', frequency: 'daily', streak: 12, lastCompleted: null, history: [] },
        { id: Date.now() + 3, name: 'Learn JavaScript', category: 'learn', frequency: 'weekday', streak: 3, lastCompleted: null, history: [] }
    ];
    save();
}

function setupEventListeners() {
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        renderHabits();
    });

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.textContent;
            renderHabits();
        });
    });
}

// Calendar Logic
function generateCalendar() {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    calendarRibbon.innerHTML = '';

    for (let i = -3; i <= 3; i++) {
        const date = new Date();
        date.setDate(today.getDate() + i);
        const dayDiv = document.createElement('div');
        dayDiv.className = `cal-day ${i === 0 ? 'today' : ''}`;
        dayDiv.onclick = () => showHistoryForDay(date);
        dayDiv.innerHTML = `
            <span class="day-name">${days[date.getDay()]}</span>
            <span class="day-num">${date.getDate()}</span>
        `;
        calendarRibbon.appendChild(dayDiv);
    }
}

function showHistoryForDay(date) {
    const dateStr = date.toDateString();
    const completed = habits.filter(h => h.lastCompleted === dateStr).length;
    alert(`On ${dateStr}, you completed ${completed} habits!`);
}

// Render Logic
function renderHabits() {
    let filtered = habits.filter(h => {
        const matchesSearch = h.name.toLowerCase().includes(searchQuery);
        const isDone = h.lastCompleted === new Date().toDateString();
        if (currentFilter === 'Active') return matchesSearch && !isDone;
        if (currentFilter === 'Completed') return matchesSearch && isDone;
        return matchesSearch;
    });

    habitGrid.innerHTML = '';

    if (filtered.length === 0) {
        habitGrid.innerHTML = `<div class="empty-state-v2"><p>No habits found.</p></div>`;
        return;
    }

    filtered.forEach((habit) => {
        const index = habits.findIndex(h => h.id === habit.id);
        const isDone = habit.lastCompleted === new Date().toDateString();
        const card = document.createElement('div');
        card.className = `habit-card ${isDone ? 'completed-card' : ''}`;

        card.innerHTML = `
            <button class="delete-habit" onclick="deleteHabit(${index})"><i class="fas fa-times"></i></button>
            <div class="habit-top">
                <span class="cat-badge ${habit.category}">${CATEGORIES[habit.category].label}</span>
                <button class="edit-btn" onclick="editHabit(${index})"><i class="fas fa-pen"></i></button>
            </div>
            <h4 class="habit-title">${habit.name}</h4>
            <div class="habit-meta">
                <span><i class="far fa-calendar"></i> ${habit.frequency}</span>
                <span><i class="far fa-clock"></i> Daily</span>
            </div>
            <div class="habit-footer">
                <div class="streak-info">
                    <i class="fas fa-fire ${habit.streak > 0 ? 'glowing' : ''}"></i>
                    <span>${habit.streak} Day Streak</span>
                </div>
                <button class="check-circle ${isDone ? 'done' : ''}" onclick="toggleHabit(${index})">
                    <i class="fas ${isDone ? 'fa-check' : 'fa-plus'}"></i>
                </button>
            </div>
        `;
        habitGrid.appendChild(card);
    });
}

// Actions
window.toggleHabit = (index) => {
    const today = new Date().toDateString();
    const habit = habits[index];

    if (habit.lastCompleted === today) {
        habit.lastCompleted = null;
        habit.streak = Math.max(0, habit.streak - 1);
    } else {
        habit.lastCompleted = today;
        habit.streak++;
        createConfetti();
    }

    save();
    renderHabits();
    updateDashboard();
};

window.editHabit = (index) => {
    const newName = prompt('Enter new habit name:', habits[index].name);
    if (newName) {
        habits[index].name = newName;
        save();
        renderHabits();
    }
};

window.deleteHabit = (index) => {
    if(confirm('Archive this habit?')) {
        habits.splice(index, 1);
        save();
        renderHabits();
        updateDashboard();
    }
};

habitForm.onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById('habit-name').value;
    const category = document.querySelector('input[name="category"]:checked').value;
    const frequency = document.getElementById('habit-freq').value;

    habits.push({
        id: Date.now(),
        name,
        category,
        frequency,
        streak: 0,
        lastCompleted: null,
        history: []
    });

    save();
    renderHabits();
    updateDashboard();
    closeModal();
};

// Dashboard Stats
function updateDashboard() {
    const today = new Date().toDateString();
    const total = habits.length;
    const completed = habits.filter(h => h.lastCompleted === today).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    const maxStreak = habits.length === 0 ? 0 : Math.max(...habits.map(h => h.streak));

    // Leveling Logic
    const totalCompletions = habits.reduce((acc, h) => acc + h.streak, 0);
    const level = Math.floor(totalCompletions / 10) + 1;
    const xpTowardsNextLevel = (totalCompletions % 10) * 10;

    document.getElementById('pending-count').textContent = total - completed;
    document.getElementById('completion-percent').textContent = percent + '%';
    document.getElementById('progress-fill-bar').style.width = percent + '%';
    document.getElementById('max-streak').textContent = maxStreak;
    document.getElementById('total-points').textContent = totalCompletions * 50; // Points

    // Update Level UI
    document.querySelector('.user-info h4').textContent = `Aarav (Lvl ${level})`;
    document.querySelector('.user-info p').textContent = `${xpTowardsNextLevel}% to Level ${level + 1}`;

    if (percent === 100 && total > 0) {
        document.querySelector('.greeting h1').textContent = "All Done! You're a Champ!";
    } else {
        document.querySelector('.greeting h1').textContent = "Good Morning, Aarav!";
    }
}

function createConfetti() {
    const container = document.body;
    for (let i = 0; i < 30; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.backgroundColor = Object.values(CATEGORIES)[Math.floor(Math.random() * 4)].color;
        confetti.style.animationDuration = (Math.random() * 2 + 1) + 's';
        container.appendChild(confetti);
        setTimeout(() => confetti.remove(), 3000);
    }
}

// Utility
function save() {
    localStorage.setItem('habitFlow_data', JSON.stringify(habits));
}

function closeModal() {
    habitModal.style.display = 'none';
    habitForm.reset();
}

addHabitBtn.onclick = () => habitModal.style.display = 'block';
document.querySelector('.close-btn').onclick = closeModal;
window.onclick = (e) => { if(e.target === habitModal) closeModal(); };

// Run
init();
