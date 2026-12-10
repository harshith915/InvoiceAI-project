# INVOICE AI – updated academic prototype (10 Dec 2026)

## Run
1. Extract this project folder and open it in VS Code.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set a valid MongoDB Atlas `MONGODB_URI`.
4. Terminal 1: `npm run server`
5. Terminal 2: `npm run dev`
6. Open `http://localhost:5173`.

## Updated in this version
- Removed the Payments page from navigation and scope.
- Changed the workspace branding to generic Business Workspace.
- Added Monthly Purchase, Supplier-wise Purchase, GST Tax Summary and Invoice Discrepancy report cards.
- Added Print / Save PDF through the browser print dialog.
- Added Excel-compatible CSV export.
- Added sample report data preview.
- Added `server/services/invoiceExtractionSpec.js` as a structured-output schema and prompt starter.
- Added `docs/SQL_JOINS_DEMO.sql` with INNER JOIN and LEFT JOIN examples.
- Added `docs/CONCEPT_IMPLEMENTATION_MAP.md` with accurate status and code locations.

## Honest limitations
- AI schema/prompt file is a starter only; no live LLM call is connected.
- File upload saves document and metadata; OCR and invoice extraction are not connected.
- Current persistence is MongoDB/Mongoose. SQL JOINs are a separate SQL learning example, not integrated.
- Report downloads use sample data. CSV opens in Excel; PDF uses Print > Save as PDF.
- Authentication, RAG, streaming, function calling, SQL ORM and deployment remain future work.
- Do not upload confidential supplier invoices to this academic prototype.
