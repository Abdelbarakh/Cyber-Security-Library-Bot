const express = require("express");
const path = require("path");
const books = require("./data/books.json");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function normalize(text) {
  return String(text || "").toLowerCase().trim();
}

function getSearchWords(question) {
  const stopWords = new Set([
    "the",
    "and",
    "for",
    "with",
    "where",
    "which",
    "what",
    "book",
    "books",
    "chapter",
    "chapters",
    "about",
    "explain",
    "explains",
    "have",
    "something",
    "find"
  ]);

  return normalize(question)
    .split(/\s+/)
    .map((word) => word.replace(/[^a-z0-9]/g, ""))
    .filter((word) => word.length > 2 && !stopWords.has(word));
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function getTokens(question) {
  return normalize(question)
    .split(/\s+/)
    .map((word) => word.replace(/[^a-z0-9]/g, ""))
    .filter(Boolean);
}

function isOnlyGreeting(question) {
  const greetingWords = new Set([
    "hi",
    "hello",
    "hey",
    "hallo",
    "servus",
    "moin",
    "salam",
    "slm",
    "bonjour",
    "guten",
    "morgen",
    "tag",
    "abend"
  ]);

  const tokens = getTokens(question);
  return tokens.length > 0 && tokens.every((token) => greetingWords.has(token));
}

function isThanks(question) {
  const tokens = getTokens(question);
  return tokens.some((token) =>
    ["thanks", "thank", "danke", "merci", "chokran", "shukran"].includes(token)
  );
}

function isHelpQuestion(question) {
  const q = normalize(question);
  return [
    "help",
    "hilfe",
    "what can you do",
    "how can you help",
    "examples",
    "example"
  ].some((phrase) => q.includes(phrase));
}

function isLibraryOverviewQuestion(question) {
  const q = normalize(question);
  return [
    "library",
    "maktaba",
    "books",
    "ktoba",
    "categories",
    "what do you have",
    "show me",
    "available"
  ].some((phrase) => q.includes(phrase));
}

function getLibraryOverview() {
  const categories = [...new Set(books.map((book) => book.category))].join(", ");
  const titles = books.map((book) => book.title).join(", ");

  return randomItem([
    `This library has ${books.length} cyber security books. Categories: ${categories}.`,
    `I can search ${books.length} books for you. The main topics are: ${categories}.`,
    `Available books are: ${titles}. You can ask me about a title, chapter or topic.`
  ]);
}

function scoreBook(book, question) {
  const q = normalize(question);
  let score = 0;

  const bookText = normalize([
    book.title,
    book.author,
    book.category,
    book.level,
    book.location,
    book.summary
  ].join(" "));

  if (bookText.includes(q)) score += 5;

  const words = getSearchWords(q);
  for (const word of words) {
    if (bookText.includes(word)) score += 2;
  }

  for (const chapter of book.chapters) {
    const chapterText = normalize([
      chapter.title,
      chapter.description,
      chapter.keywords.join(" ")
    ].join(" "));

    if (chapterText.includes(q)) score += 6;
    for (const word of words) {
      if (chapterText.includes(word)) score += 3;
    }
  }

  return score;
}

function findBestAnswer(question) {
  if (isOnlyGreeting(question)) {
    return {
      type: "small_talk",
      message: randomItem([
        "Hi! Ask me about a book, chapter or cyber security topic.",
        "Hallo! I can help you find books and chapters in this library.",
        "Servus! Try asking: Where is the firewall chapter?",
        "Moin! I am ready. You can ask me about OWASP, Linux, cloud or incident response."
      ])
    };
  }

  if (isThanks(question)) {
    return {
      type: "small_talk",
      message: randomItem([
        "You are welcome.",
        "Gerne. Ask me another library question anytime.",
        "No problem. I can search another topic for you."
      ])
    };
  }

  if (isHelpQuestion(question)) {
    return {
      type: "help",
      message: randomItem([
        "You can ask me about a book, a chapter or a topic. Example: Where is the firewall chapter?",
        "Try questions like: Which book explains OWASP? Where can I find Linux permissions?",
        "I search the library data and tell you the book location, category and matching chapters."
      ])
    };
  }

  if (isLibraryOverviewQuestion(question)) {
    return {
      type: "overview",
      message: getLibraryOverview()
    };
  }

  const ranked = books
    .map((book) => ({ book, score: scoreBook(book, question) }))
    .sort((a, b) => b.score - a.score);

  const best = ranked[0];
  if (!best || best.score === 0) {
    return {
      type: "not_found",
      message: randomItem([
        "I did not find an exact match. Try words like firewall, Linux, OWASP, cloud, incident, ticket or forensics.",
        "I am not sure about that one. Ask me with a book title, chapter title or cyber security keyword.",
        "That does not look like a library topic yet. Try: Do you have something about incident tickets?",
        "I can only answer from this small library data. Try a topic like cloud, firewall, Linux or OWASP."
      ])
    };
  }

  const q = normalize(question);
  const searchWords = getSearchWords(q);
  const matchingChapters = best.book.chapters.filter((chapter) => {
    const text = normalize([
      chapter.title,
      chapter.description,
      chapter.keywords.join(" ")
    ].join(" "));
    return searchWords.some((word) => text.includes(word));
  });

  const chapterText = matchingChapters.length
    ? matchingChapters
        .map((chapter) => `Chapter ${chapter.number}: ${chapter.title} - ${chapter.description}`)
        .join(" ")
    : `Relevant chapters: ${best.book.chapters.map((chapter) => chapter.title).join(", ")}.`;

  const answers = [
    `You can find this in ${best.book.title}, located in ${best.book.location}. Category: ${best.book.category}. ${chapterText}`,
    `I found a good match: ${best.book.title}. It is in ${best.book.location}. The category is ${best.book.category}. ${chapterText}`,
    `This topic belongs mainly to ${best.book.title}. You will find the book in ${best.book.location}. ${chapterText}`,
    `Check ${best.book.title} in ${best.book.location}. It is a ${best.book.category} book. ${chapterText}`
  ];

  return {
    type: "found",
    book: best.book,
    message: randomItem(answers)
  };
}

app.get("/api/books", (req, res) => {
  res.json(books);
});

app.post("/api/chat", (req, res) => {
  const question = req.body.question;

  if (!question || !question.trim()) {
    return res.status(400).json({
      message: "Please write a question about a book, chapter or topic."
    });
  }

  res.json(findBestAnswer(question));
});

app.listen(port, () => {
  console.log(`Library bot is running at http://localhost:${port}`);
});
