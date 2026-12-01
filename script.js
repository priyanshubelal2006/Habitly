let toggle = document.getElementById("theme-toggle");
let setDate = document.getElementById("date");
let habitInput = document.getElementById("habit-input");
let AddHabitBtn = document.getElementById("add-habit-btn");
let habitsList = document.getElementById("habits-list");
let habitForm = document.getElementById("habit-form");

let habits = [
    {
        id: Date.now(),
        name: "GYM 1 hour"
    }
]

toggle.addEventListener("click", (e) => {
    e.stopPropagation();
    document.documentElement.classList.toggle("dark")
    console.log(document.documentElement.classList);
})

let fullDate = new Date().toLocaleDateString("en-Ca", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});

setDate.textContent = fullDate

habitForm.addEventListener("submit", (e) => {
    e.preventDefault();
    let habit = habitInput.value

    if (!habit) {
        return;
    }

    let newHabit = {
        id: Date.now(),
        name: habit
    }
    habitInput.value = ""
    console.log(habits);
    habits.push(newHabit)
    addHabit(newHabit)
})

function renderHabits() {
    habitsList.innerHTML = "";
    habits.forEach(habit => {
        addHabit(habit);
    })
}

function addHabit(habit) {
    let div = document.createElement("div");
    div.className = "group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/80 backdrop-blur-md shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200"
    div.dataset.id = habit.id

    div.innerHTML = `   <div class="flex items-center gap-3.5" >
                        <span
                            class="w-11 h-11 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center text-xl shrink-0">
                            💧
                        </span>

                        <div>
                            <h3
                                class="text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-500 transition-colors">
                                ${habit.name}
                            </h3>
                            <div
                                class="flex items-center gap-3 mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                                <span class="flex items-center gap-1 text-amber-500 font-semibold">
                                    <i class="ph-bold ph-fire"></i>
                                    12 day streak
                                </span>
                            </div>
                        </div>
                    </div>

                    <div
                        class="flex items-center justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                        <button type="button" title="remove" data-action="remove" data-id=${habit.id}
                            class="p-2.5 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors">
                            <i class="ph-bold ph-trash text-base" data-action="remove"></i>
                        </button>
                        <button type="button" data-action="isCompleted"
                            class="px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold text-xs sm:text-sm hover:bg-emerald-500 hover:text-white active:scale-95 transition-all duration-200 flex items-center gap-1.5">
                            <i class="ph-bold ph-check"></i>
                            Done today
                        </button>
                    </div>`
    habitsList.append(div)
}


habitsList.addEventListener("click", e => {
    let btn = e.target.closest("button");
    let target = btn?.dataset.action;
    let id = btn?.dataset.id
    if (target === "remove") {
        removeHabit(id)
    }
})

function removeHabit(id) {
    habits = habits.filter(habit => {
        return habit.id !== Number(id)
    })
    renderHabits()
    console.log(habits);
}

renderHabits()

