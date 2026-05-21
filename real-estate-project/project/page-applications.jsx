/* ============================================================
   EstateOps AI — Tenant Applications
   ============================================================ */

const ApplicationsPage = ({ onAskAI }) => {
  const [view, setView] = useState("table"); // table | pipeline
  const [stageFilter, setStageFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");

  const filtered = APPLICATIONS.filter(a => {
    if (stageFilter !== "all" && a.stage !== stageFilter) return false;
    if (search && !a.applicant.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 16 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Tenant Applications</h1>
          <p className="page-subtitle">{APPLICATIONS.length} applications · {APPLICATIONS.filter(a => a.stage === "Screening" || a.stage === "New" || a.stage === "Review").length} awaiting action</p>
        </div>
        <div className="flex gap-2">
          <div className="flex" style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, padding: 2 }}>
            <button className={`btn btn-sm ${view === "table" ? "btn-secondary" : "btn-ghost"}`} style={{ borderColor: "transparent", boxShadow: "none" }} onClick={() => setView("table")}>List</button>
            <button className={`btn btn-sm ${view === "pipeline" ? "btn-secondary" : "btn-ghost"}`} style={{ borderColor: "transparent", boxShadow: "none" }} onClick={() => setView("pipeline")}>Pipeline</button>
          </div>
          <Btn variant="secondary" icon={<I.Download size={14} />}>Export</Btn>
          <Btn variant="primary" icon={<I.Plus size={14} />}>New application</Btn>
        </div>
      </div>

      {/* Pipeline summary cards */}
      <div className="grid grid-cols-5">
        {APP_STAGES.map(s => {
          const items = APPLICATIONS.filter(a => a.stage === s);
          return (
            <div key={s} className="card" style={{ padding: 14 }}>
              <div className="text-xs text-muted">{s}</div>
              <div className="text-strong tnum" style={{ fontSize: 22, letterSpacing: "-0.02em", marginTop: 2 }}>{items.length}</div>
              <div className="text-xs text-muted mt-2">
                {items.length > 0 ? fmtMoney(items.reduce((s, a) => s + a.rent, 0), { compact: true }) + " potential" : "—"}
              </div>
            </div>
          );
        })}
      </div>

      {/* AI summary banner */}
      <AICard
        title="AI screening summary"
        subtitle="Across active applications"
        action={<Btn size="sm" variant="ghost" icon={<I.Refresh size={13} />}>Refresh</Btn>}
      >
        <div className="grid grid-cols-3" style={{ gap: 14 }}>
          <AIPoint
            tone="warning"
            icon={<I.AlertTriangle size={14} />}
            title="5 applications missing documents"
            body="Jordan Liu is highest impact (4 docs missing, $3,200 unit). I drafted chase emails — ready to send."
            cta="Send all chase emails"
          />
          <AIPoint
            tone="info"
            icon={<I.Sparkles size={14} />}
            title="3 applications ready for review"
            body="Sofia Cabrera (96), Leila Hassan (93), Maya Patel (92) — all docs complete, AI scores >90."
            cta="Review queue"
          />
          <AIPoint
            tone="danger"
            icon={<I.X size={14} />}
            title="1 high-risk applicant flagged"
            body="Daniel Voss scored 42 — credit and income concerns. AI recommends decline with template letter."
            cta="View details"
          />
        </div>
      </AICard>

      <div className="card">
        <div className="filter-bar">
          <div className="search-input" style={{ width: 260 }}>
            <I.Search size={14} />
            <input placeholder="Search applicants…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-1">
            <button className={`filter-chip ${stageFilter === "all" ? "active" : ""}`} onClick={() => setStageFilter("all")}>All</button>
            {APP_STAGES.map(s => (
              <button key={s} className={`filter-chip ${stageFilter === s ? "active" : ""}`} onClick={() => setStageFilter(s)}>{s}</button>
            ))}
          </div>
          <div style={{ marginLeft: "auto" }} className="text-xs text-muted">{filtered.length} of {APPLICATIONS.length}</div>
        </div>

        {view === "table" ? (
          <div className="table-wrap">
            <table className="table table-clickable">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Unit</th>
                  <th className="col-right">Rent</th>
                  <th>Submitted</th>
                  <th>Documents</th>
                  <th>AI score</th>
                  <th>Stage</th>
                  <th style={{ width: 40 }}></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(a => (
                  <tr key={a.id} onClick={() => setSelected(a)} className={selected?.id === a.id ? "selected" : ""}>
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar initials={a.avatar} size={32} />
                        <div>
                          <div className="cell-strong">{a.applicant}</div>
                          <div className="cell-sub">{a.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="text-sub" style={{ fontSize: 12.5 }}>{a.unit}</td>
                    <td className="col-right tnum cell-strong">{fmtMoney(a.rent)}</td>
                    <td className="text-sub" style={{ fontSize: 12.5 }}>{a.submitted}</td>
                    <td style={{ minWidth: 160 }}>
                      <div className="flex items-center gap-2">
                        <div style={{ flex: 1 }}>
                          <Progress
                            value={a.docs} max={a.docsTotal}
                            tone={a.docs === a.docsTotal ? "success" : a.docs / a.docsTotal < 0.5 ? "warning" : ""}
                          />
                        </div>
                        <span className="tnum text-sub" style={{ fontSize: 12, minWidth: 28 }}>{a.docs}/{a.docsTotal}</span>
                        {a.missing.length > 0 && (
                          <span title={`Missing: ${a.missing.join(", ")}`} style={{ color: "var(--warning)" }}>
                            <I.AlertTriangle size={13} />
                          </span>
                        )}
                      </div>
                    </td>
                    <td><AIScore score={a.aiScore} /></td>
                    <td><StatusBadge status={a.stage} /></td>
                    <td><button className="btn btn-ghost btn-sm" onClick={(e) => e.stopPropagation()} style={{ padding: 5 }}><I.MoreH size={14} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <PipelineView />
        )}
      </div>

      <Drawer open={!!selected} onClose={() => setSelected(null)}>
        {selected && <ApplicationDrawer applicant={selected} onClose={() => setSelected(null)} />}
      </Drawer>
    </div>
  );
};

const PipelineView = () => (
  <div style={{ padding: 16 }}>
    <div className="pipeline">
      {APP_STAGES.map(stage => {
        const items = APPLICATIONS.filter(a => a.stage === stage);
        return (
          <div key={stage} className="pipeline-col">
            <h4>
              <span>{stage}</span>
              <span className="text-muted tnum">{items.length}</span>
            </h4>
            {items.map(a => (
              <div key={a.id} className="pipeline-card">
                <div className="flex items-center gap-2 mb-2">
                  <Avatar initials={a.avatar} size={24} />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="cell-strong" style={{ fontSize: 12.5 }}>{a.applicant}</div>
                    <div className="cell-sub" style={{ fontSize: 11 }}>{a.unit.split("·")[0]}</div>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-muted tnum">{fmtMoney(a.rent)}/mo</span>
                  <AIScore score={a.aiScore} />
                </div>
                <div className="mt-2">
                  <Progress value={a.docs} max={a.docsTotal} tone={a.docs === a.docsTotal ? "success" : ""} />
                </div>
              </div>
            ))}
            {items.length === 0 && (
              <div className="text-xs text-muted" style={{ textAlign: "center", padding: 16 }}>No applications</div>
            )}
          </div>
        );
      })}
    </div>
  </div>
);

const ApplicationDrawer = ({ applicant, onClose }) => {
  const a = applicant;
  return (
    <>
      <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)" }} className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar initials={a.avatar} size={38} />
          <div>
            <div className="text-strong" style={{ fontSize: 15 }}>{a.applicant}</div>
            <div className="text-xs text-muted">{a.email}</div>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="icon-btn" onClick={onClose}><I.X size={14} /></button>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-muted">Applying for</div>
            <div className="text-strong" style={{ fontSize: 14 }}>{a.unit}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div className="text-xs text-muted">Monthly rent</div>
            <div className="text-strong tnum" style={{ fontSize: 14 }}>{fmtMoney(a.rent)}</div>
          </div>
          <StatusBadge status={a.stage} />
        </div>

        <AICard title="AI screening report" subtitle="Based on credit, income, references and history">
          <div className="flex items-center gap-4 mb-3">
            <div style={{
              width: 72, height: 72, borderRadius: "50%",
              background: `conic-gradient(${a.aiScore >= 85 ? "var(--success)" : a.aiScore >= 70 ? "var(--info)" : "var(--warning)"} ${a.aiScore * 3.6}deg, var(--border) 0deg)`,
              display: "grid", placeItems: "center",
            }}>
              <div style={{ width: 60, height: 60, borderRadius: "50%", background: "var(--card)", display: "grid", placeItems: "center" }}>
                <div className="text-strong tnum" style={{ fontSize: 20 }}>{a.aiScore}</div>
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div className="text-strong" style={{ fontSize: 13 }}>{a.aiScore >= 85 ? "Strong applicant" : a.aiScore >= 70 ? "Acceptable" : a.aiScore >= 55 ? "Some concerns" : "High risk"}</div>
              <div className="text-xs text-muted mt-1" style={{ lineHeight: 1.5 }}>
                {a.aiScore >= 85 ? "Credit and income comfortably exceed thresholds. Verified employer, stable rental history." :
                 a.aiScore >= 70 ? "Meets thresholds. Recommend verifying employer reference manually." :
                 a.aiScore >= 55 ? "Income to rent ratio is below 3x. Consider co-signer." :
                 "Credit and income concerns. AI recommends decline."}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3" style={{ gap: 8 }}>
            <ScoreFactor label="Credit" value={a.aiScore + Math.floor(Math.random() * 10 - 5)} />
            <ScoreFactor label="Income" value={Math.min(99, a.aiScore + Math.floor(Math.random() * 10))} />
            <ScoreFactor label="History" value={Math.max(0, a.aiScore - 5)} />
          </div>
        </AICard>

        <div className="card">
          <div className="card-h"><div><h3>Documents</h3></div><Badge tone={a.docs === a.docsTotal ? "success" : "warning"}>{a.docs}/{a.docsTotal} complete</Badge></div>
          <div className="card-b flex-col" style={{ gap: 8 }}>
            {["Photo ID", "Pay stub (Aug)", "Pay stub (Jul)", "Bank statements", "Employer reference", "Previous landlord ref", "Co-signer form", "Pet documentation"].map((d, i) => {
              const missing = a.missing.some(m => d.toLowerCase().includes(m.toLowerCase().split(" ")[0]));
              return (
                <div key={i} className="flex items-center justify-between" style={{ padding: "8px 10px", border: "1px solid var(--border)", borderRadius: 8, background: missing ? "var(--danger-tint)" : "var(--card)" }}>
                  <div className="flex items-center gap-2">
                    <I.File size={14} style={{ color: missing ? "var(--danger)" : "var(--text-3)" }} />
                    <span style={{ fontSize: 12.5 }}>{d}</span>
                  </div>
                  {missing ? <Badge tone="danger">Missing</Badge> : <Badge tone="success" dot>Received</Badge>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div style={{ padding: "12px 20px", borderTop: "1px solid var(--border)" }} className="flex gap-2 justify-end">
        <Btn variant="ghost">Decline</Btn>
        <Btn variant="secondary" icon={<I.Mail size={13} />}>Email applicant</Btn>
        {a.stage === "Approved" ? <Btn variant="accent" icon={<I.FileText size={13} />}>Generate lease</Btn> : <Btn variant="primary" icon={<I.Check size={13} />}>Approve</Btn>}
      </div>
    </>
  );
};

const ScoreFactor = ({ label, value }) => (
  <div className="card" style={{ padding: 10 }}>
    <div className="text-xs text-muted">{label}</div>
    <div className="flex items-center gap-2 mt-1">
      <span className="text-strong tnum" style={{ fontSize: 16 }}>{value}</span>
      <div style={{ flex: 1 }}><Progress value={value} max={100} tone={value >= 85 ? "success" : value >= 70 ? "" : "warning"} /></div>
    </div>
  </div>
);

Object.assign(window, { ApplicationsPage, PipelineView, ApplicationDrawer });
