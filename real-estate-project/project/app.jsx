/* ============================================================
   EstateOps AI — App root + routing + Tweaks
   ============================================================ */

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "light",
  "accent": "emerald",
  "sidebarCollapsed": false,
  "aiPanelOpen": false,
  "density": "comfortable"
}/*EDITMODE-END*/;

const App = () => {
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [route, setRoute] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const initial = params.get("screen") || "dashboard";
    const id = params.get("id");
    return { page: initial, params: id ? { id } : {} };
  });
  const [showNewProperty, setShowNewProperty] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [toastUI, showToast] = useToast();

  // Apply theme & accent to <html>
  useEffect(() => {
    const html = document.documentElement;
    html.className = `theme-${tweaks.theme} accent-${tweaks.accent}`;
  }, [tweaks.theme, tweaks.accent]);

  const navigate = (page, id) => {
    setRoute({ page, params: id ? { id } : {} });
  };

  const onNewProperty = () => setShowNewProperty(true);

  const onAIToggle = () => setTweak("aiPanelOpen", !tweaks.aiPanelOpen);

  return (
    <div className={`app ${tweaks.sidebarCollapsed ? "sidebar-collapsed" : ""} ${tweaks.aiPanelOpen ? "ai-open" : ""}`}>
      <Sidebar
        current={route.page}
        onNavigate={navigate}
        collapsed={tweaks.sidebarCollapsed}
      />

      <main className="main">
        <Header
          current={route.page}
          onCollapseToggle={() => setTweak("sidebarCollapsed", !tweaks.sidebarCollapsed)}
          aiOpen={tweaks.aiPanelOpen}
          onAIToggle={onAIToggle}
          onNewProperty={onNewProperty}
        />

        <div className="page" data-screen-label={route.page}>
          {route.page === "dashboard" && <DashboardPage onNavigate={navigate} />}
          {route.page === "properties" && <PropertiesPage onNavigate={navigate} onNewProperty={onNewProperty} />}
          {route.page === "propertyDetail" && <PropertyDetailPage propertyId={route.params.id} onNavigate={navigate} onAskAI={onAIToggle} />}
          {route.page === "units" && <UnitsPage />}
          {route.page === "applications" && <ApplicationsPage onAskAI={onAIToggle} />}
          {route.page === "documents" && <DocumentsPage />}
          {route.page === "compliance" && <CompliancePage />}
          {route.page === "leads" && <LeadsPage />}
          {route.page === "maintenance" && <MaintenancePage />}
          {route.page === "investor" && <InvestorPage />}
          {route.page === "ai" && <AIAssistantPage />}
          {route.page === "settings" && <SettingsPage />}
        </div>
      </main>

      {tweaks.aiPanelOpen && (
        <AIPanel
          onClose={() => setTweak("aiPanelOpen", false)}
          onAskQuestion={() => { setTweak("aiPanelOpen", false); navigate("ai"); }}
        />
      )}

      <NewPropertyModal open={showNewProperty} onClose={() => setShowNewProperty(false)} onCreated={() => { setShowNewProperty(false); showToast("Property created successfully", <I.CheckCircle size={14} />); }} onDelete={() => setConfirmDelete(true)} />

      <ConfirmModal
        open={confirmDelete}
        title="Delete property?"
        body="This will permanently remove the property and all associated units, leases and work orders."
        confirmLabel="Delete property"
        onConfirm={() => { showToast("Property deleted"); setShowNewProperty(false); }}
        onClose={() => setConfirmDelete(false)}
      />

      {toastUI}

      <TweaksUI tweaks={tweaks} setTweak={setTweak} />
    </div>
  );
};

/* ---------------- New Property Modal ---------------- */
const NewPropertyModal = ({ open, onClose, onCreated, onDelete }) => {
  const [step, setStep] = useState(1);
  useEffect(() => { if (open) setStep(1); }, [open]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={step === 1 ? "Add new property" : "Property details"}
      subtitle={step === 1 ? "Start by giving your property a name and address" : "Fill in operational details"}
      size="lg"
      footer={
        <>
          {step === 1 && <Btn variant="ghost" onClick={onClose}>Cancel</Btn>}
          {step === 2 && <Btn variant="ghost" onClick={() => setStep(1)}>Back</Btn>}
          {step === 1 && <Btn variant="primary" onClick={() => setStep(2)}>Continue</Btn>}
          {step === 2 && <Btn variant="primary" onClick={onCreated}>Create property</Btn>}
        </>
      }
    >
      {step === 1 ? (
        <div className="flex-col" style={{ gap: 12 }}>
          <Field label="Property name"><input className="input" placeholder="e.g. Westmoreland Place" /></Field>
          <Field label="Code (auto-generated)"><input className="input" placeholder="WP-001" disabled style={{ background: "var(--bg-2)" }} /></Field>
          <Field label="Street address"><input className="input" placeholder="421 Westmoreland Ave" /></Field>
          <div className="grid grid-cols-2" style={{ gap: 12 }}>
            <Field label="City"><input className="input" placeholder="Boston" /></Field>
            <Field label="ZIP"><input className="input" placeholder="02115" /></Field>
          </div>
        </div>
      ) : (
        <div className="flex-col" style={{ gap: 12 }}>
          <div className="grid grid-cols-2" style={{ gap: 12 }}>
            <Field label="Property type">
              <select className="input">
                <option>Multi-family</option><option>Mid-rise</option><option>High-rise</option>
                <option>Townhome</option><option>Garden</option><option>Loft</option>
              </select>
            </Field>
            <Field label="Year built"><input className="input" type="number" placeholder="2020" /></Field>
          </div>
          <div className="grid grid-cols-2" style={{ gap: 12 }}>
            <Field label="Total units"><input className="input" type="number" placeholder="24" /></Field>
            <Field label="Total sqft"><input className="input" type="number" placeholder="24000" /></Field>
          </div>
          <Field label="Property manager">
            <select className="input">
              <option>Anita Reyes</option><option>Daniel Cho</option><option>Priya Mehta</option>
            </select>
          </Field>
          <div style={{ padding: 12, background: "var(--accent-tint)", border: "1px solid color-mix(in oklab, var(--accent) 20%, var(--border))", borderRadius: 10 }}>
            <div className="flex items-center gap-2 mb-1">
              <AIMark>AI</AIMark>
              <span className="text-strong" style={{ fontSize: 12.5 }}>AI will auto-fill financial details</span>
            </div>
            <div className="text-xs text-sub" style={{ lineHeight: 1.5 }}>
              Based on address and unit count, EstateOps AI will pre-fill rent comps, valuation estimate, and compliance requirements. You can edit before saving.
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};

/* ---------------- Tweaks UI ---------------- */
const ACCENT_HEX = { emerald: "#0F766E", navy: "#1d4ed8", teal: "#0891b2", gold: "#b45309" };
const HEX_TO_ACCENT = Object.fromEntries(Object.entries(ACCENT_HEX).map(([k, v]) => [v.toLowerCase(), k]));

const TweaksUI = ({ tweaks, setTweak }) => (
  <TweaksPanel>
    <TweakSection label="Appearance" />
    <TweakRadio
      label="Theme"
      value={tweaks.theme}
      options={["light", "dark"]}
      onChange={(v) => setTweak("theme", v)}
    />
    <TweakColor
      label="Accent"
      value={ACCENT_HEX[tweaks.accent] || ACCENT_HEX.emerald}
      options={["#0F766E", "#1d4ed8", "#0891b2", "#b45309"]}
      onChange={(v) => setTweak("accent", HEX_TO_ACCENT[v.toLowerCase()] || "emerald")}
    />
    <TweakSection label="Layout" />
    <TweakToggle
      label="Collapsed sidebar"
      value={tweaks.sidebarCollapsed}
      onChange={(v) => setTweak("sidebarCollapsed", v)}
    />
    <TweakToggle
      label="AI assistant panel"
      value={tweaks.aiPanelOpen}
      onChange={(v) => setTweak("aiPanelOpen", v)}
    />
  </TweaksPanel>
);

// Mount
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
