// State Management
let habits = JSON.parse(localStorage.getItem('habitFlow_data')) || [];

// Constants
const CATEGORIES = {
    health: { icon: 'fa-running', label: 'Health' },
    mind: { icon: 'fa-brain', label: 'Mind' },
    work: { icon: 'fa-laptop-code', label: 'Work' },
    learn: { icon: 'fa-graduation-cap', label: 'Learn' }
};

// DOM Elements
const habitGrid = document.getElementById('habit-grid');
const addHabitBtn = document.getElementById('add-habit-btn');
const habitModal = document.getElementById('habit-modal');
const habitForm = document.getElementById('habit-form');
const calendarRibbon = document.getElementById('calendar-ribbon');

// Init
function init() {
    generateCalendar();
    renderHabits();
    updateDashboard();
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
        dayDiv.innerHTML = `
            <span class="day-name">${days[date.getDay()]}</span>
            <span class="day-num">${date.getDate()}</span>
        `;
        calendarRibbon.appendChild(dayDiv);
    }
}

// Render Logic
function renderHabits() {
    if (habits.length === 0) {
        habitGrid.innerHTML = `
            <div class="empty-state-v2">
                <p>No habits tracked yet. Start your transformation!</p>
            </div>
        `;
        return;
    }

    habitGrid.innerHTML = '';
    habits.forEach((habit, index) => {
        const isDone = habit.lastCompleted === new Date().toDateString();
        const card = document.createElement('div');
        card.className = 'habit-card';

        card.innerHTML = `
            <button class="delete-habit" onclick="deleteHabit(${index})"><i class="fas fa-times"></i></button>
            <div class="habit-top">
                <span class="cat-badge ${habit.category}">${CATEGORIES[habit.category].label}</span>
            </div>
            <h4 class="habit-title">${habit.name}</h4>
            <div class="habit-meta">
                <span><i class="far fa-calendar"></i> ${habit.frequency}</span>
                <span><i class="far fa-clock"></i> Daily</span>
            </div>
            <div class="habit-footer">
                <div class="streak-info">
                    <i class="fas fa-fire"></i>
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
    }

    save();
    renderHabits();
    updateDashboard();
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
        name,
        category,
        frequency,
        streak: 0,
        lastCompleted: null,
        points: 0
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
    const totalPoints = habits.reduce((acc, h) => acc + (h.streak * 10), 0);

    document.getElementById('pending-count').textContent = total - completed;
    document.getElementById('completion-percent').textContent = percent + '%';
    document.getElementById('progress-fill-bar').style.width = percent + '%';
    document.getElementById('max-streak').textContent = maxStreak;
    document.getElementById('total-points').textContent = totalPoints;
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
