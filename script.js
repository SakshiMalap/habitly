// ===== Habitly: Week 2 =====

const STORAGE_KEY = 'habitly-habits';
const QUOTE_URL = 'https://dummyjson.com/quotes/random';
const EMOJIS = ['💧', '📚', '🏃', '🧘', '💻', '😴', '🍎', '✍️', '🎵', '🧹'];

const FALLBACK_QUOTES = [
  { quote: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', author: 'Will Durant' },
  { quote: 'Small steps every day add up to big results.', author: 'Unknown' },
  { quote: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { quote: 'Motivation gets you going, but habit keeps you going.', author: 'Jim Ryun' },
  { quote: 'You do not rise to the level of your goals. You fall to the level of your systems.', author: 'James Clear' }
];

// ---------- State ----------
let habits = loadHabits();
let selectedEmoji = EMOJIS[0];

// ---------- DOM ----------
const habitsEl = document.getElementById('habits');
const inputEl = document.getElementById('habit-input');
const addBtn = document.getElementById('add-btn');
const messageEl = document.getElementById('message');
const emojiPickerEl = document.getElementById('emoji-picker');
const statDone = document.getElementById('stat-done');
const statTotal = document.getElementById('stat-total');
const statPercent = document.getElementById('stat-percent');

// ---------- Helpers ----------
function getToday() {
  // en-CA gives YYYY-MM-DD in local time (toISOString would use UTC)
  return new Date().toLocaleDateString('en-CA');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function isDoneToday(habit) {
  return habit.completedDates.includes(getToday());
}

// ---------- Storage ----------
function loadHabits() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(data)) return [];
    return data
      .filter((h) => h && typeof h.name === 'string')
      .map((h) => ({
        id: h.id,
        name: h.name,
        emoji: h.emoji || '⭐',
        completedDates: Array.isArray(h.completedDates) ? h.completedDates : []
      }));
  } catch (error) {
    console.error('Could not load habits:', error);
    return [];
  }
}

function saveHabits() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  } catch (error) {
    console.error('Could not save habits:', error);
  }
}

// ---------- Rendering ----------
function createHabitCard(habit) {
  const done = isDoneToday(habit);
  return `
    <article class="card habit ${done ? 'is-done' : ''}" data-id="${habit.id}">
      <span class="emoji" aria-hidden="true">${escapeHtml(habit.emoji)}</span>
      <h3 class="habit-name">${escapeHtml(habit.name)}</h3>
      <p class="streak">${done ? '✅ Done today' : '⏳ Not done yet'}</p>
      <div class="habit-actions">
        <button type="button" class="btn-complete ${done ? 'done' : ''}" data-action="complete" aria-pressed="${done}">
          ${done ? '✓ Done' : 'Complete'}
        </button>
        <button type="button" class="btn-delete" data-action="delete" aria-label="Delete ${escapeHtml(habit.name)}">🗑️</button>
      </div>
    </article>`;
}

function createEmptyState() {
  return `
    <div class="card empty">
      <span class="emoji" aria-hidden="true">🌱</span>
      <h3>No habits yet</h3>
      <p>Add your first habit above and start building a streak today.</p>
    </div>`;
}

function renderSummary() {
  const total = habits.length;
  const done = habits.filter(isDoneToday).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  statDone.textContent = `${done}/${total}`;
  statTotal.textContent = total;
  statPercent.textContent = `${percent}%`;
}

function render() {
  habitsEl.innerHTML = habits.length
    ? habits.map(createHabitCard).join('')
    : createEmptyState();
  renderSummary();
}

function renderEmojiPicker() {
  emojiPickerEl.innerHTML = EMOJIS.map(
    (emoji) => `
      <button type="button" class="emoji-option" data-emoji="${emoji}"
        aria-pressed="${emoji === selectedEmoji}" aria-label="Emoji ${emoji}">${emoji}</button>`
  ).join('');
}

function showMessage(text, type) {
  messageEl.textContent = text;
  messageEl.className = `message ${type || ''}`;
}

// ---------- Actions ----------
function addHabit() {
  const name = inputEl.value.trim();

  if (!name) {
    showMessage('Please type a habit name first 🙂', 'error');
    inputEl.focus();
    return;
  }
  const duplicate = habits.some((h) => h.name.toLowerCase() === name.toLowerCase());
  if (duplicate) {
    showMessage(`You already have a habit called "${name}".`, 'error');
    inputEl.focus();
    return;
  }

  habits.push({ id: Date.now(), name, emoji: selectedEmoji, completedDates: [] });
  saveHabits();
  render();
  inputEl.value = '';
  inputEl.focus();
  showMessage('Habit added! 🎉', 'success');
}

function toggleComplete(id) {
  const habit = habits.find((h) => h.id === id);
  if (!habit) return;
  const today = getToday();
  habit.completedDates = isDoneToday(habit)
    ? habit.completedDates.filter((date) => date !== today)
    : [...habit.completedDates, today];
  saveHabits();
  render();
}

function deleteHabit(id) {
  const habit = habits.find((h) => h.id === id);
  if (!habit) return;
  if (!confirm(`Delete "${habit.name}"? This cannot be undone.`)) return;
  habits = habits.filter((h) => h.id !== id);
  saveHabits();
  render();
}

// ---------- Events ----------
addBtn.addEventListener('click', addHabit);

inputEl.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') addHabit();
});

inputEl.addEventListener('input', () => showMessage(''));

emojiPickerEl.addEventListener('click', (event) => {
  const button = event.target.closest('[data-emoji]');
  if (!button) return;
  selectedEmoji = button.dataset.emoji;
  renderEmojiPicker();
});

habitsEl.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const id = Number(button.closest('.habit').dataset.id);
  if (button.dataset.action === 'complete') toggleComplete(id);
  if (button.dataset.action === 'delete') deleteHabit(id);
});

// ---------- Daily quote ----------
function showQuote(quote, author) {
  document.getElementById('quote-text').textContent = `“${quote}”`;
  document.getElementById('quote-author').textContent = `— ${author}`;
}

async function loadQuote() {
  document.getElementById('quote-text').textContent = 'Loading...';
  document.getElementById('quote-author').textContent = '';
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const response = await fetch(QUOTE_URL, { signal: controller.signal });
    clearTimeout(timer);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    showQuote(data.quote, data.author);
  } catch (error) {
    console.error('Quote failed, using fallback:', error);
    const fallback = FALLBACK_QUOTES[Math.floor(Math.random() * FALLBACK_QUOTES.length)];
    showQuote(fallback.quote, fallback.author);
  }
}

// ---------- Start ----------
document.getElementById('today-date').textContent = new Date().toLocaleDateString('en-IN', {
  weekday: 'long',
  day: 'numeric',
  month: 'long'
});
renderEmojiPicker();
render();
loadQuote();
