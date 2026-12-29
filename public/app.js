const booksContainer = document.querySelector("#books");
const searchInput = document.querySelector("#searchInput");
const categorySelect = document.querySelector("#categorySelect");
const chatForm = document.querySelector("#chatForm");
const chatInput = document.querySelector("#chatInput");
const chatMessages = document.querySelector("#chatMessages");

let books = [];

function normalize(text) {
  return String(text || "").toLowerCase();
}

function createBookCard(book) {
  const chapters = book.chapters
    .map((chapter) => `<li>Chapter ${chapter.number}: ${chapter.title}</li>`)
    .join("");

  return `
    <article class="book-card">
      <div class="meta">
        <span class="pill">${book.category}</span>
        <span class="pill">${book.level}</span>
        <span class="pill">${book.year}</span>
      </div>
      <h3>${book.title}</h3>
      <p class="summary">${book.summary}</p>
      <p><strong>Author:</strong> ${book.author}</p>
      <p class="location">${book.location}</p>
      <ol class="chapter-list">${chapters}</ol>
    </article>
  `;
}

function renderBooks() {
  const searchTerm = normalize(searchInput.value);
  const selectedCategory = categorySelect.value;

  const filteredBooks = books.filter((book) => {
    const searchableText = normalize([
      book.title,
      book.author,
      book.category,
      book.summary,
      book.location,
      book.chapters.map((chapter) => chapter.title).join(" ")
    ].join(" "));

    const matchesSearch = searchableText.includes(searchTerm);
    const matchesCategory =
      selectedCategory === "all" || book.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  if (!filteredBooks.length) {
    booksContainer.innerHTML = `<p class="empty">No books found. Try another keyword.</p>`;
    return;
  }

  booksContainer.innerHTML = filteredBooks.map(createBookCard).join("");
}

function renderCategories() {
  const categories = [...new Set(books.map((book) => book.category))].sort();
  for (const category of categories) {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categorySelect.appendChild(option);
  }
}

function addMessage(text, sender) {
  const message = document.createElement("p");
  message.className = sender === "user" ? "user-message" : "bot-message";
  message.textContent = text;
  chatMessages.appendChild(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function askBot(question) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ question })
  });

  const result = await response.json();
  return result.message;
}

async function loadBooks() {
  const response = await fetch("/api/books");
  books = await response.json();
  renderCategories();
  renderBooks();
}

searchInput.addEventListener("input", renderBooks);
categorySelect.addEventListener("change", renderBooks);

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const question = chatInput.value.trim();
  if (!question) return;

  addMessage(question, "user");
  chatInput.value = "";

  try {
    const answer = await askBot(question);
    addMessage(answer, "bot");
  } catch (error) {
    addMessage("The bot is not available right now. Please try again.", "bot");
  }
});

loadBooks();
