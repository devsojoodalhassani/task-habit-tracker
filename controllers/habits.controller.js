const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "../data/store.json");

function readStore() {
  const rawData = fs.readFileSync(dataPath, "utf-8");
  const parsed = JSON.parse(rawData);
  return {
    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
    habits: Array.isArray(parsed.habits) ? parsed.habits : [],
  };
}

function writeStore(store) {
  fs.writeFileSync(dataPath, JSON.stringify(store, null, 2), "utf-8");
}

function getTodayDate() {
  return new Date().toISOString().split("T")[0];
}

exports.getAllHabits = (req, res) => {
  try {
    const store = readStore();
    return res.status(200).json({
      success: true,
      count: store.habits.length,
      data: store.habits,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "حدث خطأ أثناء جلب العادات",
    });
  }
};

exports.createHabit = (req, res) => {
  try {
    const body = req.body || {};
    const title = typeof body.title === "string" ? body.title.trim() : "";

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "اسم العادة مطلوب",
      });
    }

    const store = readStore();
    const newHabit = {
      id: Date.now().toString(),
      title,
      streak: 0,
      lastCompletedDate: null,
    };

    store.habits.unshift(newHabit);
    writeStore(store);

    return res.status(201).json({
      success: true,
      message: "تمت إضافة العادة بنجاح",
      data: newHabit,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "حدث خطأ أثناء إضافة العادة",
    });
  }
};

exports.completeHabitToday = (req, res) => {
  try {
    const { id } = req.params;
    const store = readStore();
    const habit = store.habits.find((item) => item.id === id);

    if (!habit) {
      return res.status(404).json({
        success: false,
        message: "العادة غير موجودة",
      });
    }

    const today = getTodayDate();
    if (habit.lastCompletedDate === today) {
      return res.status(200).json({
        success: true,
        alreadyDoneToday: true,
        message: "تم تسجيل هذه العادة اليوم بالفعل",
        data: habit,
      });
    }

    habit.streak = (Number(habit.streak) || 0) + 1;
    habit.lastCompletedDate = today;
    writeStore(store);

    return res.status(200).json({
      success: true,
      alreadyDoneToday: false,
      message: "أحسنتِ! تم زيادة عدّاد العادة",
      data: habit,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "حدث خطأ أثناء تحديث العادة",
    });
  }
};

exports.deleteHabit = (req, res) => {
  try {
    const { id } = req.params;
    const store = readStore();
    const exists = store.habits.some((item) => item.id === id);

    if (!exists) {
      return res.status(404).json({
        success: false,
        message: "العادة غير موجودة",
      });
    }

    store.habits = store.habits.filter((item) => item.id !== id);
    writeStore(store);

    return res.status(200).json({
      success: true,
      message: "تم حذف العادة بنجاح",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "حدث خطأ أثناء حذف العادة",
    });
  }
};