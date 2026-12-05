const API_URL = "/api/tasks";

const taskForm = document.getElementById("task-form");
const taskTitleInput = document.getElementById("task-title");
const taskPrioritySelect = document.getElementById("task-priority");
const tasksList = document.getElementById("tasks-list");
const filterButtons = document.querySelectorAll(".filter-btn");

let currentFilter = "all";

const priorityLabels = {
  low: "منخفضة",
  medium: "متوسطة",
  high: "عالية",
};

async function loadTasks() {
  try {
    const query =
      currentFilter === "all"
        ? ""
        : "?completed=" + encodeURIComponent(currentFilter);

    const response = await fetch(API_URL + query);
    const result = await response.json();

    if (!response.ok || !result.success) {
      renderEmptyState(result.message || "تعذر تحميل المهام");
      return;
    }

    renderTasks(Array.isArray(result.data) ? result.data : []);
  } catch (error) {
    renderEmptyState("حدث خطأ أثناء الاتصال بالسيرفر: " + error.message);
  }
}

function renderTasks(tasks) {
  tasksList.innerHTML = "";

  if (tasks.length === 0) {
    renderEmptyState("لا توجد مهام لعرضها حالياً.");
    return;
  }

  tasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = task.completed ? "task-item completed" : "task-item";

    const infoDiv = document.createElement("div");
    infoDiv.className = "task-info";

    const titleSpan = document.createElement("span");
    titleSpan.className = "task-title";
    titleSpan.textContent = task.title;

    const badgeSpan = document.createElement("span");
    const safePriority = priorityLabels[task.priority] ? task.priority : "medium";
    badgeSpan.className = "badge " + safePriority;
    badgeSpan.textContent = priorityLabels[safePriority];

    infoDiv.append(titleSpan, badgeSpan);

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "task-actions";

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "btn-toggle";
    toggleBtn.textContent = task.completed ? "إلغاء الإكمال" : "إكمال";
    toggleBtn.addEventListener("click", () => toggleTask(task.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-delete";
    deleteBtn.textContent = "حذف";
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    actionsDiv.append(toggleBtn, deleteBtn);
    li.append(infoDiv, actionsDiv);
    tasksList.appendChild(li);
  });
}

function renderEmptyState(message) {
  tasksList.innerHTML = "";
  const li = document.createElement("li");
  li.className = "empty-state";
  li.textContent = message;
  tasksList.appendChild(li);
}

taskForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const title = taskTitleInput.value.trim();
  const priority = taskPrioritySelect.value;

  if (!title) return;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, priority }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      alert(
        "Status: " +
          response.status +
          " | " +
          (result.message || "تعذر إضافة المهمة")
      );
      return;
    }

    taskTitleInput.value = "";
    taskPrioritySelect.value = "medium";
    await loadTasks();
  } catch (error) {
    alert("حدث خطأ أثناء إضافة المهمة: " + error.message);
  }
});

async function toggleTask(id) {
  try {
    const response = await fetch(API_URL + "/" + id + "/toggle", {
      method: "PATCH",
    });

    const result = await response.json();
    if (response.ok && result.success) {
      await loadTasks();
    }
  } catch (error) {
    alert("حدث خطأ أثناء تحديث حالة المهمة: " + error.message);
  }
}

async function deleteTask(id) {
  try {
    const response = await fetch(API_URL + "/" + id, {
      method: "DELETE",
    });
    const result = await response.json();
    if (response.ok && result.success) {
      await loadTasks();
    }
  } catch (error) {
    alert("حدث خطأ أثناء حذف المهمة: " + error.message);
  }
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    loadTasks();
  });
});

loadTasks();
const HABITS_API_URL = "/api/habits";

const habitForm = document.getElementById("habit-form");
const habitTitleInput = document.getElementById("habit-title");
const habitsList = document.getElementById("habits-list");

function getTodayStr() {
  return new Date().toISOString().split("T")[0];
}

async function loadHabits() {
  if (!habitsList) return;

  try {
    const response = await fetch(HABITS_API_URL);
    const result = await response.json();

    if (!response.ok || !result.success) {
      habitsList.innerHTML = '<li class="empty-state">تعذر تحميل العادات</li>';
      return;
    }

    renderHabits(Array.isArray(result.data) ? result.data : []);
  } catch (error) {
    habitsList.innerHTML =
      '<li class="empty-state">خطأ في تحميل العادات: ' + error.message + "</li>";
  }
}

function renderHabits(habits) {
  habitsList.innerHTML = "";

  if (habits.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.className = "empty-state";
    emptyLi.textContent = "لا توجد عادات مضافة حالياً.";
    habitsList.appendChild(emptyLi);
    return;
  }

  const today = getTodayStr();

  habits.forEach((habit) => {
    const li = document.createElement("li");
    li.className = "task-item";

    const infoDiv = document.createElement("div");
    infoDiv.className = "task-info";

    const titleSpan = document.createElement("span");
    titleSpan.className = "task-title";
    titleSpan.textContent = habit.title;

    const streakSpan = document.createElement("span");
    streakSpan.className = "streak-badge";
    streakSpan.textContent = "سلسلة الإنجاز: " + (habit.streak || 0) + " يوم";

    infoDiv.append(titleSpan, streakSpan);

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "task-actions";

    const doneBtn = document.createElement("button");
    doneBtn.type = "button";
    doneBtn.className = "btn-toggle";
    const isDoneToday = habit.lastCompletedDate === today;
    doneBtn.textContent = isDoneToday ? "تم اليوم" : "إنجاز اليوم";
    doneBtn.disabled = isDoneToday;
    doneBtn.addEventListener("click", () => completeHabit(habit.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-delete";
    deleteBtn.textContent = "حذف";
    deleteBtn.addEventListener("click", () => deleteHabit(habit.id));

    actionsDiv.append(doneBtn, deleteBtn);
    li.append(infoDiv, actionsDiv);
    habitsList.appendChild(li);
  });
}

if (habitForm) {
  habitForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const title = habitTitleInput.value.trim();
    if (!title) return;

    try {
      const response = await fetch(HABITS_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        alert(result.message || "تعذر إضافة العادة");
        return;
      }

      habitTitleInput.value = "";
      await loadHabits();
    } catch (error) {
      alert("حدث خطأ أثناء إضافة العادة: " + error.message);
    }
  });
}

async function completeHabit(id) {
  try {
    const response = await fetch(HABITS_API_URL + "/" + id + "/complete", {
      method: "PATCH",
    });
    const result = await response.json();
    if (response.ok && result.success) {
      await loadHabits();
    }
  } catch (error) {
    alert("حدث خطأ أثناء تحديث العادة: " + error.message);
  }
}

async function deleteHabit(id) {
  try {
    const response = await fetch(HABITS_API_URL + "/" + id, {
      method: "DELETE",
    });
    const result = await response.json();
    if (response.ok && result.success) {
      await loadHabits();
    }
  } catch (error) {
    alert("حدث خطأ أثناء حذف العادة: " + error.message);
  }
}

loadHabits();