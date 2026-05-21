/* ============================================================
   EstateOps AI — Documents / Upload / AI Extraction
   ============================================================ */

const DocumentsPage = () => {
  const [files, setFiles] = useState([]);
  const [active, setActive] = useState(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const startExtract = (name) => {
    const id = "f" + Date.now() + Math.random().toString(36).slice(2, 6);
    const file = {
      id, name,
      size: (1.2 + Math.random() * 4).toFixed(1) + " MB",
      type: name.endsWith(".pdf") ? "PDF" : name.endsWith(".xlsx") ? "Excel" : name.endsWith(".png") || name.endsWith(".jpg") ? "Image" : "Document",
      status: "extracting",
      progress: 0,
      uploadedAt: "Just now",
    };
    setFiles(f => [file, ...f]);
    setActive(file);

    // Simulate extraction progress
    const tick = () => {
      setFiles(f => f.map(x => {
        if (x.id !== id) return x;
        const np = Math.min(100, x.progress + 8 + Math.random() * 14);
        return { ...x, progress: np, status: np >= 100 ? "extracted" : "extracting" };
      }));
    };
    let count = 0;
    const iv = setInterval(() => {
      tick();
      count++;
      if (count > 14) { clearInterval(iv);
        setFiles(f => f.map(x => x.id === id ? { ...x, progress: 100, status: "extracted", extracted: mockExtract(name) } : x));
        setActive(prev => prev?.id === id ? { ...prev, progress: 100, status: "extracted", extracted: mockExtract(name) } : prev);
      }
    }, 280);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const items = Array.from(e.dataTransfer.files);
    if (items.length === 0) {
      // Fallback for demo: simulate a drop
      startExtract("Lease_Agreement_Marlowe_214.pdf");
    } else {
      items.forEach(f => startExtract(f.name));
    }
  };

  const onFile = (e) => {
    const items = Array.from(e.target.files || []);
    items.forEach(f => startExtract(f.name));
  };

  // Sync active file with latest state
  useEffect(() => {
    if (active) {
      const latest = files.find(f => f.id === active.id);
      if (latest) setActive(latest);
    }
  }, [files]);

  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 16 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Documents</h1>
          <p className="page-subtitle">Upload leases, IDs, financial statements — AI auto-extracts key fields</p>
        </div>
        <div className="flex gap-2">
          <Btn variant="secondary" icon={<I.File size={14} />}>Templates</Btn>
          <Btn variant="primary" icon={<I.Upload size={14} />} onClick={() => inputRef.current?.click()}>Upload</Btn>
          <input ref={inputRef} type="file" multiple style={{ display: "none" }} onChange={onFile} />
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1fr 1.3fr", gap: 16 }}>
        {/* LEFT: upload zone + file list */}
        <div className="flex-col" style={{ display: "flex", gap: 16 }}>
          <div className="card">
            <div className="card-b">
              <div
                className={`dropzone ${dragging ? "dragover" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                onClick={() => inputRef.current?.click()}
              >
                <div className="dz-icon"><I.Upload size={20} /></div>
                <div className="text-strong" style={{ fontSize: 14 }}>Drag & drop files here</div>
                <div className="text-xs text-muted mt-1">Supports PDF, Excel, PNG, JPG · up to 25 MB each</div>
                <div className="flex items-center justify-center gap-1 mt-3 text-xs">
                  <AIMark>AI</AIMark>
                  <span className="text-muted">extracts key fields automatically</span>
                </div>
                <div className="flex justify-center gap-2 mt-4">
                  <button className="btn btn-secondary btn-sm" onClick={(e) => { e.stopPropagation(); startExtract("Lease_Agreement_Marlowe_214.pdf"); }}>Try demo: lease PDF</button>
                  <button className="btn btn-ghost btn-sm" onClick={(e) => { e.stopPropagation(); startExtract("Rent_Roll_May_2026.xlsx"); }}>Try demo: rent roll</button>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-h">
              <div><h3>Uploaded files</h3><div className="card-h-sub">{files.length || "No"} files in queue</div></div>
              {files.length > 0 && <Btn size="sm" variant="ghost" onClick={() => { setFiles([]); setActive(null); }}>Clear</Btn>}
            </div>
            <div className="card-b-flush">
              {files.length === 0 ? (
                <Empty
                  icon={<I.FileText size={20} />}
                  title="No documents yet"
                  body="Drop files above or click upload to get started"
                />
              ) : (
                files.map(f => (
                  <button key={f.id} onClick={() => setActive(f)}
                    style={{ all: "unset", cursor: "pointer", display: "block", padding: "12px 18px", borderBottom: "1px solid var(--border)", background: active?.id === f.id ? "var(--accent-tint)" : "transparent" }}>
                    <div className="flex items-center gap-3">
                      <FileBadge type={f.type} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="cell-strong" style={{ fontSize: 13 }}>{f.name}</div>
                        <div className="flex items-center gap-2 text-xs text-muted mt-1">
                          <span>{f.size}</span>
                          <span>·</span>
                          <span>{f.uploadedAt}</span>
                        </div>
                      </div>
                      <div style={{ minWidth: 110, textAlign: "right" }}>
                        {f.status === "extracting" ? (
                          <div>
                            <div className="text-xs text-accent" style={{ color: "var(--accent-text)", fontWeight: 600, marginBottom: 4 }}>
                              <I.Sparkles size={10} /> Extracting · {Math.round(f.progress)}%
                            </div>
                            <Progress value={f.progress} max={100} />
                          </div>
                        ) : (
                          <Badge tone="success" dot>Extracted</Badge>
                        )}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: extraction preview */}
        <div>
          {!active ? (
            <div className="card" style={{ height: "100%", minHeight: 500, display: "grid", placeItems: "center" }}>
              <Empty
                icon={<I.Sparkles size={20} />}
                title="No file selected"
                body="Upload a document to see AI-extracted fields here"
              />
            </div>
          ) : active.status === "extracting" ? (
            <ExtractingView file={active} />
          ) : (
            <ExtractedView file={active} />
          )}
        </div>
      </div>
    </div>
  );
};

const FileBadge = ({ type, size = 36 }) => {
  const map = {
    PDF: { bg: "#fee2e2", color: "#dc2626", label: "PDF" },
    Excel: { bg: "#dcfce7", color: "#16a34a", label: "XLSX" },
    Image: { bg: "#dbeafe", color: "#2563eb", label: "IMG" },
    Document: { bg: "#e2e8f0", color: "#475569", label: "DOC" },
  };
  const m = map[type] || map.Document;
  return (
    <div style={{
      width: size, height: size, borderRadius: 7,
      background: m.bg, color: m.color,
      display: "grid", placeItems: "center",
      fontSize: size * 0.28, fontWeight: 700,
      letterSpacing: "0.02em",
      flexShrink: 0,
    }}>{m.label}</div>
  );
};

const ExtractingView = ({ file }) => (
  <div className="card">
    <div className="card-h">
      <div className="flex items-center gap-2">
        <FileBadge type={file.type} size={32} />
        <div>
          <h3>{file.name}</h3>
          <div className="card-h-sub">{file.size}</div>
        </div>
      </div>
    </div>
    <div className="card-b" style={{ padding: 24 }}>
      <div style={{ textAlign: "center", padding: "40px 0" }}>
        <div style={{
          width: 64, height: 64, borderRadius: 16,
          background: "linear-gradient(135deg, var(--accent), var(--accent-deep))",
          display: "grid", placeItems: "center",
          color: "white", margin: "0 auto 16px",
          animation: "pulse 2s ease-in-out infinite",
        }}>
          <I.Sparkles size={28} />
        </div>
        <div className="text-strong" style={{ fontSize: 16, marginBottom: 4 }}>AI is extracting data…</div>
        <div className="text-sub" style={{ fontSize: 13, marginBottom: 24 }}>
          {file.progress < 30 ? "Reading document structure" :
           file.progress < 60 ? "Identifying key fields and entities" :
           file.progress < 90 ? "Cross-checking against your portfolio" :
                                  "Almost done…"}
        </div>
        <div style={{ maxWidth: 400, margin: "0 auto" }}>
          <Progress value={file.progress} max={100} />
          <div className="flex justify-between mt-2 text-xs text-muted">
            <span>{Math.round(file.progress)}%</span>
            <span>~{Math.max(1, Math.round((100 - file.progress) / 8))}s remaining</span>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes pulse { 0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 var(--accent-soft); } 50% { transform: scale(1.05); box-shadow: 0 0 0 16px transparent; } }
      `}</style>
    </div>
  </div>
);

const ExtractedView = ({ file }) => {
  const data = file.extracted || mockExtract(file.name);
  const [editing, setEditing] = useState(null);
  return (
    <div className="card">
      <div className="card-h">
        <div className="flex items-center gap-2">
          <FileBadge type={file.type} size={32} />
          <div>
            <h3>{file.name}</h3>
            <div className="card-h-sub">{file.size} · extracted in 4.2s</div>
          </div>
        </div>
        <div className="flex gap-2">
          <Btn variant="ghost" size="sm" icon={<I.Eye size={13} />}>Preview</Btn>
          <Btn variant="ghost" size="sm" icon={<I.Refresh size={13} />}>Re-run</Btn>
        </div>
      </div>

      <div style={{ padding: "16px 20px", background: "var(--accent-tint)", borderBottom: "1px solid color-mix(in oklab, var(--accent) 25%, var(--border))" }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AIMark>AI extraction</AIMark>
            <span className="text-strong" style={{ fontSize: 13 }}>{data.fields.length} fields extracted</span>
            <span className="text-muted" style={{ fontSize: 12.5 }}>· {data.confidence >= 95 ? "High" : data.confidence >= 80 ? "Medium" : "Low"} confidence</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <span className="text-xs text-muted">Confidence</span>
              <span className="text-strong tnum" style={{ fontSize: 13, color: data.confidence >= 95 ? "var(--success)" : data.confidence >= 80 ? "var(--info)" : "var(--warning)" }}>{data.confidence}%</span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: "0" }}>
        <table className="table">
          <thead>
            <tr>
              <th>Field</th>
              <th>Value</th>
              <th>Confidence</th>
              <th style={{ width: 40 }}></th>
            </tr>
          </thead>
          <tbody>
            {data.fields.map((f, i) => (
              <tr key={i}>
                <td className="text-sub" style={{ fontSize: 12.5 }}>{f.label}</td>
                <td>
                  {editing === i ? (
                    <input
                      className="input"
                      defaultValue={f.value}
                      autoFocus
                      onBlur={() => setEditing(null)}
                      onKeyDown={(e) => e.key === "Enter" && setEditing(null)}
                      style={{ padding: "4px 8px", width: "100%" }}
                    />
                  ) : (
                    <button onClick={() => setEditing(i)} style={{ all: "unset", cursor: "text", display: "block", width: "100%", padding: "2px 6px", borderRadius: 4 }} className="cell-strong">
                      {f.value}
                    </button>
                  )}
                </td>
                <td>
                  <span className="badge" style={{
                    background: f.confidence >= 95 ? "var(--success-soft)" : f.confidence >= 80 ? "var(--info-soft)" : "var(--warning-soft)",
                    color: f.confidence >= 95 ? "var(--success)" : f.confidence >= 80 ? "var(--info)" : "var(--warning)",
                  }}>
                    <span className="tnum">{f.confidence}%</span>
                  </span>
                </td>
                <td><button className="btn btn-ghost btn-sm" style={{ padding: 5 }} onClick={() => setEditing(i)}><I.Edit size={12} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.missing.length > 0 && (
        <div style={{ padding: "14px 20px", borderTop: "1px solid var(--border)" }}>
          <div className="flex items-center gap-2 mb-2">
            <I.AlertTriangle size={14} style={{ color: "var(--warning)" }} />
            <span className="text-strong" style={{ fontSize: 13 }}>Missing fields</span>
            <Badge tone="warning">{data.missing.length}</Badge>
          </div>
          <div className="flex gap-2" style={{ flexWrap: "wrap" }}>
            {data.missing.map((m, i) => (
              <span key={i} className="badge outline" style={{ fontSize: 12 }}>{m}</span>
            ))}
          </div>
        </div>
      )}

      <div style={{ padding: "12px 20px", borderTop: "1px solid var(--border)" }} className="flex justify-between items-center">
        <span className="text-xs text-muted">Mapped to: <span className="text-strong">{data.target}</span></span>
        <div className="flex gap-2">
          <Btn variant="ghost" size="sm">Discard</Btn>
          <Btn variant="primary" size="sm" icon={<I.Check size={13} />}>Approve & import</Btn>
        </div>
      </div>
    </div>
  );
};

const mockExtract = (name) => {
  if (name.toLowerCase().includes("lease")) {
    return {
      target: "Lease record",
      confidence: 96,
      fields: [
        { label: "Tenant name", value: "Maya Patel", confidence: 99 },
        { label: "Property", value: "Marlowe Row", confidence: 98 },
        { label: "Unit", value: "#214", confidence: 99 },
        { label: "Lease start", value: "Jun 1, 2026", confidence: 97 },
        { label: "Lease end", value: "May 31, 2027", confidence: 97 },
        { label: "Monthly rent", value: "$2,850", confidence: 99 },
        { label: "Security deposit", value: "$2,850", confidence: 95 },
        { label: "Pet deposit", value: "$300", confidence: 88 },
        { label: "Co-signer", value: "Not specified", confidence: 72 },
      ],
      missing: ["Move-in date", "Utility allocation"],
    };
  }
  if (name.toLowerCase().includes("rent") || name.endsWith(".xlsx")) {
    return {
      target: "Rent roll · May 2026",
      confidence: 92,
      fields: [
        { label: "Period", value: "May 1–31, 2026", confidence: 99 },
        { label: "Property", value: "Marlowe Row", confidence: 98 },
        { label: "Total units", value: "36", confidence: 99 },
        { label: "Occupied units", value: "31", confidence: 99 },
        { label: "Gross rent", value: "$108,500", confidence: 96 },
        { label: "Collected", value: "$104,200", confidence: 94 },
        { label: "Delinquent", value: "$4,300", confidence: 88 },
        { label: "Late fees", value: "$425", confidence: 84 },
      ],
      missing: ["Concessions", "Other income"],
    };
  }
  return {
    target: "General document",
    confidence: 87,
    fields: [
      { label: "Document type", value: "Identification", confidence: 92 },
      { label: "Name", value: "Marcus Bell", confidence: 96 },
      { label: "Date of birth", value: "1989-04-12", confidence: 89 },
      { label: "ID number", value: "S12-345-6789", confidence: 80 },
      { label: "Expiration", value: "2030-05-22", confidence: 83 },
    ],
    missing: ["Address verification"],
  };
};

Object.assign(window, { DocumentsPage, ExtractedView, ExtractingView, FileBadge });
