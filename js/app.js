// ###################### DOM Elements##########################
const taskTitleInput = document.getElementById('taskTitle');
const addBtn = document.getElementById('addBtn');
const tasksList = document.getElementById('tasksList');
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const importFile = document.getElementById('importFile');
const clearBtn = document.getElementById('clearBtn');
const searchInput = document.getElementById('search');
const filterSelect = document.getElementById('filter');

const STORAGE_KEY = 'todo_tasks_backup';

//####################### Tasks state ########################### 
let tasks = []; 
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2,8);
}
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
function loadTasks() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;
  try {
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) tasks = arr;
  } catch (e) {
    console.error('Error reading tasks from storage', e);
  }
}
function render() {
  const q = searchInput.value.trim().toLowerCase();
  const filter = filterSelect.value;

  const shown = tasks
    .filter(t => {
      if (q && !t.title.toLowerCase().includes(q)) return false;
      if (filter === 'active') return !t.completed;
      if (filter === 'completed') return t.completed;
      return true;
    })
    .sort((a,b) => b.createdAt - a.createdAt);
  tasksList.innerHTML = '';
  if (shown.length === 0) {
    tasksList.innerHTML = `<div class="empty">No tasks found</div>`;
    return;
  }
  shown.forEach(t => {
    const el = document.createElement('div');
    el.className = 'task';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!t.completed;
    checkbox.addEventListener('change', () => toggleComplete(t.id));
    const title = document.createElement('div');
    title.className = 'title' + (t.completed ? ' completed' : '');
    title.textContent = t.title;
    const meta = document.createElement('div');
    meta.className = 'meta';
    const dt = new Date(t.createdAt);
    meta.innerHTML = `<small style="color:#6b7280">${dt.toLocaleString()}</small>`;

    const actions = document.createElement('div');
    actions.style.display = 'flex';
    actions.style.gap = '6px';
    actions.style.alignItems = 'center';

    const delBtn = document.createElement('button');
    delBtn.className = 'delete';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', () => deleteTask(t.id));

    el.appendChild(checkbox);
    const center = document.createElement('div');
    center.style.flex = '1';
    center.appendChild(title);
    center.appendChild(meta);
    el.appendChild(center);
    actions.appendChild(delBtn);
    el.appendChild(actions);

    tasksList.appendChild(el);
  });
}

//############################# Task operations #########################
function addTask(title) {
  const trimmed = title.trim();
  if (!trimmed) return;
  const task = {
    id: uid(),
    title: trimmed,
    completed: false,
    createdAt: Date.now()
  };
  tasks.push(task);
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render();
}

function toggleComplete(id) {
  const t = tasks.find(x => x.id === id);
  if (!t) return;
  t.completed = !t.completed;
  saveTasks();
  render();
}

// ########################### Backup functions #######################################
function exportTasks() {
  const blob = new Blob([JSON.stringify(tasks, null, 2)], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'tasks-backup.json';
  a.click();
  URL.revokeObjectURL(url);
}

function handleImportFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!Array.isArray(parsed)) throw new Error('Invalid file format');
      const ok = parsed.every(it => it && typeof it.title === 'string' && it.createdAt);
      if (!ok) throw new Error('Unexpected file structure');
      tasks = parsed;
      saveTasks();
      render();
      alert('Backup imported successfully!');
    } catch (err) {
      alert('Import failed: ' + err.message);
    }
  };
  reader.readAsText(file);
}

function clearAll() {
  if (!confirm('Are you sure you want to delete all tasks?')) return;
  tasks = [];
  saveTasks();
  render();
}

// ########################### Event bindings ##############################
addBtn.addEventListener('click', () => {
  addTask(taskTitleInput.value);
  taskTitleInput.value = '';
  taskTitleInput.focus();
});

taskTitleInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    addTask(taskTitleInput.value);
    taskTitleInput.value = '';
  }
});

exportBtn.addEventListener('click', exportTasks);

importBtn.addEventListener('click', () => importFile.click());
importFile.addEventListener('change', (e) => {
  const file = e.target.files[0];
  handleImportFile(file);
  importFile.value = '';
});

clearBtn.addEventListener('click', clearAll);

searchInput.addEventListener('input', render);
filterSelect.addEventListener('change', render);


loadTasks();
render();
