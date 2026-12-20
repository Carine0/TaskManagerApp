import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import api from "../api/axios";
import type { Task } from "../types";

export default function Dashboard() {
  const navigate = useNavigate();

  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/signin");
  };

  const handleError = (err: unknown) => {
    if (isAxiosError(err)) {
      if (err.response?.status === 401) {
        handleLogout();
        return;
      }
      setError(err.response?.data?.message || "Something went wrong");
    } else {
      setError("Something went wrong");
    }
  };

  const loadTasks = async () => {
    try {
      const res = await api.get<Task[]>("/tasks");
      setTasks(res.data);
    } catch (err) {
      handleError(err);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/signin");
      return;
    }
    loadTasks();
  }, []);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (title.trim() === "") return;

    try {
      if (editingId !== null) {
        const res = await api.put<Task>(`/tasks/${editingId}`, {
          title,
          description,
        });
        setTasks(tasks.map((t) => (t.id === editingId ? res.data : t)));
      } else {
        const res = await api.post<Task>("/tasks", { title, description });
        setTasks([...tasks, res.data]);
      }
      resetForm();
    } catch (err) {
      handleError(err);
    }
  };

  const startEdit = (task: Task) => {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description);
  };

  const toggleTask = async (task: Task) => {
    setError("");
    try {
      const res = await api.put<Task>(`/tasks/${task.id}`, {
        completed: !task.completed,
      });
      setTasks(tasks.map((t) => (t.id === task.id ? res.data : t)));
    } catch (err) {
      handleError(err);
    }
  };

  const deleteTask = async (id: number) => {
    setError("");
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(tasks.filter((t) => t.id !== id));
      if (editingId === id) resetForm();
    } catch (err) {
      handleError(err);
    }
  };

  return (
    <Box sx={{ maxWidth: 600, mx: "auto", mt: 6, px: 2 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Typography variant="h5">
          Welcome, {user ? user.fullName : "User"}!
        </Typography>
        <Button variant="outlined" onClick={handleLogout}>
          Logout
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 2, mb: 3 }}>
        <form onSubmit={handleSubmit}>
          <TextField
            label="Task title"
            fullWidth
            size="small"
            sx={{ mb: 1 }}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <TextField
            label="Description"
            fullWidth
            size="small"
            sx={{ mb: 1 }}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <Button type="submit" variant="contained">
            {editingId !== null ? "Save Changes" : "Add Task"}
          </Button>

          {editingId !== null && (
            <Button sx={{ ml: 1 }} onClick={resetForm}>
              Cancel
            </Button>
          )}
        </form>
      </Paper>

      {tasks.length === 0 && (
        <Typography color="text.secondary">
          No tasks yet. Add your first one above.
        </Typography>
      )}

      {tasks.map((task) => (
        <Paper
          key={task.id}
          sx={{ p: 2, mb: 2, display: "flex", alignItems: "center" }}
        >
          <Checkbox
            checked={task.completed}
            onChange={() => toggleTask(task)}
          />
          <Box sx={{ flexGrow: 1 }}>
            <Typography
              sx={{ textDecoration: task.completed ? "line-through" : "none" }}
            >
              {task.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {task.description}
            </Typography>
          </Box>
          <Button onClick={() => startEdit(task)}>Edit</Button>
          <Button color="error" onClick={() => deleteTask(task.id)}>
            Delete
          </Button>
        </Paper>
      ))}
    </Box>
  );
}