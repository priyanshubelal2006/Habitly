let toggle = document.getElementById("theme-toggle");
let setDate = document.getElementById("date");
let habitInput = document.getElementById("habit-input");
let AddHabitBtn = document.getElementById("add-habit-btn");
let habitsList = document.getElementById("habits-list");
let habitForm = document.getElementById("habit-form");
let iconPicker = document.getElementById("icon-picker");
let filterBar = document.getElementById("filter-bar");
let statDone = document.getElementById("stat-done");
let statStreak = document.getElementById("stat-streak");
let statRate = document.getElementById("stat-rate");
let graph = document.getElementById("graph");

let habits = JSON.parse(localStorage.getItem("habits")) || [];

let selectedLogo = "💧";
let currentFilter = "all";

// Theme toggle
toggle.addEventListener("click", (e) => {
    e.stopPropagation();
    document.documentElement.classList.toggle("dark");
});

// Emoji picker
iconPicker.addEventListener("click", (e) => {
    let btn = e.target.closest("button");

    if (!btn) return;

    selectedLogo = btn.dataset.logo;

    document.querySelectorAll(".habit-icon").forEach(icon => {
        icon.classList.remove("selected");
    });

    btn.classList.add("selected");
});

// Your original date logic
let fullDate = new Date().toLocaleDateString("en-Ca", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});

function getToday() {
    return new Date().toLocaleDateString("en-CA");
}

setDate.textContent = fullDate;

// Add habit
habitForm.addEventListener("submit", (e) => {
    e.preventDefault();

    let habit = habitInput.value.trim();

    if (!habit) return;

    let newHabit = {
        id: Date.now(),
        name: habit,
        logo: selectedLogo,
        isCompleted: false,
        lastCompletedDate: null,
        completedDates: []
    };

    habitInput.value = "";

    habits.push(newHabit);

    localStorage.setItem("habits", JSON.stringify(habits));

    renderHabits();
    renderStats();
});

// Statistics
function renderStats() {
    let totalHabits = habits.length;
    let completedHabits = habits.filter(habit => habit.isCompleted).length;

    statDone.textContent = `${completedHabits}/${totalHabits}`;

    let bestStreak = habits.reduce((best, habit) => {
        return Math.max(best, renderStreak(habit));
    }, 0);

    statStreak.textContent = bestStreak;
    statRate.textContent = calculateWeekRate() + "%";

    renderGraph()
}

function calculateWeekRate() {
    let today = new Date();

    // Get Monday of current week
    let day = today.getDay();
    let diff = day === 0 ? 6 : day - 1;

    let monday = new Date(today);
    monday.setDate(today.getDate() - diff);

    let completed = 0;
    let total = 0;

    habits.forEach(habit => {
        for (let i = 0; i <= diff; i++) {
            let date = new Date(monday);
            date.setDate(monday.getDate() + i);

            let formattedDate = date.toLocaleDateString("en-CA");

            total++;

            if (habit.completedDates.includes(formattedDate)) {
                completed++;
            }
        }
    });

    return total === 0
        ? 0
        : Math.round((completed / total) * 100);
}

function renderGraph() {
    graph.innerHTML = "";

    let today = new Date();
    let day = today.getDay();
    let diff = day === 0 ? 6 : day - 1;

    let monday = new Date(today);
    monday.setDate(today.getDate() - diff);

    let days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    for (let i = 0; i < 7; i++) {
        let date = new Date(monday);
        date.setDate(monday.getDate() + i);

        let formattedDate = date.toLocaleDateString("en-CA");

        let completed = habits.filter(habit =>
            habit.completedDates?.includes(formattedDate)
        ).length;

        let percentage = habits.length === 0
            ? 0
            : (completed / habits.length) * 100;

        let bar = document.createElement("div");

        bar.className = "flex flex-col items-center justify-end gap-2 flex-1 h-full";

        bar.innerHTML = `
            <div class="w-full flex-1 flex items-end justify-center">
                <div 
                    class="w-full max-w-10 rounded-t-lg bg-indigo-500 transition-all duration-500"
                    style="height: ${percentage}%"
                    title="${completed} habits completed"
                ></div>
            </div>

            <span class="text-xs text-slate-500 dark:text-slate-400">
                ${days[i]}
            </span>
        `;

        graph.append(bar);
    }
}

// Render habits
function renderHabits() {
    habitsList.innerHTML = "";

    let filteredHabits = habits;

    if (currentFilter === "done-today") {
        filteredHabits = habits.filter(habit => habit.isCompleted === true);
    }

    if (currentFilter === "pending") {
        filteredHabits = habits.filter(habit => habit.isCompleted === false);
    }

    if (filteredHabits.length === 0) {
        habitsList.innerHTML = `
            <div class="text-center py-10 text-slate-500 dark:text-slate-400">
                <p class="text-lg font-semibold">
                    ${currentFilter === "done-today"
                ? "No completed habits today"
                : currentFilter === "pending"
                    ? "No pending habits"
                    : "No habits yet"}
                </p>
            </div>
        `;
        return;
    }

    filteredHabits.forEach(habit => {
        addHabit(habit);
    });
}

// Create habit card
function addHabit(habit) {
    let div = document.createElement("div");

    div.className = "group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/80 backdrop-blur-md shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200";

    div.dataset.id = habit.id;

    div.innerHTML = `
        <div class="flex items-center gap-3.5">
            <span class="w-11 h-11 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center text-xl shrink-0">
                ${habit.logo || "💧"}
            </span>

            <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-500 transition-colors">
                    ${habit.name}
                </h3>

                <div class="flex items-center gap-3 mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span class="flex items-center gap-1 text-amber-500 font-semibold">
                        <i class="ph-bold ph-fire"></i>
                        ${renderStreak(habit)} day streak
                    </span>
                </div>
            </div>
        </div>

        <div class="flex items-center justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
            <button type="button" title="remove" data-action="remove"
                class="p-2.5 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors">
                <i class="ph-bold ph-trash text-base"></i>
            </button>

            <button type="button" data-action="is-completed"
                class="px-4 py-2 rounded-xl font-semibold text-xs sm:text-sm hover:bg-emerald-500 hover:text-white active:scale-95 transition-all duration-200 flex items-center gap-1.5 ${habit.isCompleted
            ? "bg-emerald-500 text-white"
            : "text-emerald-600 bg-emerald-500/10 hover:bg-emerald-500 hover:text-white dark:text-emerald-400"
        }">
                <i class="ph-bold ph-check"></i>
                Done today
            </button>
        </div>
    `;

    habitsList.append(div);
}

// Event delegation
habitsList.addEventListener("click", (e) => {
    let btn = e.target.closest("button");

    if (!btn) return;

    let target = btn.dataset.action;
    let id = btn.closest("[data-id]")?.dataset.id;

    if (target === "remove") {
        removeHabit(id);
    }

    if (target === "is-completed") {
        habitStatus(id);
    }
});

// Remove habit
function removeHabit(id) {
    habits = habits.filter(habit => habit.id !== Number(id));

    localStorage.setItem("habits", JSON.stringify(habits));

    renderHabits();
    renderStats();
}

// Mark completed or uncompleted
function habitStatus(id) {
    let habit = habits.find(habit => habit.id === Number(id));

    if (!habit) return;

    let today = getToday();

    if (!Array.isArray(habit.completedDates)) {
        habit.completedDates = [];
    }

    habit.isCompleted = !habit.isCompleted;

    if (habit.isCompleted) {
        habit.lastCompletedDate = today;

        if (!habit.completedDates.includes(today)) {
            habit.completedDates.push(today);
        }
    } else {
        habit.lastCompletedDate = null;

        habit.completedDates = habit.completedDates.filter(date => date !== today);
    }

    localStorage.setItem("habits", JSON.stringify(habits));

    renderHabits();
    renderStats();
}

// Filter
filterBar.addEventListener("click", (e) => {
    e.stopPropagation();

    let target = e.target.closest("button");

    if (!target) return;

    currentFilter = target.dataset.action;

    renderHabits();

    filterBar.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
});

// Reset completed status on a new day
function resetHabits() {
    let today = getToday();

    habits.forEach(habit => {
        if (habit.lastCompletedDate !== today) {
            habit.isCompleted = false;
        }

        if (!Array.isArray(habit.completedDates)) {
            habit.completedDates = [];
        }
    });

    localStorage.setItem("habits", JSON.stringify(habits));
}

// Calculate streak
function renderStreak(habit) {
    let dates = habit.completedDates || [];
    let today = new Date();

    if (!dates.includes(getToday())) {
        today.setDate(today.getDate() - 1);
    }

    let count = 0;

    while (true) {
        let currentDate = today.toLocaleDateString("en-CA");

        if (!dates.includes(currentDate)) {
            break;
        }

        count++;

        today.setDate(today.getDate() - 1);
    }

    return count;
}


// Initial load
resetHabits();
renderHabits();
renderStats();
renderGraph()