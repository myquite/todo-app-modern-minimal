(function () {
  "use strict";

  // DOM Elements
  var form = document.getElementById("todo-form");
  var input = document.getElementById("todo-input");
  var inputError = document.getElementById("input-error");
  var addBtn = document.getElementById("add-btn");
  var list = document.getElementById("todo-list");
  var emptyState = document.getElementById("empty-state");
  var emptyMessage = emptyState.querySelector("p");
  var progress = document.getElementById("progress");
  var clearBtn = document.getElementById("clear-completed");
  var filters = document.querySelectorAll(".filter");
  var toast = document.getElementById("toast");
  var toastMessage = document.getElementById("toast-message");
  var undoBtn = document.getElementById("undo-btn");
  var announcer = document.getElementById("announcer");

  // State
  var currentFilter = "all";
  var undoData = null;
  var undoTimeout = null;

  // LocalStorage Helpers
  function getTodos() {
    try {
      return JSON.parse(localStorage.getItem("todos") || "[]");
    } catch (e) {
      return [];
    }
  }

  function saveTodos(todos) {
    try {
      localStorage.setItem("todos", JSON.stringify(todos));
    } catch (e) {}
  }

  // Screen Reader Announcements
  function announce(message) {
    announcer.textContent = "";
    requestAnimationFrame(function() {
      announcer.textContent = message;
    });
  }

  // UI Updates
  function updateProgress() {
    var todos = getTodos();
    var total = todos.length;
    var completed = todos.filter(function(t) { return t.done; }).length;

    if (total === 0) {
      progress.textContent = "";
    } else {
      progress.textContent = completed + " of " + total + " completed";
    }
  }

  function updateClearButton() {
    var todos = getTodos();
    var hasCompleted = todos.some(function(t) { return t.done; });
    clearBtn.hidden = !hasCompleted;
  }

  function updateEmptyState() {
    var todos = getTodos();
    var filtered = getFilteredTodos(todos);

    if (filtered.length > 0) {
      emptyState.hidden = true;
      return;
    }

    emptyState.hidden = false;

    if (todos.length === 0) {
      emptyMessage.textContent = "No todos yet\u2014add one above!";
    } else if (currentFilter === "active") {
      emptyMessage.textContent = "No active todos!";
    } else if (currentFilter === "completed") {
      emptyMessage.textContent = "No completed todos!";
    }
  }

  function getFilteredTodos(todos) {
    if (currentFilter === "active") {
      return todos.filter(function(t) { return !t.done; });
    }
    if (currentFilter === "completed") {
      return todos.filter(function(t) { return t.done; });
    }
    return todos;
  }

  // Render Todo List
  function render(highlightId) {
    var todos = getTodos();
    var filtered = getFilteredTodos(todos);

    list.innerHTML = "";

    filtered.forEach(function(todo) {
      var li = document.createElement("li");
      if (todo.done) li.classList.add("done");
      if (todo.id === highlightId) li.classList.add("highlight");

      // Checkbox
      var checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = todo.done;
      checkbox.setAttribute("aria-checked", String(todo.done));
      checkbox.setAttribute("aria-label", "Mark " + todo.text + " as " + (todo.done ? "incomplete" : "complete"));
      checkbox.addEventListener("change", function() {
        toggleTodo(todo.id);
      });

      // Text span
      var span = document.createElement("span");
      span.className = "todo-text";
      span.textContent = todo.text;
      span.addEventListener("dblclick", function() {
        startEdit(todo.id, li, span);
      });

      // Actions container
      var actions = document.createElement("div");
      actions.className = "actions";

      // Edit button
      var editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "edit-btn";
      editBtn.textContent = "Edit";
      editBtn.setAttribute("aria-label", "Edit " + todo.text);
      editBtn.addEventListener("click", function() {
        startEdit(todo.id, li, span);
      });

      // Delete button
      var deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "delete-btn";
      deleteBtn.textContent = "Delete";
      deleteBtn.setAttribute("aria-label", "Delete " + todo.text);
      deleteBtn.addEventListener("click", function() {
        deleteTodo(todo.id);
      });

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);

      li.appendChild(checkbox);
      li.appendChild(span);
      li.appendChild(actions);
      list.appendChild(li);
    });

    updateProgress();
    updateClearButton();
    updateEmptyState();
  }

  // Todo Operations
  function addTodo(text) {
    var trimmed = text.trim();

    if (!trimmed) {
      inputError.textContent = "Please enter a todo.";
      input.setAttribute("aria-invalid", "true");
      input.focus();
      return false;
    }

    inputError.textContent = "";
    input.removeAttribute("aria-invalid");

    var todos = getTodos();
    var newTodo = {
      id: Date.now(),
      text: trimmed,
      done: false
    };

    todos.push(newTodo);
    saveTodos(todos);
    render(newTodo.id);
    announce("Todo added: " + trimmed);

    return true;
  }

  function toggleTodo(id) {
    var todos = getTodos();
    var todo = todos.find(function(t) { return t.id === id; });

    if (!todo) return;

    todo.done = !todo.done;
    saveTodos(todos);
    render();

    var status = todo.done ? "Marked complete" : "Marked incomplete";
    announce(status + ": " + todo.text);
  }

  function deleteTodo(id) {
    var todos = getTodos();
    var index = todos.findIndex(function(t) { return t.id === id; });

    if (index === -1) return;

    var deleted = todos.splice(index, 1)[0];
    saveTodos(todos);

    // Store for undo
    undoData = { todo: deleted, index: index };

    // Clear previous timeout
    if (undoTimeout) {
      clearTimeout(undoTimeout);
    }

    // Show toast
    toastMessage.textContent = "Todo deleted";
    toast.hidden = false;

    // Auto-hide after 5 seconds
    undoTimeout = setTimeout(function() {
      hideToast();
    }, 5000);

    render();
    announce("Todo deleted: " + deleted.text);

    // Focus management
    var items = list.querySelectorAll("li");
    if (items.length > 0) {
      var focusIndex = Math.min(index, items.length - 1);
      var focusTarget = items[focusIndex].querySelector("input");
      if (focusTarget) focusTarget.focus();
    } else {
      input.focus();
    }
  }

  function undoDelete() {
    if (!undoData) return;

    var todos = getTodos();
    todos.splice(undoData.index, 0, undoData.todo);
    saveTodos(todos);

    hideToast();
    render(undoData.todo.id);
    announce("Restored: " + undoData.todo.text);

    undoData = null;
  }

  function hideToast() {
    toast.hidden = true;
    if (undoTimeout) {
      clearTimeout(undoTimeout);
      undoTimeout = null;
    }
  }

  function startEdit(id, li, span) {
    var todos = getTodos();
    var todo = todos.find(function(t) { return t.id === id; });

    if (!todo) return;

    // Create edit input
    var editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "edit-input";
    editInput.value = todo.text;
    editInput.setAttribute("aria-label", "Edit todo text");

    // Replace span with input
    span.replaceWith(editInput);
    editInput.focus();
    editInput.select();

    // Hide action buttons during edit
    var actionsDiv = li.querySelector(".actions");
    if (actionsDiv) actionsDiv.hidden = true;

    function saveEdit() {
      var newText = editInput.value.trim();

      if (newText && newText !== todo.text) {
        var allTodos = getTodos();
        var t = allTodos.find(function(x) { return x.id === id; });
        if (t) {
          t.text = newText;
          saveTodos(allTodos);
          announce("Todo updated: " + newText);
        }
      }

      render();
    }

    function cancelEdit() {
      editInput.removeEventListener("blur", saveEdit);
      render();
    }

    editInput.addEventListener("blur", saveEdit);

    editInput.addEventListener("keydown", function(e) {
      if (e.key === "Enter") {
        e.preventDefault();
        editInput.blur();
      } else if (e.key === "Escape") {
        cancelEdit();
      }
    });
  }

  function clearCompleted() {
    var todos = getTodos();
    var remaining = todos.filter(function(t) { return !t.done; });
    var clearedCount = todos.length - remaining.length;

    saveTodos(remaining);
    render();
    announce(clearedCount + " completed todo" + (clearedCount === 1 ? "" : "s") + " cleared");
    input.focus();
  }

  // Filter Handling
  function setFilter(filter) {
    currentFilter = filter;

    filters.forEach(function(btn) {
      var isActive = btn.dataset.filter === filter;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    render();
  }

  // Event Listeners
  form.addEventListener("submit", function(e) {
    e.preventDefault();

    if (addTodo(input.value)) {
      input.value = "";
      addBtn.disabled = true;
      input.focus();
    }
  });

  input.addEventListener("input", function() {
    var hasValue = input.value.trim().length > 0;
    addBtn.disabled = !hasValue;

    if (hasValue) {
      inputError.textContent = "";
      input.removeAttribute("aria-invalid");
    }
  });

  filters.forEach(function(btn) {
    btn.addEventListener("click", function() {
      setFilter(btn.dataset.filter);
    });
  });

  clearBtn.addEventListener("click", clearCompleted);
  undoBtn.addEventListener("click", undoDelete);

  // Initialize
  render();
})();
