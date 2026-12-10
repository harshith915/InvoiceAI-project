import React, { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, UploadCloud, ShieldCheck, FileText, ChartNoAxesCombined,
  Search, Bell, CalendarDays, Plus, ArrowUpRight, ArrowDownRight, CheckCircle2,
  AlertTriangle, Clock3, Download, Printer, ChevronRight, Building2, FileCheck2,
  FileSpreadsheet, ReceiptText, SlidersHorizontal, RefreshCw, CircleHelp,
  X, Sparkles, Table2, SearchCheck, ClipboardCheck, Filter, ArrowDownWideNarrow
} from "lucide-react";

// INVOICE AI – frontend-only academic demonstration data.
// No real OCR, LLM, database or server connection is used in this version.
const DEMO_INVOICES = [
  { id: "INV-2048", po: "PO-1008", supplier: "ABC Foods", date: "10 Dec 2026", category: "Ingredients", taxable: 14148, gst: 2547, total: 16695, status: "Verified", note: "All checked fields match" },
  { id: "INV-2047", po: "PO-1007", supplier: "Fresh Dairy", date: "09 Dec 2026", category: "Dairy", taxable: 10678, gst: 1922, total: 12600, status: "Needs review", note: "Invoice date needs review" },
  { id: "INV-2046", po: "PO-1006", supplier: "Prime Packaging", date: "08 Dec 2026", category: "Packaging", taxable: 7119, gst: 1281, total: 8400, status: "Discrepancy", note: "Quantity / unit-price difference" },
  { id: "INV-2045", po: "PO-1005", supplier: "Golden Mills", date: "07 Dec 2026", category: "Ingredients", taxable: 8898, gst: 1602, total: 10500, status: "Verified", note: "All checked fields match" },
  { id: "INV-2044", po: "PO-1004", supplier: "ABC Foods", date: "06 Dec 2026", category: "Ingredients", taxable: 7797, gst: 1403, total: 9200, status: "Verified", note: "All checked fields match" }
];

const DEMO_MONTHS = [
  { month: "Jul", current: 32800, previous: 29200 },
  { month: "Aug", current: 35400, previous: 31800 },
  { month: "Sep", current: 38900, previous: 34100 },
  { month: "Oct", current: 42600, previous: 36700 },
  { month: "Nov", current: 48100, previous: 41900 },
  { month: "Dec", current: 57395, previous: 48650 }
];

const PRICE_HISTORY = [
  { item: "Refined sugar", unit: "kg", y2024: 42, y2025: 46, y2026: 50 },
  { item: "Ghee", unit: "kg", y2024: 460, y2025: 480, y2026: 500 },
  { item: "Milk powder", unit: "kg", y2024: 280, y2025: 290, y2026: 300 },
  { item: "Wheat flour", unit: "kg", y2024: 34, y2025: 37, y2026: 39 }
];

const SAMPLE_PO = {
  poNumber: "PO-1008",
  supplier: "ABC Foods",
  items: [
    { item: "Refined sugar", unit: "kg", orderedQty: 50, poRate: 50 },
    { item: "Ghee", unit: "kg", orderedQty: 20, poRate: 500 },
    { item: "Milk powder", unit: "kg", orderedQty: 10, poRate: 300 }
  ]
};

const SAMPLE_INVOICE = {
  invoiceNumber: "INV-2048",
  invoiceDate: "10 Dec 2026",
  supplier: "ABC Foods",
  items: [
    { item: "Refined sugar", unit: "kg", invoicedQty: 50, invoiceRate: 50 },
    { item: "Ghee", unit: "kg", invoicedQty: 19, invoiceRate: 520 },
    { item: "Milk powder", unit: "kg", invoicedQty: 10, invoiceRate: 300 }
  ]
};

const rupee = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const percentChange = (oldValue, newValue) =>
  oldValue ? `${(((newValue - oldValue) / oldValue) * 100).toFixed(1)}%` : "—";

const safeText = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[ch]));

// Structured output demonstration
function buildStructuredExtraction(po, invoice) {
  return {
    purchaseOrder: {
      number: po.poNumber,
      supplier: po.supplier
    },
    supplierInvoice: {
      number: invoice.invoiceNumber,
      date: invoice.invoiceDate,
      supplier: invoice.supplier
    },
    lineItems: invoice.items.map((line) => ({
      item: line.item,
      unit: line.unit,
      orderedQuantity: po.items.find((p) => p.item === line.item)?.orderedQty ?? null,
      invoicedQuantity: line.invoicedQty,
      poUnitPrice: po.items.find((p) => p.item === line.item)?.poRate ?? null,
      invoiceUnitPrice: line.invoiceRate
    }))
  };
}

// Purchase Order vs Invoice comparison
function compareDocuments(po, invoice) {
  return invoice.items.map((line) => {
    const ordered = po.items.find((item) => item.item === line.item);
    const quantityMatch = ordered?.orderedQty === line.invoicedQty;
    const rateMatch = ordered?.poRate === line.invoiceRate;

    return {
      item: line.item,
      unit: line.unit,
      orderedQty: ordered?.orderedQty ?? "—",
      invoiceQty: line.invoicedQty,
      poRate: ordered?.poRate ?? 0,
      invoiceRate: line.invoiceRate,
      quantityMatch,
      rateMatch,
      match: quantityMatch && rateMatch
    };
  });
}

// Form validation demonstration
function validateDemoInput(values) {
  const errors = {};

  if (!values.poNumber.trim()) {
    errors.poNumber = "Enter a purchase order number.";
  }

  if (!values.invoiceNumber.trim()) {
    errors.invoiceNumber = "Enter an invoice number.";
  }

  if (!values.supplier.trim()) {
    errors.supplier = "Enter the supplier name.";
  }

  return errors;
}

// Simulated asynchronous service
async function runLocalDemoService(values) {
  await new Promise((resolve) => window.setTimeout(resolve, 650));

  const errors = validateDemoInput(values);

  if (Object.keys(errors).length) {
    return { status: 400, data: { errors } };
  }

  return {
    status: 201,
    data: {
      extraction: buildStructuredExtraction(SAMPLE_PO, SAMPLE_INVOICE),
      comparison: compareDocuments(SAMPLE_PO, SAMPLE_INVOICE),
      message: "Sample document extraction and comparison completed."
    }
  };
}

// Report data preparation
function makeReportRows(reportType, invoices) {
  if (reportType === "Monthly Purchase Report") {
    return {
      headers: [
        "Month",
        "Invoice Count",
        "Taxable Amount (INR)",
        "GST (INR)",
        "Total Purchases (INR)"
      ],
      rows: [[
        "December 2026",
        invoices.length,
        invoices.reduce((s, x) => s + x.taxable, 0),
        invoices.reduce((s, x) => s + x.gst, 0),
        invoices.reduce((s, x) => s + x.total, 0)
      ]]
    };
  }

  if (reportType === "Supplier-wise Purchase Report") {
    const grouped = invoices.reduce((acc, row) => {
      acc[row.supplier] ??= {
        count: 0,
        taxable: 0,
        gst: 0,
        total: 0
      };

      acc[row.supplier].count += 1;
      acc[row.supplier].taxable += row.taxable;
      acc[row.supplier].gst += row.gst;
      acc[row.supplier].total += row.total;

      return acc;
    }, {});

    return {
      headers: [
        "Supplier",
        "Invoice Count",
        "Taxable Amount (INR)",
        "GST (INR)",
        "Total Purchases (INR)"
      ],
      rows: Object.entries(grouped).map(([name, v]) => [
        name, v.count, v.taxable, v.gst, v.total
      ])
    };
  }

  if (reportType === "GST Tax Summary") {
    const taxable = invoices.reduce((s, x) => s + x.taxable, 0);
    const gst = invoices.reduce((s, x) => s + x.gst, 0);

    return {
      headers: [
        "Tax Period",
        "Taxable Value (INR)",
        "CGST (INR)",
        "SGST (INR)",
        "IGST (INR)",
        "Total GST (INR)"
      ],
      rows: [[
        "December 2026 – sample",
        taxable,
        Math.round(gst / 2),
        Math.round(gst / 2),
        0,
        gst
      ]]
    };
  }

  if (reportType === "Invoice Discrepancy Report") {
    return {
      headers: [
        "Invoice",
        "PO Number",
        "Supplier",
        "Total (INR)",
        "Status",
        "Review Note"
      ],
      rows: invoices
        .filter((x) => x.status !== "Verified")
        .map((x) => [
          x.id, x.po, x.supplier, x.total, x.status, x.note
        ])
    };
  }

  return {
    headers: [
      "Item",
      "Unit",
      "2024 Unit Price (INR)",
      "2025 Unit Price (INR)",
      "2026 Unit Price (INR)",
      "2025–26 Change"
    ],
    rows: PRICE_HISTORY.map((x) => [
      x.item,
      x.unit,
      x.y2024,
      x.y2025,
      x.y2026,
      percentChange(x.y2025, x.y2026)
    ])
  };
}

// Excel-compatible CSV download
function downloadCsv(filename, report) {
  const csv = [report.headers, ...report.rows]
    .map((row) =>
      row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(",")
    )
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
}

// PDF print / save demonstration
function printReport(title, report) {
  const popup = window.open("", "_blank", "width=1000,height=750");

  if (!popup) return false;

  const head = report.headers
    .map((h) => `<th>${safeText(h)}</th>`)
    .join("");

  const body = report.rows
    .map((row) =>
      `<tr>${row.map((cell) => `<td>${safeText(cell)}</td>`).join("")}</tr>`
    )
    .join("");

  popup.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>${safeText(title)}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 32px;
            color: #20243a;
          }
          h1 { color: #263768; }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 18px;
          }
          th {
            background: #263768;
            color: white;
            text-align: left;
          }
          th, td {
            padding: 12px;
            border: 1px solid #d9deea;
            font-size: 12px;
          }
          tr:nth-child(even) { background: #f7f8fc; }
        </style>
      </head>
      <body>
        <h1>INVOICE AI</h1>
        <p>Business invoice verification and purchase reporting</p>
        <h2>${safeText(title)}</h2>
        <p>Report date: 10 December 2026 · Sample demonstration data only</p>
        <table>
          <thead><tr>${head}</tr></thead>
          <tbody>
            ${body || `<tr><td colspan="${report.headers.length}">No records in this sample report.</td></tr>`}
          </tbody>
        </table>
        <p>Illustrative academic demo data.</p>
        <script>window.onload=()=>window.print()<\/script>
      </body>
    </html>
  `);

  popup.document.close();
  return true;
}

export default function App() {
  const [page, setPage] = useState("Dashboard");
  const [businessName, setBusinessName] = useState("Your Business");
  const [businessDraft, setBusinessDraft] = useState("Your Business");
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [sortNewest, setSortNewest] = useState(true);
  const [notice, setNotice] = useState("");
  const [poFile, setPoFile] = useState(null);
  const [invoiceFile, setInvoiceFile] = useState(null);
  const [form, setForm] = useState({
    poNumber: "PO-1008",
    invoiceNumber: "INV-2048",
    supplier: "ABC Foods"
  });
  const [formErrors, setFormErrors] = useState({});
  const [processing, setProcessing] = useState(false);
  const [verification, setVerification] = useState(null);
  const [selectedReport, setSelectedReport] = useState("Monthly Purchase Report");

  // useEffect + async/await demonstration
  useEffect(() => {
    let active = true;

    (async () => {
      setLoading(true);
      await new Promise((resolve) => window.setTimeout(resolve, 420));

      if (active) setInvoices(DEMO_INVOICES);
      if (active) setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, []);

  // Filtering, sorting and memoization
  const filteredInvoices = useMemo(() => {
    const q = query.trim().toLowerCase();

    return [...invoices]
      .filter((row) =>
        statusFilter === "All statuses" || row.status === statusFilter
      )
      .filter((row) =>
        !q || `${row.id} ${row.po} ${row.supplier} ${row.status}`
          .toLowerCase()
          .includes(q)
      )
      .sort((a, b) =>
        sortNewest
          ? b.id.localeCompare(a.id)
          : a.id.localeCompare(b.id)
      );
  }, [invoices, query, statusFilter, sortNewest]);

  const totalPurchase = invoices.reduce((sum, row) => sum + row.total, 0);
  const totalGst = invoices.reduce((sum, row) => sum + row.gst, 0);
  const reviewCount = invoices.filter((row) => row.status === "Needs review").length;
  const discrepancyCount = invoices.filter((row) => row.status === "Discrepancy").length;

  const go = (next) => {
    setPage(next);
    setNotice("");
  };

  const notify = (text) => setNotice(text);

  const runVerification = async (useSample = false) => {
    const nextForm = useSample
      ? {
          poNumber: SAMPLE_PO.poNumber,
          invoiceNumber: SAMPLE_INVOICE.invoiceNumber,
          supplier: SAMPLE_PO.supplier
        }
      : form;

    if (useSample) setForm(nextForm);

    const errors = validateDemoInput(nextForm);
    setFormErrors(errors);

    if (Object.keys(errors).length) {
      notify("Please correct the highlighted fields before verification.");
      return;
    }

    setProcessing(true);

    try {
      const response = await runLocalDemoService(nextForm);

      if (response.status === 400) {
        setFormErrors(response.data.errors);
        notify("The demo request returned status 400: check the entered details.");
        return;
      }

      if (response.status === 201) {
        setVerification(response.data);
        go("Verification Results");
      } else {
        notify(`Demo service returned status ${response.status}.`);
      }
    } catch (error) {
      notify("The sample verification could not be completed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  const updateForm = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setFormErrors((current) => ({ ...current, [key]: "" }));
  };

  const chooseFile = (setter, file) => {
    if (!file) return;

    const allowed = ["application/pdf", "image/jpeg", "image/png"];

    if (!allowed.includes(file.type)) {
      notify("Please choose a PDF, JPG or PNG file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      notify("File size must be 10 MB or less.");
      return;
    }

    setter(file);

    notify(
      `${file.name} selected. This demo displays sample extracted data; it does not upload or read the file.`
    );
  };

  const reportNames = [
    "Monthly Purchase Report",
    "Supplier-wise Purchase Report",
    "GST Tax Summary",
    "Invoice Discrepancy Report",
    "Year-on-Year Price Comparison"
  ];

  const reportData = makeReportRows(selectedReport, invoices);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">IA</div>
          <div>
            <b>INVOICE <span>AI</span></b>
            <small>VERIFY WITH CLARITY</small>
          </div>
        </div>

        <div className="workspace-switch">
          <div className="workspace-icon"><Building2 size={17}/></div>
          <div>
            <small>BUSINESS WORKSPACE</small>
            <b>{businessName}</b>
          </div>
          <span className="workspace-dot"/>
        </div>

        <div className="nav-caption">WORKSPACE</div>

        <nav className="nav-list">
          {[
            ["Dashboard", LayoutDashboard],
            ["Upload & Verify", UploadCloud],
            ["Verification Results", ShieldCheck],
            ["Verified Invoices", FileText],
            ["Reports & Analytics", ChartNoAxesCombined],
            ["Settings", SlidersHorizontal]
          ].map(([label, Icon]) => (
            <button
              key={label}
              className={`nav-item ${page === label ? "active" : ""}`}
              onClick={() => go(label)}
            >
              <Icon size={18}/>
              <span>{label}</span>
              {label === "Verification Results" && discrepancyCount > 0 &&
                <i className="nav-badge">{discrepancyCount}</i>
              }
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="privacy-card">
            <ShieldCheck size={18}/>
            <b>Focused verification</b>
            <p>Only purchase orders, supplier invoices and reports. No payment or inventory modules.</p>
          </div>
          <div className="profile-row">
            <div className="profile-avatar">{businessName.slice(0, 1).toUpperCase()}</div>
            <div>
              <b>{businessName}</b>
              <small>Demo workspace</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumbs">
            Workspace <span>/</span> <b>{page}</b>
          </div>
          <div className="topbar-actions">
            <div className="date-chip"><CalendarDays size={15}/> 10 Dec 2026</div>
            <button
              className="icon-button"
              title="Notifications"
              onClick={() => notify("You are all caught up.")}
            >
              <Bell size={18}/><i/>
            </button>
            <div className="top-avatar">{businessName.slice(0, 1).toUpperCase()}</div>
          </div>
        </header>

        {notice && (
          <div className="notice-bar">
            <span>{notice}</span>
            <button onClick={() => setNotice("")} aria-label="Dismiss">
              <X size={16}/>
            </button>
          </div>
        )}

        {page === "Dashboard" && (
          <>
            <section className="hero-panel">
              <div className="hero-copy">
                <span className="eyebrow"><i/> INVOICE VERIFICATION WORKSPACE</span>
                <h1>Good morning, {businessName}.</h1>
                <p>Check supplier invoices against your purchase orders, spot differences and prepare clear reports.</p>
                <button className="button-primary" onClick={() => go("Upload & Verify")}>
                  <Plus size={16}/> Start verification
                </button>
              </div>

              <div className="hero-visual">
                <div className="hero-orbit orbit-one"/>
                <div className="hero-orbit orbit-two"/>
                <div className="hero-document">
                  <div className="doc-icon"><FileCheck2 size={21}/></div>
                  <span>PO MATCH SCORE</span>
                  <b>96.4%</b>
                  <small><CheckCircle2 size={13}/> Demo verification view</small>
                  <div className="hero-bars"><i/><i/><i/><i/><i/><i/><i/></div>
                </div>
              </div>
            </section>

            <div className="section-heading">
              <div>
                <h2>Business snapshot</h2>
                <p>Summary of the sample purchase records in this workspace.</p>
              </div>
              <span className="demo-pill">DEMO DATA</span>
            </div>

            <div className="metric-grid">
              <MetricCard label="Purchase total" value={rupee(totalPurchase)} caption="Across sample invoices" icon={ReceiptText} color="purple"/>
              <MetricCard label="Invoices checked" value={String(invoices.length).padStart(2, "0")} caption="Sample invoice records" icon={FileCheck2} color="blue"/>
              <MetricCard label="Need review" value={String(reviewCount).padStart(2, "0")} caption="Manual review required" icon={Clock3} color="amber"/>
              <MetricCard label="Discrepancies" value={String(discrepancyCount).padStart(2, "0")} caption="Quantity or price flags" icon={AlertTriangle} color="rose"/>
            </div>

            <div className="dashboard-grid">
              <section className="panel purchase-chart-panel">
                <PanelHeading title="Monthly purchase trend" subtitle="Current year vs previous period · demo figures"/>
                <div className="chart-legend">
                  <span><i className="legend-current"/> 2026 purchases</span>
                  <span><i className="legend-previous"/> Previous period</span>
                </div>
                <div className="bar-chart">
                  {DEMO_MONTHS.map((row) => {
                    const max = Math.max(...DEMO_MONTHS.map((x) => x.current));
                    return (
                      <div className="bar-column" key={row.month}>
                        <div className="bar-pair">
                          <i className="bar-previous" style={{ height: `${row.previous / max * 100}%` }}/>
                          <i className="bar-current" style={{ height: `${row.current / max * 100}%` }}/>
                        </div>
                        <small>{row.month}</small>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="panel verification-overview">
                <PanelHeading title="Verification overview" subtitle="Status across sample invoices"/>
                <div className="status-summary">
                  <div className="status-ring">
                    <div><b>{invoices.length}</b><small>Invoices</small></div>
                  </div>
                  <div className="status-legend">
                    <p><i className="status-dot verified"/>Verified <b>{invoices.filter((x) => x.status === "Verified").length}</b></p>
                    <p><i className="status-dot review"/>Needs review <b>{reviewCount}</b></p>
                    <p><i className="status-dot discrepancy"/>Discrepancy <b>{discrepancyCount}</b></p>
                  </div>
                </div>
                <button className="button-outline full-width" onClick={() => go("Verified Invoices")}>
                  Open invoice register <ChevronRight size={15}/>
                </button>
              </section>
            </div>

            <div className="section-heading compact">
              <div>
                <h2>Recent invoices</h2>
                <p>Latest sample invoice records.</p>
              </div>
              <button className="text-button" onClick={() => go("Verified Invoices")}>
                View all <ArrowUpRight size={15}/>
              </button>
            </div>

            <InvoiceTable rows={invoices.slice(0, 4)}/>
          </>
        )}

        {page === "Upload & Verify" && (
          <>
            <PageHeading title="Upload & verify" subtitle="Choose a purchase order and its supplier invoice to compare the details."/>
            <div className="upload-layout">
              <section className="panel upload-panel">
                <div className="upload-intro">
                  <div className="upload-symbol"><UploadCloud size={25}/></div>
                  <div>
                    <h2>Documents for comparison</h2>
                    <p>For this presentation demo, the selected files remain on this computer.</p>
                  </div>
                </div>

                <div className="form-grid">
                  <label className="input-field">
                    <span>Purchase order number</span>
                    <input value={form.poNumber} onChange={(e) => updateForm("poNumber", e.target.value)} placeholder="e.g. PO-1008"/>
                    {formErrors.poNumber && <small className="field-error">{formErrors.poNumber}</small>}
                  </label>

                  <label className="input-field">
                    <span>Supplier invoice number</span>
                    <input value={form.invoiceNumber} onChange={(e) => updateForm("invoiceNumber", e.target.value)} placeholder="e.g. INV-2048"/>
                    {formErrors.invoiceNumber && <small className="field-error">{formErrors.invoiceNumber}</small>}
                  </label>

                  <label className="input-field full-field">
                    <span>Supplier / seller name</span>
                    <input value={form.supplier} onChange={(e) => updateForm("supplier", e.target.value)} placeholder="Business or supplier name"/>
                    {formErrors.supplier && <small className="field-error">{formErrors.supplier}</small>}
                  </label>
                </div>

                <div className="file-pickers">
                  <FilePicker
                    title="Purchase Order"
                    subtitle="The items and prices your business ordered"
                    file={poFile}
                    onChange={(file) => chooseFile(setPoFile, file)}
                  />
                  <FilePicker
                    title="Supplier Invoice"
                    subtitle="The items and prices charged by the supplier"
                    file={invoiceFile}
                    onChange={(file) => chooseFile(setInvoiceFile, file)}
                  />
                </div>

                <div className="upload-actions">
                  <button
                    className="button-primary"
                    disabled={processing}
                    onClick={() => runVerification(false)}
                  >
                    {processing
                      ? <><RefreshCw className="spin" size={15}/> Checking…</>
                      : <><ShieldCheck size={16}/> Run sample verification</>
                    }
                  </button>
                  <button className="button-secondary" onClick={() => runVerification(true)}>
                    <Sparkles size={15}/> Load sample documents
                  </button>
                </div>

                <p className="hint-text">
                  Demo note: file selection is visual only. “Load sample documents” runs the built-in example comparison and does not read uploaded files.
                </p>
              </section>

              <aside className="panel process-panel">
                <h3>What INVOICE AI checks</h3>
                <ProcessStep n="01" title="Purchase order" text="Item names, ordered quantities and agreed unit prices."/>
                <ProcessStep n="02" title="Supplier invoice" text="Billed quantities, unit prices, taxable amount and GST."/>
                <ProcessStep n="03" title="Comparison" text="Highlights differences for a person to review."/>

                <div className="prompt-preview">
                  <b><Sparkles size={14}/> Extraction prompt design</b>
                  <p>“Read the purchase order and invoice. Return invoice number, supplier, item, quantity, unit price, taxable value and GST as structured JSON. Use null for missing fields; never guess.”</p>
                  <small>Prompt template demonstration only · No LLM call is made.</small>
                </div>
              </aside>
            </div>
          </>
        )}

        {page === "Verification Results" && (
          <>
            <PageHeading
              title="Verification results"
              subtitle="Compare the ordered details with the supplier invoice and review exceptions."
              action={
                <button className="button-secondary" onClick={() => go("Upload & Verify")}>
                  <RefreshCw size={15}/> New comparison
                </button>
              }
            />

            {verification ? (
              <>
                <div className="result-header">
                  <div className="result-icon"><ShieldCheck size={22}/></div>
                  <div>
                    <b>
                      {verification.comparison.every((x) => x.match)
                        ? "All compared items match"
                        : "Differences found – review required"}
                    </b>
                    <p>{form.poNumber} · {form.invoiceNumber} · {form.supplier}</p>
                  </div>
                  <span className={`status-chip ${verification.comparison.every((x) => x.match) ? "verified" : "discrepancy"}`}>
                    {verification.comparison.every((x) => x.match) ? "Matched" : "Needs review"}
                  </span>
                </div>

                <div className="panel comparison-panel">
                  <PanelHeading title="Purchase order vs supplier invoice" subtitle="Line-item comparison · built-in sample extraction"/>

                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>ITEM</th>
                          <th>PO QTY</th>
                          <th>INVOICE QTY</th>
                          <th>PO RATE</th>
                          <th>INVOICE RATE</th>
                          <th>RESULT</th>
                        </tr>
                      </thead>
                      <tbody>
                        {verification.comparison.map((row) => (
                          <tr key={row.item}>
                            <td><b>{row.item}</b></td>
                            <td>{row.orderedQty} {row.unit}</td>
                            <td>{row.invoiceQty} {row.unit}</td>
                            <td>{rupee(row.poRate)}</td>
                            <td>{rupee(row.invoiceRate)}</td>
                            <td>
                              <span className={`status-chip ${row.match ? "verified" : "discrepancy"}`}>
                                {row.match ? "Match" : "Mismatch"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="discrepancy-callout">
                    <AlertTriangle size={18}/>
                    <div>
                      <b>Review this difference</b>
                      <p>Ghee: the PO lists 20 kg at ₹500/kg, while the invoice lists 19 kg at ₹520/kg. The quantity is 1 kg lower and the unit rate is ₹20 higher.</p>
                    </div>
                  </div>

                  <details className="structured-output">
                    <summary><Table2 size={15}/> View structured extraction output (JSON demo)</summary>
                    <pre>{JSON.stringify(verification.extraction, null, 2)}</pre>
                  </details>
                </div>
              </>
            ) : (
              <div className="empty-state panel">
                <div><SearchCheck size={28}/></div>
                <h3>No comparison run yet</h3>
                <p>Open Upload & Verify and choose “Load sample documents” to display the example PO vs invoice comparison.</p>
                <button className="button-primary" onClick={() => go("Upload & Verify")}>
                  Go to Upload & Verify
                </button>
              </div>
            )}
          </>
        )}

        {page === "Verified Invoices" && (
          <>
            <PageHeading title="Invoice register" subtitle="Search and review invoice records for this business workspace."/>

            <div className="toolbar panel">
              <div className="search-box">
                <Search size={17}/>
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search invoice, PO or supplier…"/>
              </div>

              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
                <option>All statuses</option>
                <option>Verified</option>
                <option>Needs review</option>
                <option>Discrepancy</option>
              </select>

              <button className="button-secondary" onClick={() => setSortNewest((v) => !v)}>
                <ArrowDownWideNarrow size={15}/>
                {sortNewest ? "Newest first" : "Oldest first"}
              </button>
            </div>

            {loading
              ? <div className="panel loading-state"><RefreshCw className="spin"/> Loading sample invoices…</div>
              : <InvoiceTable rows={filteredInvoices}/>
            }
          </>
        )}

        {page === "Reports & Analytics" && (
          <>
            <PageHeading
              title="Reports & analytics"
              subtitle="Prepare purchase, tax and price-comparison summaries for review."
              action={<span className="demo-pill">SAMPLE REPORTS</span>}
            />

            <div className="report-kpis">
              <div><small>Total purchase value</small><b>{rupee(totalPurchase)}</b><span>5 sample invoice records</span></div>
              <div><small>GST recorded</small><b>{rupee(totalGst)}</b><span>Illustrative GST values</span></div>
              <div><small>Invoices to review</small><b>{String(reviewCount + discrepancyCount).padStart(2, "0")}</b><span>Review or discrepancy</span></div>
            </div>

            <div className="section-heading">
              <div>
                <h2>Available reports</h2>
                <p>Preview, print as PDF or download an Excel-compatible CSV sheet.</p>
              </div>
            </div>

            <div className="report-grid">
              {reportNames.map((name, index) => (
                <ReportCard
                  key={name}
                  title={name}
                  index={index}
                  onOpen={() => setSelectedReport(name)}
                />
              ))}
            </div>

            <section className="panel report-preview">
              <div className="preview-heading">
                <div>
                  <span className="eyebrow">REPORT PREVIEW</span>
                  <h2>{selectedReport}</h2>
                  <p>Illustrative report data · December 2026</p>
                </div>

                <div className="preview-actions">
                  <button
                    className="button-secondary"
                    onClick={() => {
                      if (!printReport(selectedReport, reportData)) {
                        notify("Allow pop-ups to print the PDF report.");
                      }
                    }}
                  >
                    <Printer size={15}/> Print / Save PDF
                  </button>

                  <button
                    className="button-primary"
                    onClick={() => downloadCsv(
                      `${selectedReport.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`,
                      reportData
                    )}
                  >
                    <FileSpreadsheet size={15}/> Download Excel CSV
                  </button>
                </div>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>{reportData.headers.map((heading) => <th key={heading}>{heading}</th>)}</tr>
                  </thead>
                  <tbody>
                    {reportData.rows.length
                      ? reportData.rows.map((row, i) => (
                        <tr key={i}>
                          {row.map((cell, j) => (
                            <td key={j}>
                              {typeof cell === "number" && j > 1 ? rupee(cell) : cell}
                            </td>
                          ))}
                        </tr>
                      ))
                      : <tr><td colSpan={reportData.headers.length} className="empty-cell">No discrepancy rows in the current sample.</td></tr>
                    }
                  </tbody>
                </table>
              </div>
            </section>

            <div className="report-disclaimer">
              <ShieldCheck size={17}/>
              <div>
                <b>Tax report is for preparation and review only.</b>
                <p>GST values are illustrative sample figures. The application does not file tax returns or provide tax advice.</p>
              </div>
            </div>
          </>
        )}

        {page === "Settings" && (
          <>
            <PageHeading title="Workspace settings" subtitle="Set the business name shown in this local demonstration."/>

            <section className="panel settings-panel">
              <div className="settings-icon"><Building2 size={20}/></div>
              <div className="settings-fields">
                <h3>Business workspace</h3>
                <p>This demo is designed for different businesses. Change the displayed workspace name for your presentation.</p>
                <label className="input-field">
                  <span>Business name</span>
                  <input value={businessDraft} onChange={(e) => setBusinessDraft(e.target.value)} placeholder="Enter business name"/>
                </label>
                <button
                  className="button-primary"
                  onClick={() => {
                    if (!businessDraft.trim()) {
                      notify("Please enter a business name.");
                      return;
                    }
                    setBusinessName(businessDraft.trim());
                    notify("Business workspace name updated for this demo.");
                  }}
                >
                  Save workspace name
                </button>
              </div>
            </section>

            <section className="panel concept-panel">
              <div className="section-heading">
                <div>
                  <h2>Concepts demonstrated in this frontend</h2>
                  <p>Code evidence for the December 10–12 concept tracker. Demo-only concepts are labelled clearly.</p>
                </div>
                <span className="demo-pill">12 CONCEPTS</span>
              </div>

              <div className="concept-grid">
                <ConceptItem n="01" title="Structured outputs" detail="buildStructuredExtraction() returns a predictable invoice JSON object."/>
                <ConceptItem n="02" title="Prompt engineering" detail="An invoice extraction prompt template is shown on Upload & Verify; no LLM call."/>
                <ConceptItem n="03" title="Controlled form inputs" detail="PO number, invoice number, supplier and search fields use React state."/>
                <ConceptItem n="04" title="Filtering and ordering" detail="useMemo filters by query/status and sorts invoice rows."/>
                <ConceptItem n="05" title="Grouping / aggregation" detail="Supplier-wise report groups invoice data and totals purchases and GST."/>
                <ConceptItem n="06" title="Side effects with useEffect" detail="useEffect loads initial demo records and controls loading state."/>
                <ConceptItem n="07" title="State management with useState" detail="Page, forms, files, verification output, reports and notices use state."/>
                <ConceptItem n="08" title="Request / form validation" detail="Required fields, file types and 10 MB size are checked before demo processing."/>
                <ConceptItem n="09" title="Async / await" detail="The local demo service simulates asynchronous processing and 400 / 201 responses."/>
                <ConceptItem n="10" title="React component composition" detail="Reusable metric, heading, file, process, invoice and report components."/>
                <ConceptItem n="11" title="Responsive layout" detail="CSS media queries adapt the dashboard, forms, tables and cards."/>
                <ConceptItem n="12" title="Report generation" detail="CSV downloads open in Excel; print view can be saved as PDF."/>
              </div>

              <div className="sql-demo">
                <div>
                  <b><Table2 size={15}/> SQL JOIN concept example</b>
                  <small>Learning example only – not connected to the app's MongoDB data.</small>
                </div>
                <pre>{`SELECT po.po_number, inv.invoice_number, po.supplier_name
FROM purchase_orders AS po
INNER JOIN invoices AS inv
  ON po.po_number = inv.po_number;`}</pre>
              </div>

              <p className="concept-footnote">
                The 12 items above are frontend/demo concepts. Live LLM API integration, OCR, real backend request validation, authentication and a relational SQL database are not implemented in this presentation build.
              </p>
            </section>
          </>
        )}

        <footer className="footer-note">
          INVOICE AI <span>•</span> Academic presentation demo <span>•</span> Illustrative data only
        </footer>
      </main>
    </div>
  );
}

function MetricCard({ label, value, caption, icon: Icon, color }) {
  return (
    <div className="metric-card">
      <div className="metric-label">
        {label}
        <span className={`metric-icon ${color}`}><Icon size={18}/></span>
      </div>
      <b className="metric-value">{value}</b>
      <small>{caption}</small>
    </div>
  );
}

function PanelHeading({ title, subtitle }) {
  return (
    <div className="panel-heading">
      <div>
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

function PageHeading({ title, subtitle, action }) {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">INVOICE AI WORKSPACE</span>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

function InvoiceTable({ rows }) {
  return (
    <section className="panel invoice-table">
      <div className="table-heading">
        <div>
          <h3>Purchase invoice records</h3>
          <p>Supplier invoice details · sample data</p>
        </div>
        <span className="table-counter">{rows.length} records</span>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>INVOICE</th>
              <th>PURCHASE ORDER</th>
              <th>SUPPLIER</th>
              <th>DATE</th>
              <th>TOTAL</th>
              <th>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? rows.map((row) => (
              <tr key={row.id}>
                <td><b>{row.id}</b></td>
                <td>{row.po}</td>
                <td>{row.supplier}</td>
                <td>{row.date}</td>
                <td><b>{rupee(row.total)}</b></td>
                <td>
                  <span className={`status-chip ${row.status === "Verified" ? "verified" : row.status === "Discrepancy" ? "discrepancy" : "review"}`}>
                    {row.status}
                  </span>
                </td>
              </tr>
            )) : (
              <tr><td className="empty-cell" colSpan="6">No matching invoices found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function FilePicker({ title, subtitle, file, onChange }) {
  return (
    <label className="file-picker">
      <input
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        onChange={(e) => onChange(e.target.files?.[0])}
      />
      <span className="file-picker-icon"><UploadCloud size={19}/></span>
      <b>{title}</b>
      <small>{subtitle}</small>
      <em>{file ? file.name : "Choose PDF or image"}</em>
    </label>
  );
}

function ProcessStep({ n, title, text }) {
  return (
    <div className="process-step">
      <span>{n}</span>
      <div><b>{title}</b><p>{text}</p></div>
    </div>
  );
}

function ReportCard({ title, index, onOpen }) {
  const icons = [ReceiptText, Building2, FileText, AlertTriangle, ChartNoAxesCombined];
  const Icon = icons[index];

  const desc = [
    "Monthly totals, invoice counts and purchase values.",
    "Grouped totals for each supplier in the selected period.",
    "Taxable values with CGST, SGST and IGST summaries.",
    "Invoices requiring a closer look due to differences.",
    "Compare item unit prices across 2024, 2025 and 2026."
  ][index];

  return (
    <button className="report-card" onClick={onOpen}>
      <span className={`report-card-icon report-icon-${index}`}><Icon size={19}/></span>
      <span className="report-card-copy">
        <b>{title}</b>
        <small>{desc}</small>
        <em>Preview this report <ArrowUpRight size={13}/></em>
      </span>
      <ChevronRight className="report-arrow" size={17}/>
    </button>
  );
}

function ConceptItem({ n, title, detail }) {
  return (
    <div className="concept-item">
      <span>{n}</span>
      <div><b>{title}</b><small>{detail}</small></div>
      <CheckCircle2 size={16}/>
    </div>
  );
}