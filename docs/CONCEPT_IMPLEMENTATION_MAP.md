# INVOICE AI – Concept implementation map (10 December 2026)

This guide distinguishes implemented, partial, conceptual-only and pending work.

| # | Concept | Status | Evidence / location |
|---:|---|---|---|
| 1 | Structured outputs | Partial starter | `server/services/invoiceExtractionSpec.js` – Zod output schema |
| 2 | Streaming responses | Not implemented | Future LLM streaming integration |
| 3 | Prompt engineering | Partial starter | `server/services/invoiceExtractionSpec.js` – extraction prompt |
| 4 | LLM API integration | Not implemented | No live provider call or API key used |
| 5 | Form handling – controlled inputs | Implemented/partial | `src/App.jsx` – controlled document type and search |
| 6 | Filtering, ordering, grouping | Partial | `src/App.jsx` – `useMemo` search filter; API list sorting |
| 7 | Side effects with useEffect | Implemented | `src/App.jsx` – fetch invoices on mount, cleanup guard |
| 8 | State management with useState | Implemented | `src/App.jsx` – page, file, upload, notice and API state |
| 9 | System design basics | Partial | React + Express + MongoDB/Mongoose structure; local connection requires env setup |
| 10 | Request body validation | Implemented | `server/routes/invoices.js` – Zod schemas |
| 11 | Function calling / tool use | Not implemented | Future LLM tool/function calling |
| 12 | React component composition | Implemented | `src/App.jsx` – Metric, PageHeading, InvoiceTable, ReportPreview |
| 13 | Server-side error handling | Implemented | `server/middleware/errorHandler.js` |
| 14 | Async data fetching from API | Implemented/partial | `src/App.jsx` – fetch list/upload then refresh |
| 15 | Responsive layout & styling | Implemented | `src/style.css` – responsive rules |
| 16 | HTTP status codes | Implemented | `server/routes/invoices.js`, `server/index.js`, error middleware |
| 17 | ORM usage (Prisma/Sequelize) | Not implemented | Current data layer is Mongoose, not a SQL ORM |
| 18 | SQL JOINs | Conceptual only | `docs/SQL_JOINS_DEMO.sql` – INNER JOIN and LEFT JOIN |
| 19 | Environment variables and secrets | Partial | `.env.example`, `server/index.js`; copy to `.env`, do not commit secrets |
| 20 | Form validation | Partial/implemented starter | `src/App.jsx` required-file/10MB checks; backend Zod document-type validation |

## Reports in this build
- Reports & Analytics includes Monthly Purchase, Supplier-wise Purchase, GST Tax Summary and Invoice Discrepancy report cards.
- `Print / Save PDF` opens the browser print dialog. Choose **Save as PDF**.
- `Export Excel CSV` downloads CSV files that open in Microsoft Excel.
- Exports use illustrative sample rows, not live database reports.

## Important limits
- Upload endpoint saves the file and metadata; OCR and AI extraction are not connected.
- Current persistence is MongoDB/Mongoose. SQL JOIN is a separate learning example, not integrated into the running app.
- No live LLM API, RAG, authentication, SQL ORM, or production-grade report engine is included.
- Dashboard figures and report rows are illustrative sample data.
