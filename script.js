let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function addTask() {
    const name = document.getElementById("taskName").value.trim();
    const category = document.getElementById("taskCategory").value;
    const date = document.getElementById("taskDate").value;

    if (!name || !date) {
        alert("Please enter task name and deadline!");
        return;
    }

    const selectedDate = new Date(date + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
        alert("Please select a future date!");
        return;
    }

    tasks.push({
        id: Date.now(),
        name,
        category,
        date,
        completed: false
    });

    saveTasks();
    displayTasks();

    document.getElementById("taskName").value = "";
    document.getElementById("taskDate").value = "";
}

function getDays(date) {
    const deadline = new Date(date + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return Math.ceil((deadline - today) / 86400000);
}

function displayTasks() {
    const list = document.getElementById("taskList");
    const search = document.getElementById("searchTask").value.toLowerCase();
    const filter = document.getElementById("taskFilter").value;

    list.innerHTML = "";

    let filteredTasks = tasks.filter(task => {
        const overdue = !task.completed && getDays(task.date) < 0;

        const matchesSearch = task.name.toLowerCase().includes(search);

        const matchesFilter =
            filter === "All" ||
            (filter === "Completed" && task.completed) ||
            (filter === "Pending" && !task.completed && !overdue) ||
            (filter === "Overdue" && overdue);

        return matchesSearch && matchesFilter;
    });

    filteredTasks.forEach(task => {
        const days = getDays(task.date);
        const overdue = !task.completed && days < 0;

        let priority = overdue
            ? "🔴 Overdue"
            : days <= 1
            ? "🔴 High Priority"
            : days <= 3
            ? "🟠 Medium Priority"
            : "🟢 Low Priority";

        const item = document.createElement("div");
        item.className = "task-item";

        const details = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = task.name;

        if (task.completed) title.classList.add("completed");

        const info = document.createElement("p");
        info.textContent =
            `${task.category} | ${task.date} | ${task.completed ? "Completed" : priority}`;

        if (overdue) info.classList.add("overdue");

        details.append(title, info);

        const actions = document.createElement("div");

        const completeBtn = document.createElement("button");
        completeBtn.textContent = task.completed ? "Undo" : "Complete";
        completeBtn.onclick = () => toggleTask(task.id);

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.onclick = () => deleteTask(task.id);

        actions.append(completeBtn, deleteBtn);
        item.append(details, actions);
        list.appendChild(item);
    });

    updateDashboard();
}

function updateDashboard() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = tasks.filter(task => !task.completed).length;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("progressFill").style.width = percentage + "%";
    document.getElementById("progressText").textContent =
        percentage + "% Completed";
}

function toggleTask(id) {
    tasks = tasks.map(task =>
        task.id === id
            ? { ...task, completed: !task.completed }
            : task
    );

    saveTasks();
    displayTasks();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    displayTasks();
}

displayTasks();