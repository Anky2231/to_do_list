import "./App.css";
import { useState, useEffect } from "react";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [input, setInput] = useState("");
  const [time, setTime] = useState("");
  const [filter, setFilter] = useState("all");
  const [darkMode, setDarkMode] = useState(false);

  // 🔊 Play alarm sound for overdue tasks
  const playSound = () => {
    const audio = new Audio(
      "https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg"
    );
    audio.play();
  };

  // Load saved data from localStorage
  useEffect(() => {
    const savedTasks = localStorage.getItem("tasks");
    const savedTheme = localStorage.getItem("theme");
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedTheme === "dark") setDarkMode(true);
  }, []);

  // Save tasks to localStorage
  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  // Save theme to localStorage
  useEffect(() => {
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  // 🔔 Reminder for overdue tasks
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();

      setTasks((prevTasks) =>
        prevTasks.map((task) => {
          if (
            task.time &&
            new Date(task.time) < now &&
            task.status !== "completed" &&
            !task.alerted
          ) {
            playSound();
            alert(`⏰ Task "${task.text}" is overdue!`);
            return { ...task, alerted: true };
          }
          return task;
        })
      );
    }, 60000); // check every 60 seconds

    return () => clearInterval(interval);
  }, []);

  // Add new task
  const addTask = () => {
    if (!input.trim()) return;
    setTasks([
      ...tasks,
      { id: Date.now(), text: input, status: "pending", time: time || null },
    ]);
    setInput("");
    setTime("");
  };

  // Update task status
  const updateStatus = (id, newStatus) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, status: newStatus } : t)));
  };

  // Delete task
  const deleteTask = (id) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  // Filter tasks
  const filteredTasks =
    filter === "all" ? tasks : tasks.filter((t) => t.status === filter);

  return (
    <div className={`container ${darkMode ? "dark" : ""}`}>
      <div className="header">
        <h1>📝 To-Do List</h1>
        <button
          className="theme-toggle"
          onClick={() => setDarkMode(!darkMode)}
        >
          {darkMode ? "☀️ Day Mode" : "🌙 Night Mode"}
        </button>
      </div>

      {/* Add Task */}
      <div className="input-group">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add a new task..."
        />
        <input
          type="datetime-local"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />
        <button onClick={addTask}>Add</button>
      </div>

      {/* Filters */}
      <div className="filters">
        {["all", "pending", "in-progress", "completed"].map((f) => (
          <button
            key={f}
            className={filter === f ? "active" : ""}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Task List */}
      <ul>
        {filteredTasks.length === 0 && (
          <p className="empty">No tasks to show.</p>
        )}

        {filteredTasks.map((task) => (
          <li
            key={task.id}
            className={`${task.status} ${
              task.time &&
              new Date(task.time) < new Date() &&
              task.status !== "completed"
                ? "overdue"
                : ""
            }`}
          >
            <div className="task-info">
              <span>{task.text}</span>
              {task.time && (
                <small className="task-time">
                  ⏰ {new Date(task.time).toLocaleString()}
                </small>
              )}
            </div>
            <div className="actions">
              <select
                value={task.status}
                onChange={(e) => updateStatus(task.id, e.target.value)}
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In-Progress</option>
                <option value="completed">Completed</option>
              </select>
              <button className="delete-btn" onClick={() => deleteTask(task.id)}>
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
