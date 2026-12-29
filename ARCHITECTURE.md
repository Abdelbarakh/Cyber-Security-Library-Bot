# Architecture
```mermaid
flowchart LR
A[Browser HTML CSS JS] --> B[Express API]
B --> C[Keyword scoring]
C --> D[Local JSON catalog]
B --> D
```
GET /api/books returns the catalog; POST /api/chat accepts a question and returns a matched book or a fallback. No AI model or database is required.
