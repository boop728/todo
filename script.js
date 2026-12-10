
// ToDoの追加・完了・削除・優先順位・締め切り日の設定
// 保存先は、このブラウザ内のlocalStorageです。
const STORAGE_KEY = 'class-todo-items-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const prioritySelect = document.getElementById('priority-select');
const dueDateInput = document.getElementById('due-date');
const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');

let todos = loadTodos();
render();

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) return;

  todos.push({
    id: crypto.randomUUID(),
    text,
    completed: false,
    priority: prioritySelect.value,
    dueDate: dueDateInput.value
  });

  input.value = '';
  prioritySelect.value = 'medium';
  dueDateInput.value = '';

  saveAndRender();
  input.focus();
});

function loadTodos() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  render();
}

function render() {
  list.replaceChildren();

  // 今日の日付を取得する
  const now = new Date();
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('-');

  for (const todo of todos) {
    const item = document.createElement('li');

    item.className = 'todo-item' +
      (todo.completed ? ' completed' : '');

    // 完了チェック
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = Boolean(todo.completed);
    check.setAttribute('aria-label', todo.text + 'を完了にする');

    check.addEventListener('change', () => {
      todo.completed = check.checked;
      saveAndRender();
    });

    // 優先順位の表示
    const priority = ['high', 'medium', 'low'].includes(todo.priority)
      ? todo.priority
      : 'medium';

    const priorityLabel = document.createElement('span');
    priorityLabel.className = 'priority-badge priority-' + priority;

    const priorityNames = {
      high: '優先度：高',
      medium: '優先度：中',
      low: '優先度：低'
    };

    priorityLabel.textContent = priorityNames[priority];

    // ToDoの内容
    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;

    // 締め切り日の表示
    if (todo.dueDate) {
      const dueDate = document.createElement('span');
      dueDate.className = 'due-date';

      // 日付を YYYY/MM/DD の形式にする
      const formattedDate = todo.dueDate.replace(/-/g, '/');
      dueDate.textContent = '締切：' + formattedDate;

      // 期限を過ぎていて、まだ完了していない場合
      if (todo.dueDate < today && !todo.completed) {
        dueDate.classList.add('overdue');
        dueDate.textContent += '（期限切れ）';
      }

      item.append(check, priorityLabel, text, dueDate);
    } else {
      item.append(check, priorityLabel, text);
    }

    // 削除ボタン
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '削除';
    deleteButton.setAttribute('aria-label', todo.text + 'を削除');

    deleteButton.addEventListener('click', () => {
      todos = todos.filter(item => item.id !== todo.id);
      saveAndRender();
    });

    item.append(deleteButton);
    list.append(item);
  }

  // ToDoがない場合のメッセージ
  emptyMessage.hidden = todos.length > 0;
}
