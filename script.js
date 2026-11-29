let taskFormEl = document.getElementById("taskForm");
let taskTitleEl = document.getElementById("taskTitle");
let subjectEl = document.getElementById("subject");
let taskDateEl = document.getElementById("taskDate");
let taskTimeEl = document.getElementById("taskTime");

let taskListEl = document.getElementById("taskList");

let totalTasksEl = document.getElementById("totalTasks");
let pendingTasksEl = document.getElementById("pendingTasks");
let completedTasksEl = document.getElementById("completedTasks");

let themeToggleEl = document.getElementById("themeToggle");
let currentDateEl = document.getElementById("currentDate");
let allFilterEl = document.getElementById("allFilter");
let pendingFilterEl = document.getElementById("pendingFilter");
let completedFilterEl = document.getElementById("completedFilter");

// Store tasks in local storage
let tasks = JSON.parse(localStorage.getItem("studyTasks")) || [];

let currentFilter = "all";

// Display current date
let today = new Date();

currentDateEl.textContent = today.toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
});

// Save tasks
function saveTasks() {
    localStorage.setItem("studyTasks", JSON.stringify(tasks));
}

// Update statistics
function updateStatistics() {
    let completedCount = 0;
    let pendingCount = 0;

    for (let eachTask of tasks) {
        if (eachTask.completed === true) {
            completedCount = completedCount + 1;
        } else {
            pendingCount = pendingCount + 1;
        }
    }

    totalTasksEl.textContent = tasks.length;
    completedTasksEl.textContent = completedCount;
    pendingTasksEl.textContent = pendingCount;
}

// Display tasks
function displayTasks() {
    taskListEl.innerHTML = "";

    let filteredTasks = [];

    for (let eachTask of tasks) {
        if (currentFilter === "all") {
            filteredTasks.push(eachTask);
        } else if (currentFilter === "completed" && eachTask.completed === true) {
            filteredTasks.push(eachTask);
        } else if (currentFilter === "pending" && eachTask.completed === false) {
            filteredTasks.push(eachTask);
        }
    }

    if (filteredTasks.length === 0) {
        taskListEl.innerHTML = `
            <p class="text-center text-muted py-4">
                No tasks found. Add a new task!
            </p>
        `;
    }

    for (let eachTask of filteredTasks) {
        let taskStatus = "";

        if (eachTask.completed === true) {
            taskStatus = "completed";
        }

        let buttonIcon = "bi-check-lg";
        let buttonLabel = "Mark as completed";

        if (eachTask.completed === true) {
            buttonIcon = "bi-arrow-counterclockwise";
            buttonLabel = "Mark as pending";
        }

        taskListEl.innerHTML += `
            <div class="task-card ${taskStatus}" data-id="${eachTask.id}">
                <div class="task-details">
                    <h5>${escapeHTML(eachTask.title)}</h5>
                    <p>${escapeHTML(eachTask.subject)}</p>

                    <small>
                        <i class="bi bi-calendar"></i> ${escapeHTML(eachTask.date)}
                        &nbsp;
                        <i class="bi bi-clock"></i> ${escapeHTML(eachTask.time)}
                    </small>
                </div>

                <div class="task-actions">
                    <button
                        class="btn btn-sm btn-success"
                        data-action="toggle"
                        aria-label="${buttonLabel}">
                        <i class="bi ${buttonIcon}"></i>
                    </button>

                    <button
                        class="btn btn-sm btn-danger"
                        data-action="delete"
                        aria-label="Delete task">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    updateStatistics();
}

// Escape HTML special characters
function escapeHTML(value) {
    let element = document.createElement("div");
    element.textContent = value;
    return element.innerHTML;
}

// Add a new task
taskFormEl.addEventListener("submit", function(event) {
    event.preventDefault();

    let newTask = {
        id: Date.now().toString(),
        title: taskTitleEl.value.trim(),
        subject: subjectEl.value,
        date: taskDateEl.value,
        time: taskTimeEl.value,
        completed: false
    };

    if (newTask.title === "") {
        taskTitleEl.focus();
        return;
    }

    tasks.push(newTask);

    saveTasks();
    displayTasks();

    taskFormEl.reset();
});

// Delete and complete tasks
taskListEl.addEventListener("click", function(event) {
    let clickedButton = event.target.closest("button[data-action]");

    if (clickedButton === null) {
        return;
    }

    let taskCardEl = clickedButton.closest(".task-card");

    if (taskCardEl === null) {
        return;
    }

    let taskId = taskCardEl.dataset.id;
    let action = clickedButton.dataset.action;

    if (action === "delete") {
        let updatedTasks = [];

        for (let eachTask of tasks) {
            if (eachTask.id !== taskId) {
                updatedTasks.push(eachTask);
            }
        }

        tasks = updatedTasks;
    }

    if (action === "toggle") {
        for (let eachTask of tasks) {
            if (eachTask.id === taskId) {
                eachTask.completed = !eachTask.completed;
            }
        }
    }

    saveTasks();
    displayTasks();
});

// Filter tasks
function setFilter(filter) {
    currentFilter = filter;

    let filters = [
        { key: "all", el: document.getElementById("allFilter") },
        { key: "pending", el: document.getElementById("pendingFilter") },
        { key: "completed", el: document.getElementById("completedFilter") }
    ];

    for (let item of filters) {
        let isSelected = item.key === filter;

        item.el.classList.toggle("active", isSelected);
        item.el.classList.toggle("btn-primary", isSelected);
        item.el.classList.toggle("btn-outline-primary", !isSelected);
    }

    displayTasks();
}

document.getElementById("allFilter").addEventListener("click", function() {
    setFilter("all");
});

document.getElementById("pendingFilter").addEventListener("click", function() {
    setFilter("pending");
});

document.getElementById("completedFilter").addEventListener("click", function() {
    setFilter("completed");
});

// Dark and light mode
function updateThemeButton(isDark) {
    if (isDark) {
        themeToggleEl.innerHTML = '<i class="bi bi-sun-fill"></i>';
    } else {
        themeToggleEl.innerHTML = '<i class="bi bi-moon-fill"></i>';
    }
}

// Load saved theme
let savedTheme = localStorage.getItem("studyTheme");

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    updateThemeButton(true);
} else {
    document.body.classList.remove("dark-mode");
    updateThemeButton(false);
}

// Change theme
themeToggleEl.addEventListener("click", function() {
    document.body.classList.toggle("dark-mode");

    let isDark = document.body.classList.contains("dark-mode");

    if (isDark) {
        localStorage.setItem("studyTheme", "dark");
    } else {
        localStorage.setItem("studyTheme", "light");
    }

    updateThemeButton(isDark);
});

// Initial display
displayTasks();
setFilter("all");
