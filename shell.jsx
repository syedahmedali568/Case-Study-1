/* ============================================================
   EstateOps AI — App Shell
   Sidebar, Header, AI panel, routing.
   ============================================================ */

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "Dashboard" },
  { id: "properties", label: "Properties", icon: "Building" },
  { id: "units", label: "Units", icon: "Door" },
  { id: "applications", label: "Tenant Applications", icon: "Users", badge: 4 },
  { id: "documents", label: "Documents", icon: "FileText" },
  { id: "compliance", label: "Compliance", icon: "Shield", badge: 3 },
  { id: "leads", label: "Leads & Leasing", icon: "Target" },
  { id: "maintenance", label: "Maintenance", icon: "Wrench", badge: 2 },
  { id: "investor", label: "Investor Reports", icon: "Chart" },
  { id: "ai", label: "AI Assistant", icon: "Sparkles" },
];

const PAGE_TITLES = {
  dashboard: { title: "Dashboard", crumb: ["Operations", "Overview"] },
  properties: { title: "Properties", crumb: ["Portfolio"] },
  units: { title: "Units", crumb: ["Portfolio", "Units"] },
  applications: { title: "Tenant Applications", crumb: ["Leasing"] },
  documents: { title: "Documents", crumb: ["Operations"] },
  compliance: { title: "Compliance", crumb: ["Operations"] },
  leads: { title: "Leads & Leasing", crumb: ["Leasing"] },
  maintenance: { title: "Maintenance", crumb: ["Operations"] },
  investor: { title: "Investor Reports", crumb: ["Reporting"] },
  ai: { title: "AI Assistant", crumb: ["Workspace"] },
  settings: { title: "Settings", crumb: ["Workspace"] },
  propertyDetail: { title: "Property", crumb: ["Portfolio", "Properties"] },
};

/* ---------------- Sidebar ---------------- */
const Sidebar = ({ current, onNavigate, collapsed }) => (
  <aside className="sidebar">
    <div className="sidebar-brand">
      <div className="brand-mark"><I.Building size={15} /></div>
      <div className="brand-name-wrap">
        <div className="brand-name">EstateOps</div>
        <div className="brand-sub">AI · Operations Platform</div>
      </div>
    </div>

    <nav className="nav">
      <div className="nav-section-label">Workspace</div>
      {NAV_ITEMS.slice(0, 1).map(item => (
        <NavItem key={item.id} item={item} active={current === item.id} onClick={() => onNavigate(item.id)} collapsed={collapsed} />
      ))}

      <div className="nav-section-label">Portfolio</div>
      {NAV_ITEMS.slice(1, 3).map(item => (
        <NavItem key={item.id} item={item} active={current === item.id || (current === "propertyDetail" && item.id === "properties")} onClick={() => onNavigate(item.id)} collapsed={collapsed} />
      ))}

      <div className="nav-section-label">Operations</div>
      {NAV_ITEMS.slice(3, 9).map(item => (
        <NavItem key={item.id} item={item} active={current === item.id} onClick={() => onNavigate(item.id)} collapsed={collapsed} />
      ))}

      <div className="nav-section-label">Intelligence</div>
      <NavItem item={NAV_ITEMS[9]} active={current === "ai"} onClick={() => onNavigate("ai")} collapsed={collapsed} />
    </nav>

    <div className="sidebar-footer">
      <div className="sidebar-footer-text usage-card">
        <div className="usage-title">AI usage this month</div>
        <div className="flex items-center justify-between text-xs text-muted">
          <span>6.4k of 10k credits</span>
          <span className="text-strong">64%</span>
        </div>
        <div className="usage-bar"><div style={{ width: "64%" }} /></div>
        <div className="text-xs text-muted">Resets May 31</div>
      </div>
      <button className="nav-item" onClick={() => onNavigate("settings")}>
        <I.Settings size={17} className="nav-icon" />
        <span className="nav-label">Settings</span>
      </button>
    </div>
  </aside>
);

const NavItem = ({ item, active, onClick, collapsed }) => {
  const IconC = I[item.icon];
  return (
    <button className={`nav-item ${active ? "active" : ""}`} onClick={onClick} title={collapsed ? item.label : undefined}>
      <IconC size={17} className="nav-icon" />
      <span className="nav-label">{item.label}</span>
      {item.badge && <span className="nav-badge">{item.badge}</span>}
    </button>
  );
};

/* ---------------- Header ---------------- */
const Header = ({ current, onCollapseToggle, onSearch, aiOpen, onAIToggle, onNewProperty }) => {
  const meta = PAGE_TITLES[current] || PAGE_TITLES.dashboard;
  return (
    <header className="header">
      <button className="icon-btn" onClick={onCollapseToggle} title="Toggle sidebar">
        <I.Sidebar size={16} />
      </button>

      <div className="header-crumb">
        {meta.crumb.map((c, i) => (
          <React.Fragment key={i}>
            <span>{c}</span>
            <span className="crumb-sep">/</span>
          </React.Fragment>
        ))}
        <span className="header-title">{meta.title}</span>
      </div>

      <div className="header-spacer" />

      <div className="search-input">
        <I.Search size={14} />
        <input placeholder="Search properties, tenants, units…" onChange={(e) => onSearch && onSearch(e.target.value)} />
        <span className="search-kbd">⌘K</span>
      </div>

      <button className="icon-btn" onClick={onNewProperty} title="Quick action — new property">
        <I.Plus size={16} />
      </button>

      <button className="icon-btn" title="Notifications">
        <I.Bell size={16} />
        <span className="dot" />
      </button>

      <button className={`icon-btn ${aiOpen ? "ai-on" : ""}`} onClick={onAIToggle} title="Toggle AI panel" style={aiOpen ? { background: "var(--accent-soft)", color: "var(--accent-text)", borderColor: "color-mix(in oklab, var(--accent) 30%, transparent)" } : {}}>
        <I.Sparkles size={16} />
      </button>

      <div style={{ width: 1, alignSelf: "stretch", background: "var(--border)", margin: "0 4px" }} />

      <div className="flex items-center gap-2" style={{ cursor: "pointer" }}>
        <Avatar initials="AR" size={30} />
        <div style={{ lineHeight: 1.2 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600 }}>Anita Reyes</div>
          <div className="text-xs text-muted">Ops Manager</div>
        </div>
        <I.ChevronDown size={14} style={{ color: "var(--text-3)" }} />
      </div>
    </header>
  );
};

/* ---------------- AI Side Panel ---------------- */
const AIPanel = ({ onClose, onAskQuestion }) => {
  const [msgs, setMsgs] = useState([
    { role: "bot", text: "I can help you operate your portfolio. Try a question below, or ask anything about properties, tenants, leases, or maintenance." },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.parentElement?.scrollTo({ top: 99999, behavior: "smooth" }); }, [msgs, thinking]);

  const send = (text) => {
    if (!text.trim()) return;
    setMsgs(m => [...m, { role: "user", text }]);
    setInput("");
    setThinking(true);
    setTimeout(() => {
      setThinking(false);
      setMsgs(m => [...m, { role: "bot", text: scriptedReply(text), refs: refsFor(text) }]);
    }, 900 + Math.random() * 500);
  };

  const suggestions = [
    "Which units are vacant?",
    "Which applications are missing documents?",
    "Show high-risk compliance items",
    "Which maintenance requests are urgent?",
    "Generate monthly investor summary",
  ];

  return (
    <div className="ai-panel">
      <div className="ai-panel-h">
        <div className="flex items-center gap-2">
          <div className="ai-avatar"><I.Sparkles size={14} /></div>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 600 }}>EstateOps AI</div>
            <div className="text-xs text-muted" style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--success)" }} />
              Online · grounded in your data
            </div>
          </div>
        </div>
        <div className="flex gap-1">
          <button className="icon-btn" onClick={() => onAskQuestion && onAskQuestion()} title="Open in full chat" style={{ width: 30, height: 30 }}>
            <I.ExternalLink size={14} />
          </button>
          <button className="icon-btn" onClick={onClose} title="Close" style={{ width: 30, height: 30 }}>
            <I.X size={14} />
          </button>
        </div>
      </div>

      <div className="ai-panel-body">
        {msgs.map((m, i) => (
          <div className={`ai-msg ${m.role}`} key={i}>
            {m.role === "bot" && <div className="ai-avatar"><I.Sparkles size={13} /></div>}
            <div>
              <div className={`ai-bubble ${m.role}`}>{m.text}</div>
              {m.refs && (
                <div className="mt-2 flex gap-1" style={{ flexWrap: "wrap" }}>
                  {m.refs.map((r, j) => (
                    <span key={j} className="badge outline" style={{ fontSize: 11 }}>
                      <I.PaperClip size={10} />{r}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {thinking && (
          <div className="ai-msg">
            <div className="ai-avatar"><I.Sparkles size={13} /></div>
            <div className="ai-bubble bot">
              <span className="thinking-dots">
                <span/><span/><span/>
              </span>
            </div>
          </div>
        )}
        {msgs.length <= 1 && (
          <div className="mt-2">
            <div className="text-xs text-muted mb-2">Try one of these:</div>
            {suggestions.map((s, i) => (
              <button className="suggestion" key={i} onClick={() => send(s)}>{s}</button>
            ))}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="ai-panel-foot">
        <div className="search-input" style={{ width: "100%" }}>
          <I.Sparkles size={14} />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send(input)}
            placeholder="Ask EstateOps AI…"
          />
          <button className="icon-btn" onClick={() => send(input)} style={{ width: 28, height: 28, background: "var(--accent)", color: "white", border: "none" }}>
            <I.Send size={13} />
          </button>
        </div>
      </div>

      <style>{`
        .thinking-dots { display: inline-flex; gap: 3px; }
        .thinking-dots span {
          width: 5px; height: 5px; border-radius: 50%;
          background: var(--text-3);
          animation: bounce 1.2s infinite ease-in-out;
        }
        .thinking-dots span:nth-child(2) { animation-delay: 0.16s; }
        .thinking-dots span:nth-child(3) { animation-delay: 0.32s; }
        @keyframes bounce { 0%, 80%, 100% { opacity: 0.3; transform: scale(0.9); } 40% { opacity: 1; transform: scale(1.1); } }
      `}</style>
    </div>
  );
};

const scriptedReply = (q) => {
  const ql = q.toLowerCase();
  if (ql.includes("vacant")) return "You have 28 vacant units across 10 properties. The largest pockets are Granite Row (13 vacant) and Briarwood Lofts (4 vacant). I drafted re-pricing suggestions for both — want me to add them to your queue?";
  if (ql.includes("missing")) return "5 applications are missing documents. Highest impact: Jordan Liu (4 docs missing, $3,200 unit). I can auto-send chase emails using your template.";
  if (ql.includes("compliance") || ql.includes("risk")) return "3 high-risk compliance items in the next 7 days: Fire Safety (Westmoreland, due in 7d), Smoke Alarm Audit (Granite Row, due in 2d), ADA Audit (Briarwood, due in 4d). The ADA audit has the most outstanding documents (5).";
  if (ql.includes("maintenance") || ql.includes("urgent")) return "2 work orders are urgent and 1 is overdue. The mold inspection at Granite Row #418 is 6h past SLA — I recommend escalating to ops manager. Want me to ping Daniel Cho?";
  if (ql.includes("investor") || ql.includes("summary") || ql.includes("monthly")) return "I can generate the May 2026 investor summary. Estimated 12 pages, includes NOI, occupancy trend, maintenance cost variance, and lease renewal forecast. Approve to draft.";
  return "I checked your portfolio data. Based on current metrics, I'd suggest focusing on occupancy at Granite Row (79.7%) and reducing maintenance SLA breaches. Want a deeper breakdown?";
};

const refsFor = (q) => {
  const ql = q.toLowerCase();
  if (ql.includes("vacant")) return ["units.csv", "properties.json"];
  if (ql.includes("missing")) return ["applications.json"];
  if (ql.includes("compliance")) return ["compliance.json", "calendar"];
  if (ql.includes("maintenance")) return ["work-orders.json"];
  if (ql.includes("investor")) return ["financials.xlsx", "occupancy.json"];
  return ["portfolio.json"];
};

Object.assign(window, { Sidebar, Header, AIPanel, NAV_ITEMS, PAGE_TITLES });
