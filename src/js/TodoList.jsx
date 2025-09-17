
import React, { useEffect, useState } from "react";

export const TodoList = () => {
  const username = "LeinzRene"; // your API username
  const [todos, setTodos] = useState([]);
  const [todo, setTodo] = useState("");

  // --- Create user (only once) ---
  // useEffect(() => {
  //   const createUser = async () => {
  //     try {
  //       await fetch(`https://playground.4geeks.com/todo/users/LeinzRene`, {
  //         method: "POST",
  //         body: JSON.stringify([]), // empty task list
  //         headers: { "Content-Type": "application/json" },
  //       });
  //       console.log(`User "${username}" is ready.`);
  //     } catch (error) {
  //       console.log("User might already exist.", error);
  //     }
  //   };

  //   createUser();
  // }, []);

  // --- Fetch tasks from server ---
  useEffect(() => {
    const fetchTodos = async () => {
      try {
        const response = await fetch(
          `https://playground.4geeks.com/todo/users/LeinzRene`
        );
        if (!response.ok) throw new Error("Failed to fetch todos");
        const data = await response.json();
        // Add local unique IDs for React
        const todosWithId = await data.todos.map((t) => ({ ...t, id: crypto.randomUUID() }));
        setTodos(todosWithId);
      } catch (error) {
        console.error(error);
      }
    };

    fetchTodos();
  }, []);

  // --- Update server with the full task array ---
  const updateServer = async (updatedTodos) => {
    try {
      const response = await fetch(
        `https://playground.4geeks.com/todo/users/LeinzRene`,
        {
          method: "PUT",
          body: JSON.stringify(updatedTodos.map(({ label, isDone }) => ({ label, isDone }))),
          headers: { "Content-Type": "application/json" },
        }
      );
      if (!response.ok) throw new Error("Failed to update server");
    } catch (error) {
      console.error(error);
    }
  };

  // --- Add task ---
  // const addTask = (e) => {
  //   e.preventDefault();
  //   if (!todo.trim()) return;

  //   const newTask = { id: crypto.randomUUID(), label: todo, isDone: false };
  //   const updatedTodos = [...todos, newTask];

  //   setTodos(updatedTodos);
  //   setTodo("");

  //   updateServer(updatedTodos); // sync with server
  // };
  const addTask = async (e) => {
    e.preventDefault(); // ✅ prevent page reload
  if (!todo.trim()) return;
    console.log("adding task")
  try {
    const response = await fetch(
      `https://playground.4geeks.com/todo/todos/LeinzRene`,
      {
        method: "POST",
        body: JSON.stringify({ label: todo, is_done: false }),
        headers: { "Content-Type": "application/json" },
      }
    );

    if (!response.ok) throw new Error("Failed to create task on server");

    const data = await response.json();
    console.log("Task created on server:", data);
    // return data; // server returns the created task (with its own id)
    setTodos((prev) => [...prev, { ...data, id: crypto.randomUUID(), label: data.label, isDone: data.is_done }]);
    setTodo("");
  } catch (error) {
    console.error(error);
  }
};

  // --- Delete task ---
  // const deleteTask = (id) => {
  //   const updatedTodos = todos.filter((t) => t.id !== id);
  //   setTodos(updatedTodos);
  //   updateServer(updatedTodos); // sync with server
  // };
  const deleteTask = async (taskId) => {
  try {
    const response = await fetch(
      `https://playground.4geeks.com/todo/todos/LeinzRene/${taskId}`,
      {
        method: "DELETE",
      }
    );

    if (!response.ok) throw new Error("Failed to delete task from server");

    console.log(`Task ${taskId} deleted from server`);
  } catch (error) {
    console.error(error);
  }
};

  // --- Toggle completion ---
  const toggleTask = (id) => {
    const updatedTodos = todos.map((t) =>
      t.id === id ? { ...t, isDone: !t.isDone } : t
    );
    setTodos(updatedTodos);
    updateServer(updatedTodos); // sync with server
  };

  return (
    <div className="fluid-container">
      <div className="row">
        <div className="col-2"></div>
        <div className="col-8 text-center">
          <h1 className="header">Daily Tasks</h1>

          <form onSubmit={addTask} className="new-item-form mb-3">
            <input
              type="text"
              placeholder="Type a task"
              value={todo}
              onChange={(e) => setTodo(e.target.value)}
            />
            <button type="submit" className="btn ms-2">
              Add
            </button>
          </form>

          <ul className="list">
            {todos.length === 0 && <p>No tasks</p>}
            {todos?.map((t) => (
              <li key={t.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={t.isDone}
                    onChange={() => toggleTask(t.id)}
                  />
                  {t.label}
                </label>
                <button
                  className="btn btn-danger ms-2"
                  onClick={() => deleteTask(t.id)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="col-2"></div>
      </div>
    </div>
  );
};