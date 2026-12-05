const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "../data/store.json");

function readStore() {
  const rawData = fs.readFileSync(dataPath, "utf-8");
  return JSON.parse(rawData);
}

function writeStore(data) {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), "utf-8");
}

exports.getAllTasks = (req, res) => {
  try {
    const store = readStore();
    let tasks = store.tasks || [];

    if (req.query.completed !== undefined) {
      const isCompleted = req.query.completed === "true";
      tasks = tasks.filter((task) => task.completed === isCompleted);
    }

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "حدث خطأ أثناء جلب المهام",
    });
  }
};

exports.createTask = (req, res) => {
  try {
    const { title, priority = "medium" } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "عنوان المهمة مطلوب",
      });
    }

    const allowedPriorities = ["low", "medium", "high"];
    const safePriority = allowedPriorities.includes(priority)
      ? priority
      : "medium";

    const store = readStore();
    store.tasks = store.tasks || [];

    const newTask = {
      id: Date.now().toString(),
      title: title.trim(),
      priority: safePriority,
      completed: false,
      createdAt: new Date().toISOString().split("T")[0],
    };

    store.tasks.unshift(newTask);
    writeStore(store);

    res.status(201).json({
      success: true,
      message: "تمت إضافة المهمة بنجاح",
      data: newTask,
    });
  } catch (error) {
    console.error("CREAT TASK ERROR :",error);
    res.status(500).json({
      success: false,
      message: "حدث خطأ أثناء إضافة المهمة",
    });
  }
};

exports.toggleTask = (req, res) => {
  try {
    const { id } = req.params;
    const store = readStore();
    const task = (store.tasks || []).find((item) => item.id === id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "المهمة غير موجودة",
      });
    }

    task.completed = !task.completed;
    writeStore(store);

    res.status(200).json({
      success: true,
      message: "تم تحديث حالة المهمة بنجاح",
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "حدث خطأ أثناء تحديث حالة المهمة",
    });
  }
};

exports.deleteTask = (req, res) => {
  try {
    const { id } = req.params;
    const store = readStore();
    const tasks = store.tasks || [];

    const exists = tasks.some((item) => item.id === id);
    if (!exists) {
      return res.status(404).json({
        success: false,
        message: "المهمة غير موجودة",
      });
    }

    store.tasks = tasks.filter((item) => item.id !== id);
    writeStore(store);

    res.status(200).json({
      success: true,
      message: "تم حذف المهمة بنجاح",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "حدث خطأ أثناء حذف المهمة",
    });
  }
};