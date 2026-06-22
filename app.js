(function () {
  const STORAGE_KEY = 'todos';

  const todoInput = document.getElementById('todoInput');
  const addBtn = document.getElementById('addBtn');
  const todoList = document.getElementById('todoList');
  const emptyState = document.getElementById('emptyState');
  const footerBar = document.getElementById('footerBar');
  const itemCount = document.getElementById('itemCount');
  const clearCompletedBtn = document.getElementById('clearCompleted');
  const filterBtns = document.querySelectorAll('.filter-btn');

  let todos = [];
  let currentFilter = 'all';

  function loadTodos() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      todos = stored ? JSON.parse(stored) : [];
    } catch {
      todos = [];
    }
  }

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function getFilteredTodos() {
    if (currentFilter === 'active') return todos.filter(t => !t.completed);
    if (currentFilter === 'completed') return todos.filter(t => t.completed);
    return todos;
  }

  function render() {
    const filtered = getFilteredTodos();
    todoList.innerHTML = '';

    if (todos.length === 0) {
      emptyState.classList.remove('d-none');
      emptyState.innerHTML = '<i class="bi bi-check2-circle fs-1"></i><p class="mt-2 mb-0">Nothing here yet. Add a task above!</p>';
      footerBar.classList.add('d-none');
      return;
    }

    if (filtered.length === 0) {
      emptyState.classList.remove('d-none');
      emptyState.innerHTML = `<i class="bi bi-info-circle fs-1"></i><p class="mt-2 mb-0">No ${currentFilter} tasks.</p>`;
    } else {
      emptyState.classList.add('d-none');
    }

    footerBar.classList.remove('d-none');

    const activeCount = todos.filter(t => !t.completed).length;
    itemCount.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;

    filtered.forEach(todo => {
      const li = document.createElement('li');
      li.className = 'todo-item list-group-item bg-transparent border-0 px-0';
      if (todo.completed) li.classList.add('completed');

      li.innerHTML = `
        <input type="checkbox" class="todo-check form-check-input m-0" ${todo.completed ? 'checked' : ''}>
        <span class="todo-text">${escapeHtml(todo.text)}</span>
        <button class="delete-btn" title="Delete task"><i class="bi bi-x-lg"></i></button>
      `;

      const checkbox = li.querySelector('.todo-check');
      checkbox.addEventListener('change', () => {
        todo.completed = checkbox.checked;
        li.classList.toggle('completed', todo.completed);
        saveTodos();
        render();
      });

      li.querySelector('.delete-btn').addEventListener('click', () => {
        todos = todos.filter(t => t !== todo);
        saveTodos();
        render();
      });

      todoList.appendChild(li);
    });
  }

  function addTodo() {
    const text = todoInput.value.trim();
    if (!text) return;

    todos.push({ id: Date.now(), text, completed: false });
    saveTodos();
    todoInput.value = '';
    render();
    todoInput.focus();
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  addBtn.addEventListener('click', addTodo);
  todoInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') addTodo();
  });

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      render();
    });
  });

  clearCompletedBtn.addEventListener('click', () => {
    todos = todos.filter(t => !t.completed);
    saveTodos();
    render();
  });

  loadTodos();
  render();
})();
