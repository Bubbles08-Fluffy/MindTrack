// STORAGE
const USERS_KEY = "mindtrack_users";
const SESSION_KEY = "mindtrack_current_user";
const ENTRIES_KEY = "mindtrack_entries";

// PAGE CHECK
const currentPage = window.location.pathname.split("/").pop() || "home.html";

// LOGIN PAGE ELEMENTS
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginMsg = document.getElementById("loginMsg");

// DASHBOARD ELEMENTS
const moodInput = document.getElementById("mood");
const textInput = document.getElementById("text");
const entryMsg = document.getElementById("entryMsg");
const moodChip = document.getElementById("moodChip");
const listEl = document.getElementById("list");
const countLabel = document.getElementById("countLabel");
const quoteText = document.getElementById("quoteText");
const quoteAuthor = document.getElementById("quoteAuthor");

// HISTORY ELEMENTS
const searchInput = document.getElementById("searchInput");
const filterMood = document.getElementById("filterMood");
const historyListEl = document.getElementById("historyList");

// SHARED ELEMENTS
const navAuthLink = document.getElementById("navAuthLink");
const navLogoutBtn = document.getElementById("navLogoutBtn");
const heroAuthBtn = document.getElementById("heroAuthBtn");
const userLabel = document.getElementById("userLabel");

// REGEX VALIDATION
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;

// CLASS
class Entry {
  constructor(email, mood, text) {
    this.id = Date.now();
    this.email = email;
    this.mood = mood;
    this.text = text;
    this.dateCreated = new Date().toISOString();
    this.dateUpdated = new Date().toISOString();
  }
}

// USER STORAGE
function loadUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getCurrentUser() {
  return localStorage.getItem(SESSION_KEY) || "";
}

function setCurrentUser(email) {
  localStorage.setItem(SESSION_KEY, email);
}

function clearCurrentUser() {
  localStorage.removeItem(SESSION_KEY);
}

// ENTRY STORAGE
function loadEntries() {
  return JSON.parse(localStorage.getItem(ENTRIES_KEY) || "[]");
}

function saveEntries(entries) {
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
}

// SHARED UI LOGIC
function updateNavState() {
  const currentUser = getCurrentUser();

  if (navAuthLink) {
    navAuthLink.textContent = currentUser ? "Dashboard" : "Login";
    navAuthLink.href = currentUser ? "dashboard.html" : "login.html";
  }

  if (heroAuthBtn) {
    heroAuthBtn.textContent = currentUser ? "Go to Dashboard" : "Start Journaling";
    heroAuthBtn.href = currentUser ? "dashboard.html" : "login.html";
  }

  if (navLogoutBtn) {
    navLogoutBtn.style.display = currentUser ? "inline-flex" : "none";
    navLogoutBtn.onclick = logout;
  }

  if (userLabel) {
    userLabel.textContent = currentUser ? `Signed in as ${currentUser}` : "Private mood tracking saved on your device";
  }
}

// LOGIN LOGIC
function signUp() {
  loginMsg.textContent = "";

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value.trim();

  if (!email || !password) {
    loginMsg.textContent = "Please fill in all fields.";
    return;
  }

  if (!emailRegex.test(email)) {
    loginMsg.textContent = "Enter a valid email address.";
    return;
  }

  if (!passwordRegex.test(password)) {
    loginMsg.textContent = "Password must be at least 6 characters and include 1 letter and 1 number.";
    return;
  }

  const users = loadUsers();
  const exists = users.some(user => user.email === email);

  if (exists) {
    loginMsg.textContent = "That account already exists.";
    return;
  }

  users.push({
    email: email,
    password: password
  });

  saveUsers(users);
  loginMsg.textContent = "Account created. Please log in.";
  emailInput.value = "";
  passwordInput.value = "";
}

function login() {
  loginMsg.textContent = "";

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value.trim();

  if (!email || !password) {
    loginMsg.textContent = "Please fill in all fields.";
    return;
  }

  if (!emailRegex.test(email)) {
    loginMsg.textContent = "Enter a valid email address.";
    return;
  }

  const users = loadUsers();
  const match = users.find(user => user.email === email && user.password === password);

  if (!match) {
    loginMsg.textContent = "Invalid email or password.";
    return;
  }

  setCurrentUser(email);
  window.location.href = "dashboard.html";
}

function logout() {
  clearCurrentUser();
  window.location.href = "home.html";
}

// API REQUIREMENT
async function loadQuote() {
  if (!quoteText || !quoteAuthor) {
    return;
  }

  quoteText.textContent = "Loading daily encouragement...";
  quoteAuthor.textContent = "";

  try {
    const response = await fetch("https://dummyjson.com/quotes/random");

    if (!response.ok) {
      throw new Error("Quote request failed.");
    }

    const data = await response.json();
    quoteText.textContent = `“${data.quote}”`;
    quoteAuthor.textContent = `— ${data.author}`;
  } catch (error) {
    quoteText.textContent = "Take a breath. Write one honest sentence and let that be enough for today.";
    quoteAuthor.textContent = "— MindTrack fallback message";
  }
}

// DASHBOARD LOGIC
function saveEntry() {
  entryMsg.textContent = "";

  const mood = Number(moodInput.value);
  const text = textInput.value.trim();
  const currentUser = getCurrentUser();

  if (!currentUser) {
    entryMsg.textContent = "You must be logged in.";
    return;
  }

  if (!text) {
    entryMsg.textContent = "Write something first.";
    return;
  }

  if (text.length < 5) {
    entryMsg.textContent = "Entry must be at least 5 characters.";
    return;
  }

  if (mood < 1 || mood > 10) {
    entryMsg.textContent = "Mood must be 1-10.";
    return;
  }

  const entries = loadEntries();
  const newEntry = new Entry(currentUser, mood, text);

  entries.unshift(newEntry);
  saveEntries(entries);

  entryMsg.style.color = "#15653f";
  entryMsg.textContent = "Entry saved successfully.";

  textInput.value = "";
  moodInput.value = 5;
  updateMoodChip();
  renderEntries();
}

function renderEntries() {
  if (!listEl || !countLabel) {
    return;
  }

  const currentUser = getCurrentUser();
  const entries = loadEntries().filter(entry => entry.email === currentUser);

  countLabel.textContent = `${entries.length} total`;

  if (entries.length === 0) {
    listEl.innerHTML = "<p>No entries yet.</p>";
    return;
  }

  listEl.innerHTML = entries.slice(0, 5).map(entry => `
    <div class="entry">
      <small>${formatDate(entry.dateCreated)} | Mood: ${entry.mood}</small>
      <div class="entryText">${escapeHtml(entry.text)}</div>
    </div>
  `).join("");
}

function updateMoodChip() {
  if (!moodChip || !moodInput) {
    return;
  }

  const mood = Number(moodInput.value || 5);
  moodChip.textContent = emojiForMood(mood);
}

function emojiForMood(mood) {
  if (mood <= 2) return "😞";
  if (mood <= 4) return "😕";
  if (mood <= 6) return "🙂";
  if (mood <= 8) return "😊";
  return "😁";
}

// HISTORY LOGIC
function renderHistory() {
  if (!historyListEl || !searchInput || !filterMood) {
    return;
  }

  const currentUser = getCurrentUser();
  const searchValue = searchInput.value.trim().toLowerCase();
  const selectedMood = filterMood.value;

  let entries = loadEntries().filter(entry => entry.email === currentUser);

  if (searchValue) {
    entries = entries.filter(entry =>
      entry.text.toLowerCase().includes(searchValue)
    );
  }

  if (selectedMood) {
    entries = entries.filter(entry =>
      String(entry.mood) === selectedMood
    );
  }

  if (entries.length === 0) {
    historyListEl.innerHTML = "<p>No matching entries found.</p>";
    return;
  }

  historyListEl.innerHTML = entries.map(entry => `
    <div class="entry">
      <div class="entryTop">
        <div>
          <strong>${formatDateLong(entry.dateCreated)}</strong>
        </div>
        <div class="entryMood">Mood: ${entry.mood}</div>
      </div>

      <div class="entryText">${escapeHtml(entry.text)}</div>

      <div class="entryButtons">
        <button class="ghost" onclick="editEntry(${entry.id})">Edit</button>
        <button class="ghost" onclick="deleteEntry(${entry.id})">Delete</button>
      </div>
    </div>
  `).join("");
}

function editEntry(id) {
  const entries = loadEntries();
  const entry = entries.find(item => item.id === id);

  if (!entry) {
    return;
  }

  const newText = prompt("Edit your entry:", entry.text);

  if (newText === null) {
    return;
  }

  const cleanText = newText.trim();

  if (!cleanText || cleanText.length < 5) {
    return;
  }

  entry.text = cleanText;
  entry.dateUpdated = new Date().toISOString();

  saveEntries(entries);
  renderHistory();
}

function deleteEntry(id) {
  const confirmDelete = confirm("Delete this entry?");

  if (!confirmDelete) {
    return;
  }

  const updatedEntries = loadEntries().filter(entry => entry.id !== id);
  saveEntries(updatedEntries);
  renderHistory();
}

// HELPERS
function formatDate(dateString) {
  return new Date(dateString).toLocaleString();
}

function formatDateLong(dateString) {
  return new Date(dateString).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, function(char) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#039;"
    }[char];
  });
}

// PAGE STARTUP
updateNavState();

if (currentPage === "login.html") {
  if (document.getElementById("loginBtn")) {
    document.getElementById("loginBtn").onclick = login;
  }

  if (document.getElementById("signupBtn")) {
    document.getElementById("signupBtn").onclick = signUp;
  }
}

if (currentPage === "dashboard.html") {
  if (!getCurrentUser()) {
    window.location.href = "login.html";
  }

  if (document.getElementById("logoutBtn")) {
    document.getElementById("logoutBtn").onclick = logout;
  }

  if (document.getElementById("historyBtn")) {
    document.getElementById("historyBtn").onclick = function() {
      window.location.href = "history.html";
    };
  }

  if (document.getElementById("saveBtn")) {
    document.getElementById("saveBtn").onclick = saveEntry;
  }

  if (moodInput) {
    moodInput.addEventListener("input", updateMoodChip);
    updateMoodChip();
  }

  loadQuote();
  renderEntries();
}

if (currentPage === "history.html") {
  if (!getCurrentUser()) {
    window.location.href = "login.html";
  }

  if (document.getElementById("backBtn")) {
    document.getElementById("backBtn").onclick = function() {
      window.location.href = "dashboard.html";
    };
  }

  if (searchInput) {
    searchInput.oninput = renderHistory;
  }

  if (filterMood) {
    filterMood.onchange = renderHistory;
  }

  renderHistory();
}
