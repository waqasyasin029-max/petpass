import React, { useMemo, useState, type ReactNode } from "react";
import { Cat as CatIcon, Dog as DogIcon } from "lucide-react";

type Screen =
  | "landing"
  | "pet"
  | "travel"
  | "welfare"
  | "timeline"
  | "progress"
  | "guidance"
  | "summary";
type Status = "Not started" | "In progress" | "Completed";
type Category = "Documents" | "Vet tasks" | "Airline checks" | "Welfare" | "Travel day";

type FormData = {
  petType: "Dog" | "Cat" | "";
  petName: string;
  age: string;
  breed: string;
  weight: string;
  health: string;
  carrier: string;
  direction: string;
  departure: string;
  airline: string;
  method: string;
  firstFlight: string;
  vetCheck: string;
  conditions: string;
  vulnerable: string;
  crateComfort: string;
  safestOption: string;
};

type Task = {
  id: string;
  stage: number;
  title: string;
  timing: string;
  summary: string;
  why: string;
  action: string;
  confirm: string[];
  category: Category;
  urgent?: boolean;
};

const stages = [
  { title: "Start early", timing: "3+ months before travel" },
  { title: "Get the essentials in place", timing: "6–8 weeks before travel" },
  { title: "Confirm the details", timing: "10–30 days before travel" },
  { title: "Final checks", timing: "Final week before travel" },
  { title: "Ready to fly", timing: "Travel day" },
  { title: "Settle in safely", timing: "After arrival" },
];

const categoryMeta: Record<Category, { label: string; short: string; icon: string }> = {
  Documents: { label: "Documents", short: "Docs", icon: "file" },
  "Vet tasks": { label: "Vet tasks", short: "Vet", icon: "heart" },
  "Airline checks": { label: "Airline checks", short: "Airline", icon: "plane" },
  Welfare: { label: "Welfare preparation", short: "Welfare", icon: "paw" },
  "Travel day": { label: "Travel day preparation", short: "Travel", icon: "bag" },
};

const initialForm: FormData = {
  petType: "",
  petName: "",
  age: "",
  breed: "",
  weight: "",
  health: "",
  carrier: "",
  direction: "",
  departure: "",
  airline: "",
  method: "",
  firstFlight: "",
  vetCheck: "",
  conditions: "",
  vulnerable: "",
  crateComfort: "",
  safestOption: "",
};

const baseTasks: Task[] = [
  {
    id: "requirements",
    stage: 0,
    title: "Check official pet travel requirements",
    timing: "Start as soon as possible",
    summary: "Find the official guidance for your selected route.",
    why: "Entry rules can differ by destination and may take time to complete.",
    action: "Review the official government pet travel pages for both departure and arrival locations. Note what applies to your route.",
    confirm: ["Official government pet travel guidance", "Your vet"],
    category: "Documents",
  },
  {
    id: "microchip",
    stage: 0,
    title: "Confirm your pet’s microchip status",
    timing: "3+ months before",
    summary: "Ask your vet to scan and verify the microchip details.",
    why: "A working microchip and matching records help identify your pet and may be part of route requirements.",
    action: "Ask your vet to scan the chip, confirm its number, and check that your contact details are current.",
    confirm: ["Your vet", "Official government guidance"],
    category: "Vet tasks",
  },
  {
    id: "rabies",
    stage: 0,
    title: "Check rabies vaccination records",
    timing: "3+ months before",
    summary: "Review the vaccination date and record with your vet.",
    why: "Rabies vaccination is often a key requirement for international pet travel.",
    action: "Check the date of your pet’s rabies vaccination and ask your vet whether it meets the requirements for your route.",
    confirm: ["Your vet", "Official government pet travel guidance"],
    category: "Vet tasks",
  },
  {
    id: "airline-research",
    stage: 0,
    title: "Research airline pet policies",
    timing: "Before booking",
    summary: "Check whether airlines accept pets on your route and how they travel.",
    why: "Airline policies vary by route, aircraft, pet size, and season.",
    action: "Shortlist suitable airlines, then contact each one directly before booking.",
    confirm: ["Your chosen airline"],
    category: "Airline checks",
  },
  {
    id: "carrier-training",
    stage: 0,
    title: "Start carrier or crate training",
    timing: "Begin early and practise often",
    summary: "Build calm, positive time in the travel carrier.",
    why: "Gradual practice can reduce stress and make travel day feel more familiar.",
    action: "Leave the carrier open at home, add familiar bedding, offer rewards nearby, and build up closed-door time slowly.",
    confirm: ["Your vet or qualified animal behaviourist"],
    category: "Welfare",
  },
  {
    id: "vet-discussion",
    stage: 1,
    title: "Discuss the trip with your vet",
    timing: "6–8 weeks before",
    summary: "Share your route, date, and travel method.",
    why: "Your vet can assess wellbeing and help plan appointments and documents.",
    action: "Bring your itinerary and current records. Ask what appointments may be needed and when.",
    confirm: ["Your vet"],
    category: "Vet tasks",
  },
  {
    id: "restrictions",
    stage: 1,
    title: "Confirm airline restrictions",
    timing: "6–8 weeks before",
    summary: "Ask about size, breed, route, and seasonal restrictions.",
    why: "Restrictions can affect whether and how your pet can travel.",
    action: "Contact the airline with your pet’s breed, weight, carrier dimensions, route, and travel date.",
    confirm: ["Your chosen airline"],
    category: "Airline checks",
  },
  {
    id: "choose-carrier",
    stage: 1,
    title: "Choose an airline-approved carrier",
    timing: "6–8 weeks before",
    summary: "Confirm dimensions and fit before purchasing.",
    why: "Your pet needs a secure, comfortable carrier that meets the airline’s current rules.",
    action: "Ask the airline for current carrier requirements, then check fit and ventilation for your pet.",
    confirm: ["Your chosen airline", "Your vet for safe fit"],
    category: "Airline checks",
  },
  {
    id: "fit-to-travel",
    stage: 1,
    title: "Review whether your pet is fit to travel",
    timing: "6–8 weeks before",
    summary: "Consider health, age, temperament, and journey length.",
    why: "Air travel can be physically and emotionally demanding for some animals.",
    action: "Discuss your pet’s individual risks and alternatives with your vet before confirming travel.",
    confirm: ["Your vet"],
    category: "Welfare",
  },
  {
    id: "certificate-timing",
    stage: 2,
    title: "Confirm certificates and timing",
    timing: "10–30 days before",
    summary: "Make a checklist of documents and their timing windows.",
    why: "Some documents may only be valid when completed within a specific period.",
    action: "Check official sources and create an appointment plan with your vet. Do not rely on old or unofficial checklists.",
    confirm: ["Official government guidance", "Your vet"],
    category: "Documents",
  },
  {
    id: "vet-appointments",
    stage: 2,
    title: "Schedule required vet appointments",
    timing: "10–30 days before",
    summary: "Book appointments to match confirmed timing rules.",
    why: "Appointment availability and document timing need to align with your departure.",
    action: "Book with a vet experienced in international pet travel and share your confirmed route requirements.",
    confirm: ["Your vet"],
    category: "Vet tasks",
  },
  {
    id: "recheck-airline",
    stage: 2,
    title: "Recheck airline rules and check-in",
    timing: "10–30 days before",
    summary: "Verify that your booking and pet arrangements are recorded.",
    why: "Policies and aircraft can change after a booking is made.",
    action: "Call the airline, confirm your pet is included in the booking, and note the check-in location and time.",
    confirm: ["Your chosen airline"],
    category: "Airline checks",
  },
  {
    id: "record-copies",
    stage: 2,
    title: "Prepare copies of health records",
    timing: "10–30 days before",
    summary: "Keep paper and secure digital copies together.",
    why: "Accessible backups can help if an original is misplaced or a document needs checking.",
    action: "Copy vaccination, microchip, and health records. Keep digital copies available offline.",
    confirm: ["Your vet", "Your chosen airline"],
    category: "Documents",
  },
  {
    id: "final-airline",
    stage: 3,
    title: "Confirm final airline instructions",
    timing: "Final week",
    summary: "Check arrival time, terminal, and handover instructions.",
    why: "Knowing the exact process reduces avoidable delays and stress.",
    action: "Contact the airline using the details on your booking and write down final instructions.",
    confirm: ["Your chosen airline"],
    category: "Airline checks",
  },
  {
    id: "pack-documents",
    stage: 3,
    title: "Pack pet documents",
    timing: "Final week",
    summary: "Put originals and copies in a waterproof folder.",
    why: "Travel documents need to remain safe, legible, and easy to reach.",
    action: "Use your official checklist to gather documents. Keep them with you rather than in checked luggage.",
    confirm: ["Official guidance", "Your chosen airline"],
    category: "Documents",
  },
  {
    id: "pack-supplies",
    stage: 3,
    title: "Prepare food, water, medication, and comfort items",
    timing: "Final week",
    summary: "Pack familiar essentials within airline rules.",
    why: "A familiar scent and well-planned supplies can support comfort during the journey.",
    action: "Prepare labelled food and medication, a water plan, absorbent lining, and an approved familiar item.",
    confirm: ["Your vet", "Your chosen airline"],
    category: "Welfare",
  },
  {
    id: "review-plan",
    stage: 3,
    title: "Review the travel day plan",
    timing: "1–2 days before",
    summary: "Walk through transport, check-in, feeding, and backup plans.",
    why: "A clear plan helps you stay calm and respond if something changes.",
    action: "Share your plan with everyone travelling and save airline and vet contact details.",
    confirm: ["Your travel companion", "Your chosen airline"],
    category: "Travel day",
  },
  {
    id: "arrive-early",
    stage: 4,
    title: "Arrive early at the airport",
    timing: "Travel day",
    summary: "Allow extra time for pet check-in.",
    why: "Pet check-in can require additional document and carrier checks.",
    action: "Follow the airline’s confirmed arrival time and check-in location.",
    confirm: ["Your chosen airline"],
    category: "Travel day",
  },
  {
    id: "documents-accessible",
    stage: 4,
    title: "Keep documents accessible",
    timing: "Travel day",
    summary: "Carry originals and backups where you can reach them.",
    why: "Multiple teams may need to inspect your pet’s travel paperwork.",
    action: "Keep the document folder in your personal item and avoid placing it in checked luggage.",
    confirm: ["Airline check-in staff"],
    category: "Documents",
  },
  {
    id: "follow-checkin",
    stage: 4,
    title: "Follow pet check-in instructions",
    timing: "Travel day",
    summary: "Use the process confirmed with your airline.",
    why: "Pet handover and security procedures can differ from regular check-in.",
    action: "Follow staff instructions and ask questions if any step differs from what you were told.",
    confirm: ["Airline check-in staff"],
    category: "Travel day",
  },
  {
    id: "monitor-wellbeing",
    stage: 4,
    title: "Monitor your pet’s wellbeing",
    timing: "Throughout travel",
    summary: "Watch for unusual distress where possible.",
    why: "Prompt action matters if your pet shows signs of illness or severe stress.",
    action: "Observe breathing and behaviour when you have access. Alert airline staff if you are concerned.",
    confirm: ["Airline staff", "An emergency vet if needed"],
    category: "Welfare",
  },
  {
    id: "rest-adjust",
    stage: 5,
    title: "Give your pet time to rest and adjust",
    timing: "First 24 hours",
    summary: "Offer a quiet, secure space and familiar routine.",
    why: "Travel and a new environment can be tiring and overstimulating.",
    action: "Set up water, a familiar bed, and a calm room. Reintroduce normal routines gradually.",
    confirm: ["Your destination host or accommodation"],
    category: "Welfare",
  },
  {
    id: "stress-signs",
    stage: 5,
    title: "Check for stress or illness",
    timing: "First 48 hours",
    summary: "Pay attention to eating, drinking, breathing, and behaviour.",
    why: "Changes after travel may signal stress or a health concern.",
    action: "Monitor closely and contact a local vet promptly if anything seems wrong.",
    confirm: ["A local vet"],
    category: "Vet tasks",
  },
  {
    id: "arrival-vet",
    stage: 5,
    title: "Save local veterinary contacts",
    timing: "After arrival",
    summary: "Know who to call if your pet needs help.",
    why: "Having details ready saves time if concerns arise.",
    action: "Save a nearby daytime vet and emergency clinic in your phone.",
    confirm: ["A local veterinary practice"],
    category: "Vet tasks",
  },
  {
    id: "save-records",
    stage: 5,
    title: "Save travel records for future trips",
    timing: "After arrival",
    summary: "Store documents, receipts, and notes together.",
    why: "A complete record can make future planning easier, though rules must still be rechecked.",
    action: "File your travel documents securely and note what worked well for your pet.",
    confirm: ["Official sources before any future trip"],
    category: "Documents",
  },
];

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    paw: <><circle cx="8" cy="7" r="2.5" /><circle cx="16" cy="7" r="2.5" /><circle cx="5" cy="13" r="2.2" /><circle cx="19" cy="13" r="2.2" /><path d="M12 11c-3 0-6 3.1-6 6.2 0 2.4 2.1 3.8 4.2 2.5 1.1-.7 2.5-.7 3.6 0 2.1 1.3 4.2-.1 4.2-2.5C18 14.1 15 11 12 11Z" /></>,
    plane: <path d="m3 11 18-7-7 18-3-7-8-4Zm8 4 3-3" />,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6M8 13h8M8 17h6" /></>,
    bag: <><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
    arrow: <path d="m9 18 6-6-6-6" />,
    check: <path d="m5 12 4 4L19 6" />,
    alert: <><path d="M12 3 2.7 20h18.6L12 3Z" /><path d="M12 9v5M12 17h.01" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    rotate: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></>,
  };
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name] ?? paths.paw}
    </svg>
  );
}

function Heading({ level = 2, children, className = "" }: { level?: number; children: ReactNode; className?: string }) {
  return <div role="heading" aria-level={level} className={`heading heading-${level} ${className}`}>{children}</div>;
}

function Button({ children, variant = "primary", className = "", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" }) {
  return React.createElement("button", { ...props, className: `button button-${variant} ${className}` }, children);
}

function TextInput({ label, error, hint, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string }) {
  return (
    <label className="field">
      <span className="label">{label}</span>
      {React.createElement("input", { ...props, className: `input ${error ? "input-error" : ""}` })}
      {error ? <span className="error">{error}</span> : hint ? <span className="hint">{hint}</span> : null}
    </label>
  );
}

function SelectField({ label, error, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="label">{label}</span>
      {React.createElement("select", { ...props, className: `input select ${error ? "input-error" : ""}` }, children)}
      {error && <span className="error">{error}</span>}
    </label>
  );
}

function ChoiceGroup({ label, value, options, onChange, error }: { label: string; value: string; options: string[]; onChange: (value: string) => void; error?: string }) {
  return (
    <fieldset className="field">
      <legend className="label">{label}</legend>
      <div className="choice-grid">
        {options.map((option) => (
          <Button key={option} type="button" variant="secondary" className={`choice ${value === option ? "choice-selected" : ""}`} onClick={() => onChange(option)} aria-pressed={value === option}>
            {value === option && <span className="choice-check"><Icon name="check" size={14} /></span>}
            {option === "Dog" && <DogIcon size={20} strokeWidth={1.8} aria-hidden="true" />}
            {option === "Cat" && <CatIcon size={20} strokeWidth={1.8} aria-hidden="true" />}
            {option}
          </Button>
        ))}
      </div>
      {error && <span className="error">{error}</span>}
    </fieldset>
  );
}

function Notice({ type = "info", title, children }: { type?: "info" | "warning"; title: string; children: ReactNode }) {
  return (
    <div className={`notice notice-${type}`}>
      <div className="notice-icon"><Icon name={type === "warning" ? "alert" : "heart"} /></div>
      <div><strong>{title}</strong><div className="notice-copy">{children}</div></div>
    </div>
  );
}

function ProgressBar({ value, small = false }: { value: number; small?: boolean }) {
  return <div className={`progress-track ${small ? "progress-small" : ""}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}><div className="progress-fill" style={{ width: `${value}%` }} /></div>;
}

function StepHeader({ current, title, subtitle, onBack }: { current: number; title: string; subtitle: string; onBack: () => void }) {
  return (
    <>
      <div className="step-top">
        <Button variant="ghost" className="back-button" onClick={onBack}>← Back</Button>
        <span>Step {current} of 3</span>
      </div>
      <div className="step-progress"><div style={{ width: `${(current / 3) * 100}%` }} /></div>
      <Heading level={1}>{title}</Heading>
      <div className="lead compact">{subtitle}</div>
    </>
  );
}

function AppHeader({ screen, go, reset, menuOpen, setMenuOpen }: { screen: Screen; go: (s: Screen) => void; reset: () => void; menuOpen: boolean; setMenuOpen: (v: boolean) => void }) {
  const hasPlan = !["landing", "pet", "travel", "welfare"].includes(screen);
  return (
    <header className="app-header">
      <div className="header-inner">
        <Button variant="ghost" className="brand" onClick={() => go(hasPlan ? "timeline" : "landing")} aria-label="PetPass home">
          <span className="brand-mark"><Icon name="paw" size={21} /></span>
          <span>PetPass</span>
        </Button>
        {hasPlan && (
          <>
            <nav className="desktop-nav" aria-label="Main navigation">
              {(["timeline", "progress", "guidance", "summary"] as Screen[]).map((item) => (
                <Button key={item} variant="ghost" className={screen === item ? "nav-active" : ""} onClick={() => go(item)}>
                  {item === "guidance" ? "Travel guide" : item[0].toUpperCase() + item.slice(1)}
                </Button>
              ))}
            </nav>
            <Button variant="ghost" className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Open menu"><Icon name={menuOpen ? "close" : "menu"} /></Button>
            {menuOpen && (
              <div className="mobile-menu">
                {(["timeline", "progress", "guidance", "summary"] as Screen[]).map((item) => (
                  <Button key={item} variant="ghost" onClick={() => { go(item); setMenuOpen(false); }}>
                    {item === "guidance" ? "Travel guide" : item[0].toUpperCase() + item.slice(1)}
                  </Button>
                ))}
                <Button variant="ghost" onClick={reset}><Icon name="rotate" size={17} /> Start over</Button>
              </div>
            )}
            <Button variant="ghost" className="reset-button" onClick={reset}><Icon name="rotate" size={17} /> Start over</Button>
          </>
        )}
      </div>
    </header>
  );
}

function Landing({ start }: { start: () => void }) {
  const roadmap = [
    ["plane", "Route & airline", "Check travel options, carrier limits, and booking deadlines."],
    ["file", "Government rules", "Review current export, import, chip, and vaccination checks."],
    ["heart", "Vet preparation", "Plan appointments, records, and certificate timing."],
    ["bag", "Travel day", "Prepare documents, supplies, identification, and check-in."],
    ["check", "Confidence check", "Review anything unfinished or still unclear."],
  ];
  return (
    <main className="landing">
      <section className="home-hero-wrap">
        <div className="home-hero">
          <span className="home-orb home-orb-top" aria-hidden="true" />
          <span className="home-orb home-orb-bottom" aria-hidden="true" />
          <span className="home-paw home-paw-one" aria-hidden="true"><Icon name="paw" size={26} /></span>
          <span className="home-paw home-paw-two" aria-hidden="true"><Icon name="paw" size={20} /></span>
          <div className="home-hero-copy">
            <div className="eyebrow"><Icon name="plane" size={15} /> NEW YORK ↔ LONDON</div>
            <Heading level={1}>A happier path<br />to pet travel</Heading>
            <div className="lead">Friendly, step-by-step planning for every document, vet visit, airline check, and travel-day detail.</div>
            <div className="home-hero-action">
              <Button onClick={start}>Build my pet’s plan <span>→</span></Button>
              <span className="micro-copy">Personalised in about 3 minutes</span>
            </div>
          </div>
          <div className="home-hero-visual">
            <span className="home-cloud" aria-hidden="true" />
            <div className="home-pets" role="img" aria-label="A friendly cat and dog ready to travel">
              <img className="home-pet-cat" src="./images/pet-cat.png" alt="" />
              <img className="home-pet-dog" src="./images/pet-dog.png" alt="" />
            </div>
            <div className="home-trip-card">
              <span className="section-kicker">YOUR TRIP OVERVIEW</span>
              <div><span>Route</span><strong>New York ↔ London</strong></div>
              <div><span>Pet</span><strong>Dog or cat</strong></div>
              <div><span>Status</span><strong className="home-status">Planning</strong></div>
            </div>
          </div>
        </div>
      </section>
      <section className="home-roadmap">
        <div className="home-section-heading">
          <span className="section-kicker">YOUR TRAVEL ROADMAP</span>
          <Heading level={2}>Five clear steps. One confident journey.</Heading>
          <div className="lead compact">See the essentials now. Your personalised plan adds the details and lets you track every task.</div>
        </div>
        <div className="home-step-grid">
          {roadmap.map(([icon, title, copy], index) => (
            <article className="home-step-card" key={title}>
              <span className={`home-step-icon ${index === 1 || index === 3 ? "home-step-icon-peach" : ""}`}><Icon name={icon} size={19} /></span>
              <span className="step-number">STEP 0{index + 1}</span>
              <Heading level={3}>{title}</Heading>
              <div className="muted">{copy}</div>
              <Button variant="ghost" className="home-create-link" onClick={start}>Create plan <span>›</span></Button>
              <span className="home-card-orbit" aria-hidden="true" />
            </article>
          ))}
        </div>
        <section className="home-help">
          <div><span className="section-kicker">HELP & MORE INFORMATION</span><Heading level={3}>Not sure where to begin?</Heading><div className="muted">PetPass explains unfamiliar terms in plain language and keeps extra detail tucked away until you need it.</div></div>
          <Button variant="secondary" onClick={start}>Start with the guided questions</Button>
        </section>
        <section className="home-trust">
          <Icon name="heart" size={22} />
          <div><Heading level={3}>Helpful planning, with trusted checks</Heading><div className="muted">Rules can change. PetPass will remind you to verify every requirement with official authorities, your airline, and your veterinary professional.</div></div>
        </section>
      </section>
    </main>
  );
}

function PetForm({ data, update, next, back }: { data: FormData; update: (key: keyof FormData, value: string) => void; next: () => void; back: () => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = () => {
    const required: (keyof FormData)[] = ["petType", "petName", "age", "breed", "weight", "health", "carrier"];
    const nextErrors = Object.fromEntries(required.filter((key) => !data[key]).map((key) => [key, "Please complete this field."]));
    setErrors(nextErrors);
    if (!Object.keys(nextErrors).length) next();
  };
  return (
    <main className="form-page"><div className="form-shell">
      <StepHeader current={1} title="Tell us about your pet" subtitle="We’ll use these details to shape their preparation plan." onBack={back} />
      <div className="required-note"><span aria-hidden="true">*</span> All fields are required.</div>
      <div className="form-card">
        <ChoiceGroup label="Who’s travelling with you?" value={data.petType} options={["Dog", "Cat"]} onChange={(v) => update("petType", v)} error={errors.petType} />
        <div className="form-grid">
          <TextInput label="Pet name" placeholder="e.g. Milo" value={data.petName} onChange={(e) => update("petName", e.target.value)} error={errors.petName} />
          <TextInput label="Age (years)" type="number" min="0" max="30" placeholder="e.g. 4" value={data.age} onChange={(e) => update("age", e.target.value)} error={errors.age} />
          <TextInput label="Breed" placeholder="e.g. Cockapoo" value={data.breed} onChange={(e) => update("breed", e.target.value)} error={errors.breed} />
          <TextInput label="Approximate weight (kg)" type="number" min="0" step="0.1" placeholder="e.g. 9.5" value={data.weight} onChange={(e) => update("weight", e.target.value)} error={errors.weight} />
        </div>
        <ChoiceGroup label="Any known health concerns?" value={data.health} options={["Yes", "No", "Not sure"]} onChange={(v) => update("health", v)} error={errors.health} />
        <ChoiceGroup label="Is your pet crate or carrier trained?" value={data.carrier} options={["Yes", "No", "Partly", "Not sure"]} onChange={(v) => update("carrier", v)} error={errors.carrier} />
      </div>
      <div className="form-actions"><Button variant="secondary" onClick={back}>Back</Button><Button onClick={submit}>Continue <span>→</span></Button></div>
    </div></main>
  );
}

function TravelForm({ data, update, next, back }: { data: FormData; update: (key: keyof FormData, value: string) => void; next: () => void; back: () => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = () => {
    const required: (keyof FormData)[] = ["direction", "departure", "method", "firstFlight"];
    const nextErrors = Object.fromEntries(required.filter((key) => !data[key]).map((key) => [key, "Please complete this field."]));
    if (data.departure && new Date(`${data.departure}T12:00:00`) < new Date(new Date().toDateString())) nextErrors.departure = "Choose today or a future date.";
    setErrors(nextErrors);
    if (!Object.keys(nextErrors).length) next();
  };
  return (
    <main className="form-page"><div className="form-shell">
      <StepHeader current={2} title="Where are you heading?" subtitle={`Now let’s map out ${data.petName || "your pet"}’s journey.`} onBack={back} />
      <div className="required-note"><span aria-hidden="true">*</span> All fields are required unless marked optional.</div>
      <div className="form-card">
        <ChoiceGroup label="Travel direction" value={data.direction} options={["New York to London", "London to New York"]} onChange={(v) => update("direction", v)} error={errors.direction} />
        <div className="form-grid">
          <TextInput label="Planned departure date" type="date" value={data.departure} min={new Date().toISOString().split("T")[0]} onChange={(e) => update("departure", e.target.value)} error={errors.departure} />
          <TextInput label="Airline (optional)" placeholder="e.g. British Airways" value={data.airline} onChange={(e) => update("airline", e.target.value)} hint="You can leave this blank if undecided." />
        </div>
        <SelectField label="How will your pet travel?" value={data.method} onChange={(e) => update("method", e.target.value)} error={errors.method}>
          <option value="">Select a travel method</option>
          <option>In cabin</option><option>Checked baggage</option><option>Cargo</option><option>Not sure yet</option>
        </SelectField>
        <ChoiceGroup label="Is this your first international flight with a pet?" value={data.firstFlight} options={["Yes", "No"]} onChange={(v) => update("firstFlight", v)} error={errors.firstFlight} />
      </div>
      <div className="form-actions"><Button variant="secondary" onClick={back}>Back</Button><Button onClick={submit}>Continue <span>→</span></Button></div>
    </div></main>
  );
}

function WelfareForm({ data, update, next, back }: { data: FormData; update: (key: keyof FormData, value: string) => void; next: () => void; back: () => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const questions: { key: keyof FormData; label: string }[] = [
    { key: "vetCheck", label: "Has your pet recently been checked by a vet?" },
    { key: "conditions", label: "Does your pet have breathing, heart, mobility, or anxiety issues?" },
    { key: "vulnerable", label: "Is your pet elderly, very young, or pregnant?" },
    { key: "crateComfort", label: "Is your pet comfortable spending time in a carrier or crate?" },
    { key: "safestOption", label: "Have you considered whether travelling is the safest option for your pet?" },
  ];
  const submit = () => {
    const nextErrors = Object.fromEntries(questions.filter(({ key }) => !data[key]).map(({ key }) => [key, "Choose the answer that best fits."]));
    setErrors(nextErrors);
    if (!Object.keys(nextErrors).length) next();
  };
  return (
    <main className="form-page"><div className="form-shell">
      <StepHeader current={3} title={`${data.petName || "Your pet"}’s wellbeing comes first`} subtitle="These questions help us highlight where professional guidance may be useful." onBack={back} />
      <Notice title="Your pet’s comfort comes first">
        PetPass does not replace professional advice. If you are unsure whether your pet should travel, please speak to a vet before booking.
      </Notice>
      <div className="required-note"><span aria-hidden="true">*</span> Please answer every question. Choose “Unsure” whenever that feels most accurate.</div>
      <div className="form-card welfare-card">
        {questions.map(({ key, label }) => <ChoiceGroup key={key} label={label} value={data[key]} options={["Yes", "No", "Unsure"]} onChange={(v) => update(key, v)} error={errors[key]} />)}
      </div>
      <div className="form-actions"><Button variant="secondary" onClick={back}>Back</Button><Button onClick={submit}>Generate my timeline <span>→</span></Button></div>
    </div></main>
  );
}

function DashboardHeader({ data, tasks, statuses, go }: { data: FormData; tasks: Task[]; statuses: Record<string, Status>; go: (s: Screen) => void }) {
  const done = tasks.filter((task) => statuses[task.id] === "Completed").length;
  const pct = Math.round((done / tasks.length) * 100);
  return (
    <section className="dashboard-hero">
      <div>
        <div className="eyebrow light"><Icon name="calendar" size={16} /> YOUR PERSONALISED PLAN</div>
        <Heading level={1}>{data.petName}’s travel timeline</Heading>
        <div className="trip-line"><span>{data.petType} · {data.breed}</span><b>•</b><span>{data.direction}</span><b>•</b><span>{formatDate(data.departure)}</span></div>
      </div>
      <Button variant="secondary" className="summary-button" onClick={() => go("summary")}>View trip summary <span>→</span></Button>
      <div className="overall-card">
        <div className="progress-ring" style={{ background: `conic-gradient(var(--mint) ${pct * 3.6}deg, rgba(255,255,255,.16) 0deg)` }}><span>{pct}%</span></div>
        <div><strong>{done} of {tasks.length} tasks complete</strong><span>{done === tasks.length ? "Everything is ready" : `${tasks.length - done} steps left to prepare`}</span></div>
        <Button variant="ghost" onClick={() => go("progress")}>See progress <Icon name="arrow" size={16} /></Button>
      </div>
    </section>
  );
}

function Timeline({ data, tasks, statuses, setStatus, openTask, go, soon }: { data: FormData; tasks: Task[]; statuses: Record<string, Status>; setStatus: (id: string, status: Status) => void; openTask: (task: Task) => void; go: (s: Screen) => void; soon: boolean }) {
  const [filter, setFilter] = useState<"All" | Category>("All");
  const filtered = filter === "All" ? tasks : tasks.filter((task) => task.category === filter);
  return (
    <main>
      <DashboardHeader data={data} tasks={tasks} statuses={statuses} go={go} />
      <div className="content-shell timeline-shell">
        {(data.health === "Yes" || data.conditions === "Yes") && <Notice type="warning" title="Extra professional advice recommended">Your pet may need extra professional advice before travelling. Speak to a vet before confirming travel.</Notice>}
        {soon && <Notice type="warning" title="Your departure date is close">Some requirements may be time sensitive. Please confirm with your vet, airline and official sources as soon as possible.</Notice>}
        <div className="timeline-toolbar">
          <div><span className="section-kicker">PREPARATION PLAN</span><Heading level={2}>Your next steps</Heading></div>
          <div className="filters" aria-label="Filter tasks">
            {(["All", ...Object.keys(categoryMeta)] as ("All" | Category)[]).map((item) => <Button key={item} variant="secondary" className={filter === item ? "filter-active" : ""} onClick={() => setFilter(item)}>{item === "All" ? "All tasks" : categoryMeta[item].short}</Button>)}
          </div>
        </div>
        <div className="timeline">
          {stages.map((stage, stageIndex) => {
            const stageTasks = filtered.filter((task) => task.stage === stageIndex);
            if (!stageTasks.length) return null;
            const dateLabel = getStageDate(data.departure, stageIndex);
            return (
              <section className="stage" key={stage.title}>
                <div className="stage-marker"><span>{stageIndex + 1}</span></div>
                <div className="stage-content">
                  <div className="stage-heading">
                    <div><span className="stage-time">{stage.timing}</span><Heading level={3}>{stage.title}</Heading></div>
                    <span className="date-chip">{dateLabel}</span>
                  </div>
                  <div className="task-list">
                    {stageTasks.map((task) => {
                      const status = statuses[task.id] || "Not started";
                      return (
                        <div className={`task-card ${status === "Completed" ? "task-complete" : ""} ${task.urgent ? "task-urgent" : ""}`} key={task.id}>
                          {React.createElement("input", {
                            type: "checkbox",
                            className: "task-check",
                            checked: status === "Completed",
                            onChange: () => setStatus(task.id, status === "Completed" ? "Not started" : "Completed"),
                            "aria-label": `Mark ${task.title} ${status === "Completed" ? "not started" : "complete"}`,
                          })}
                          <Button variant="ghost" className="task-body" onClick={() => openTask(task)}>
                            <div className="task-meta"><span className={`category-dot category-${task.category.replace(/\s/g, "-").toLowerCase()}`} /><span>{categoryMeta[task.category].label}</span>{status === "In progress" && <span className="status-badge">In progress</span>}{task.urgent && <span className="urgent-badge">Time sensitive</span>}</div>
                            <strong>{task.title}</strong>
                            <span>{task.summary}</span>
                          </Button>
                          <Button variant="ghost" className="task-arrow" onClick={() => openTask(task)} aria-label={`Open ${task.title}`}><Icon name="arrow" /></Button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
        <Notice title="Always confirm before you travel">This plan is general preparation support, not live official guidance. Confirm route requirements with official sources, your airline, and your vet.</Notice>
        <div className="end-actions"><Button variant="secondary" onClick={() => go("guidance")}><Icon name="plane" /> Airline & carrier guide</Button><Button onClick={() => go("summary")}>Review trip summary <span>→</span></Button></div>
      </div>
    </main>
  );
}

function TaskDetail({ task, status, setStatus, close }: { task: Task; status: Status; setStatus: (status: Status) => void; close: () => void }) {
  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <aside className="task-panel" role="dialog" aria-modal="true" aria-label={task.title}>
        <div className="panel-top"><div className="category-pill"><Icon name={categoryMeta[task.category].icon} size={16} />{categoryMeta[task.category].label}</div><Button variant="ghost" className="close-button" onClick={close} aria-label="Close task"><Icon name="close" /></Button></div>
        <div className="panel-scroll">
          <span className="section-kicker">{task.timing}</span>
          <Heading level={2}>{task.title}</Heading>
          <div className="detail-section"><Heading level={4}>Why this matters</Heading><div className="muted">{task.why}</div></div>
          <div className="detail-section"><Heading level={4}>What you should do</Heading><div className="muted">{task.action}</div></div>
          <div className="detail-section"><Heading level={4}>Confirm with</Heading><ul className="confirm-list">{task.confirm.map((item) => <li key={item}><span><Icon name="check" size={14} /></span>{item}</li>)}</ul></div>
          <div className="detail-section">
            <Heading level={4}>Task status</Heading>
            <div className="status-options">
              {(["Not started", "In progress", "Completed"] as Status[]).map((item) => <Button key={item} variant="secondary" className={status === item ? "status-selected" : ""} onClick={() => setStatus(item)}>{item === "Completed" && <Icon name="check" size={15} />}{item}</Button>)}
            </div>
          </div>
        </div>
        <div className="panel-footer"><Button className="full-button" onClick={() => { setStatus(status === "Completed" ? "Not started" : "Completed"); if (status !== "Completed") setTimeout(close, 250); }}>{status === "Completed" ? "Reopen task" : "Mark as complete"}</Button></div>
      </aside>
    </div>
  );
}

function Progress({ data, tasks, statuses, go, generateReport, saveProgress }: { data: FormData; tasks: Task[]; statuses: Record<string, Status>; go: (s: Screen) => void; generateReport: () => void; saveProgress: () => boolean }) {
  const done = tasks.filter((task) => statuses[task.id] === "Completed").length;
  const pct = Math.round((done / tasks.length) * 100);
  const [saveMessage, setSaveMessage] = useState("");
  const save = () => setSaveMessage(saveProgress() ? "Progress saved on this device." : "Progress could not be saved in this browser.");
  return (
    <main className="sub-page"><div className="content-shell">
      <Button variant="ghost" className="back-button" onClick={() => go("timeline")}>← Back to timeline</Button>
      <div className="page-title"><span className="section-kicker">PROGRESS TRACKER</span><Heading level={1}>You’re making progress</Heading><div className="lead compact">Every completed step brings {data.petName} closer to a well-prepared journey.</div></div>
      <div className="progress-summary">
        <div className="big-progress"><span>{done}</span><small>of {tasks.length}<br />tasks complete</small></div>
        <div className="progress-summary-main"><div><strong>{pct}% ready</strong><span>{pct >= 75 ? "Nearly there — keep going." : "A clear plan, one task at a time."}</span></div><ProgressBar value={pct} /></div>
      </div>
      <div className="report-toolbar">
        <div><Heading level={3}>Keep or share your current progress</Heading><span>Your report can be generated before every task is complete.</span>{saveMessage && <strong role="status">{saveMessage}</strong>}</div>
        <div><Button variant="secondary" onClick={save}><Icon name="file" size={17} /> Save Progress</Button><Button onClick={generateReport}><Icon name="file" size={17} /> Generate Travel Report</Button></div>
      </div>
      <div className="category-progress">
        {(Object.keys(categoryMeta) as Category[]).map((category) => {
          const categoryTasks = tasks.filter((task) => task.category === category);
          const categoryDone = categoryTasks.filter((task) => statuses[task.id] === "Completed").length;
          const value = Math.round((categoryDone / categoryTasks.length) * 100);
          return <div className="progress-card" key={category}>
            <div className="progress-card-icon"><Icon name={categoryMeta[category].icon} /></div>
            <div className="progress-card-main"><div><Heading level={3}>{categoryMeta[category].label}</Heading><span>{categoryDone} of {categoryTasks.length} complete</span></div><ProgressBar value={value} small /></div>
            <strong>{value}%</strong>
          </div>;
        })}
      </div>
      <div className="encouragement"><div className="encourage-icon"><Icon name="paw" size={30} /></div><div><Heading level={3}>{done ? "Nice work — keep the momentum going." : "Your plan is ready when you are."}</Heading><span>{tasks.length - done} tasks remain. Start with anything marked time sensitive.</span></div><Button onClick={() => go("timeline")}>Continue timeline <span>→</span></Button></div>
    </div></main>
  );
}

const guidanceItems = [
  ["Does the airline accept pets on this route?", "Ask whether pets are accepted on your exact flight and aircraft, not just the airline generally."],
  ["How can my pet travel?", "Confirm whether in-cabin, checked baggage, or cargo travel is available for your route and pet."],
  ["What carrier size is allowed?", "Request current maximum dimensions, construction rules, ventilation requirements, and labelling instructions."],
  ["Are there weight limits?", "Ask whether the stated limit includes the combined weight of your pet and carrier."],
  ["Are there breed restrictions?", "Share your pet’s full breed and ask about any health, snub-nosed breed, or mixed-breed restrictions."],
  ["Are there temperature restrictions?", "Ask about seasonal embargoes, forecast thresholds, and what happens if conditions change."],
  ["Where and when do we check in?", "Confirm terminal, check-in desk or cargo facility, arrival time, and handover process."],
  ["What fees apply?", "Request the current total cost and ask when, where, and how it must be paid."],
  ["Which documents will they check?", "Ask for a written list, then compare it with current official government guidance."],
];

const guidanceSteps = [
  {
    title: "Route and Airline Check",
    description: "Confirm that your exact route works for your pet before you book.",
    icon: "plane",
    action: "View details",
    taskIds: ["airline-research", "restrictions", "choose-carrier", "recheck-airline"],
    points: ["Confirm pets are accepted on the selected flight and aircraft.", "Compare cabin, hold, or cargo options for your pet.", "Check carrier or crate dimensions, weight, and construction rules.", "Ask about booking deadlines, fees, check-in, and seasonal limits."],
  },
  {
    title: "Government Requirements",
    description: "Organise departure and arrival requirements using current official sources.",
    icon: "file",
    action: "Review checklist",
    taskIds: ["requirements", "microchip", "rabies", "certificate-timing", "record-copies"],
    points: ["Review export guidance for the departure country.", "Review import guidance for the destination country.", "Check microchip, vaccination, and health certificate requirements.", "Verify every requirement with current official authorities."],
  },
  {
    title: "Vet Preparation",
    description: "Plan professional checks and time-sensitive documents with your vet.",
    icon: "heart",
    action: "Plan vet visit",
    taskIds: ["vet-discussion", "vet-appointments", "fit-to-travel"],
    points: ["Book a vet appointment early and share your itinerary.", "Verify microchip and vaccination records.", "Prepare health certificates only within confirmed timing windows.", "Ask whether flying is appropriate for your pet’s individual needs."],
  },
  {
    title: "Travel Day",
    description: "Keep the day calm with documents, supplies, and check-in details ready.",
    icon: "bag",
    action: "Open travel checklist",
    taskIds: ["pack-documents", "pack-supplies", "review-plan", "arrive-early", "documents-accessible", "follow-checkin"],
    points: ["Carry original documents and accessible backup copies.", "Follow airline check-in and animal identification instructions.", "Prepare approved food, water, bedding, and carrier items.", "Arrive early and keep airline, vet, and emergency contacts handy."],
  },
  {
    title: "Confidence Check",
    description: "Review anything that still feels uncertain before departure.",
    icon: "check",
    action: "Get help",
    taskIds: ["final-airline", "pack-documents", "review-plan"],
    points: ["Recheck document timing and vaccination validity.", "Confirm airline rules and carrier dimensions one final time.", "Review airport check-in, handover, and contingency plans.", "Return to incomplete tasks or ask the relevant professional for help."],
  },
];

const helpItems = [
  ["Which source should I trust?", "Use current official government guidance for border requirements, your airline for flight and carrier rules, and your vet for your pet’s health and document preparation."],
  ["Why do certificate dates matter?", "Some documents may only be accepted when issued within a specific period. Confirm the current timing with official authorities and your vet before booking appointments."],
  ["What if my airline has different advice?", "Ask the airline to clarify its own transport rules, but use official government sources for entry and exit requirements. You may need to satisfy both."],
  ["What if I cannot complete a task?", "Leave it incomplete, open its details, and contact the listed airline, vet, or official authority. Do not guess or rely on an old checklist."],
];

function Guidance({ data, tasks, statuses, setStatus, go, generateReport }: { data: FormData; tasks: Task[]; statuses: Record<string, Status>; setStatus: (id: string, status: Status) => void; go: (s: Screen) => void; generateReport: () => void }) {
  const [openStep, setOpenStep] = useState(-1);
  const [openHelp, setOpenHelp] = useState(-1);
  const updateStep = (step: typeof guidanceSteps[number]) => {
    const relevant = step.taskIds.filter((id) => tasks.some((task) => task.id === id));
    const complete = relevant.every((id) => statuses[id] === "Completed");
    relevant.forEach((id) => setStatus(id, complete ? "Not started" : "Completed"));
  };
  return (
    <main className="sub-page guidance-page"><div className="content-shell">
      <Button variant="ghost" className="back-button" onClick={() => go("timeline")}>← Back to timeline</Button>
      <div className="guidance-menu-header">
        <div><span className="section-kicker">STEP-BY-STEP TRAVEL GUIDE</span><Heading level={1}>Choose what you need help with</Heading><div className="lead compact">Select one of five preparation steps for {data.petName || "your pet"}. Details stay hidden until you open an option.</div></div>
        <Button variant="secondary" onClick={() => document.getElementById("guidance-help")?.scrollIntoView({ behavior: "smooth" })}>Help & more information ↓</Button>
      </div>
      <section className="guidance-section">
        <div className="guidance-options-meta"><span>Choose a step to view its checklist</span><strong>{guidanceSteps.filter((step) => step.taskIds.filter((id) => tasks.some((task) => task.id === id)).every((id) => statuses[id] === "Completed")).length} of 5 complete</strong></div>
        <div className="guidance-step-list">
          {guidanceSteps.map((step, index) => {
            const relevant = step.taskIds.filter((id) => tasks.some((task) => task.id === id));
            const complete = relevant.every((id) => statuses[id] === "Completed");
            return <article className={`guidance-step ${openStep === index ? "guidance-step-open" : ""} ${complete ? "guidance-step-complete" : ""}`} key={step.title}>
              <Button variant="ghost" className="guidance-step-main" onClick={() => setOpenStep(openStep === index ? -1 : index)} aria-expanded={openStep === index}>
                <span className="guidance-number">{complete ? <Icon name="check" size={18} /> : index + 1}</span>
                <span className="guidance-step-icon"><Icon name={step.icon} size={24} /></span>
                <span className="guidance-step-copy"><small>STEP {index + 1}</small><strong>{step.title}</strong><span>{step.description}</span></span>
                <span className="step-action">{step.action} <span>{openStep === index ? "−" : "+"}</span></span>
                <span className="guidance-paw" aria-hidden="true"><Icon name="paw" size={22} /></span>
              </Button>
              {openStep === index && <div className="guidance-step-details">
                <ul className="step-checklist">{step.points.map((point) => <li key={point}><span><Icon name="check" size={14} /></span>{point}</li>)}</ul>
                {index === 0 && <div className="airline-questions"><strong>Useful airline questions</strong>{guidanceItems.slice(0, 4).map(([title]) => <span key={title}>{title}</span>)}</div>}
                <div className="step-detail-actions"><Button variant={complete ? "secondary" : "primary"} onClick={() => updateStep(step)}>{complete ? "Mark as incomplete" : "Mark applicable tasks complete"}</Button><Button variant="ghost" onClick={() => go("timeline")}>View related timeline tasks <Icon name="arrow" size={16} /></Button></div>
              </div>}
            </article>;
          })}
        </div>
      </section>
      <section className="help-section" id="guidance-help">
        <div className="help-heading"><div className="help-icon"><Icon name="heart" size={28} /></div><div><span className="section-kicker">HELP & MORE INFORMATION</span><Heading level={2}>Still unsure? Start here.</Heading><div className="muted">Short answers to common questions, with clear reminders about who can confirm each requirement.</div></div></div>
        <Notice type="warning" title="Rules and policies can change">Confirm current requirements with official government authorities, {data.airline || "your airline"}, and your vet. PetPass does not retrieve live regulations.</Notice>
        <div className="help-grid">
          {helpItems.map(([title, copy], index) => <div className={`help-item ${openHelp === index ? "help-item-open" : ""}`} key={title}>
            <Button variant="ghost" onClick={() => setOpenHelp(openHelp === index ? -1 : index)} aria-expanded={openHelp === index}><strong>{title}</strong><span>{openHelp === index ? "−" : "+"}</span></Button>
            {openHelp === index && <div className="help-copy">{copy}</div>}
          </div>)}
        </div>
        <div className="help-actions"><Button variant="secondary" onClick={() => go("timeline")}>Review incomplete tasks</Button><Button onClick={() => go("summary")}>Open final review <span>→</span></Button></div>
      </section>
      <div className="report-cta"><div><span className="section-kicker">CONFIDENCE CHECK</span><Heading level={3}>Ready to review the full picture?</Heading><div className="muted">Generate a report at any stage, including incomplete and unverified items.</div></div><Button onClick={generateReport}><Icon name="file" size={17} /> Generate Travel Report</Button></div>
    </div></main>
  );
}

function Summary({ data, tasks, statuses, go, soon, generateReport }: { data: FormData; tasks: Task[]; statuses: Record<string, Status>; go: (s: Screen) => void; soon: boolean; generateReport: () => void }) {
  const done = tasks.filter((task) => statuses[task.id] === "Completed").length;
  const outstanding = tasks.filter((task) => statuses[task.id] !== "Completed").slice(0, 5);
  const pct = Math.round((done / tasks.length) * 100);
  return (
    <main className="sub-page summary-page"><div className="content-shell">
      <Button variant="ghost" className="back-button" onClick={() => go("timeline")}>← Back to timeline</Button>
      <div className="page-title"><span className="section-kicker">TRAVEL PREPARATION SUMMARY</span><Heading level={1}>{data.petName}’s trip at a glance</Heading><div className="lead compact">Everything important, gathered in one place.</div></div>
      <div className="summary-grid">
        <section className="trip-card">
          <div className="pet-avatar"><Icon name="paw" size={30} /></div>
          <div><Heading level={2}>{data.petName}</Heading><span>{data.petType} · {data.breed} · {data.age} years</span></div>
          <div className="trip-details">
            <div><small>ROUTE</small><strong>{data.direction}</strong></div>
            <div><small>DEPARTURE</small><strong>{formatDate(data.departure)}</strong></div>
            <div><small>AIRLINE</small><strong>{data.airline || "Not selected yet"}</strong></div>
            <div><small>TRAVEL METHOD</small><strong>{data.method}</strong></div>
          </div>
        </section>
        <section className="readiness-card">
          <div className="progress-ring large-ring" style={{ background: `conic-gradient(var(--mint-dark) ${pct * 3.6}deg, var(--sand) 0deg)` }}><span>{pct}%</span></div>
          <div><span className="section-kicker">OVERALL READINESS</span><Heading level={2}>{done} of {tasks.length} tasks complete</Heading><div className="muted">{tasks.length - done} tasks still need your attention.</div></div>
        </section>
      </div>
      {(soon || data.health === "Yes" || data.conditions === "Yes") && <Notice type="warning" title="Important reminder">{soon ? "Your departure is close, so confirm time-sensitive steps now. " : ""}{data.health === "Yes" || data.conditions === "Yes" ? "Speak to your vet about your pet’s individual travel risks before confirming the trip." : ""}</Notice>}
      <section className="outstanding">
        <div className="section-title-row"><div><span className="section-kicker">PRIORITY TASKS</span><Heading level={2}>What still needs attention</Heading></div><Button variant="ghost" onClick={() => go("timeline")}>See full timeline <Icon name="arrow" size={16} /></Button></div>
        {outstanding.length ? <div className="outstanding-list">{outstanding.map((task) => <div key={task.id}><span className="empty-check" /><div><strong>{task.title}</strong><span>{task.timing} · {categoryMeta[task.category].label}</span></div></div>)}</div> : <div className="all-done"><Icon name="check" /> All tasks are complete. Reconfirm details before departure.</div>}
      </section>
      <div className="summary-links"><Button variant="secondary" onClick={() => go("timeline")}><Icon name="calendar" /> Full preparation timeline</Button><Button variant="secondary" onClick={() => go("guidance")}><Icon name="plane" /> Airline & carrier guidance</Button></div>
      <div className="report-cta"><div><span className="section-kicker">TRAVEL READINESS REPORT</span><Heading level={3}>Save a clear record of your preparation</Heading><div className="muted">Your report will show completed, pending, and unverified items.</div></div><Button onClick={generateReport}><Icon name="file" size={17} /> Generate Travel Report</Button></div>
      <Notice title="Planning support, not official advice">PetPass is a planning support tool. It does not replace official government guidance, airline rules or veterinary advice. Requirements can change, so users should confirm all information with their vet, airline and official sources before travelling.</Notice>
    </div></main>
  );
}

const reportSections: { title: string; categories: Category[] }[] = [
  { title: "Airline and route preparation", categories: ["Airline checks"] },
  { title: "Government requirements checklist", categories: ["Documents"] },
  { title: "Veterinary preparation", categories: ["Vet tasks", "Welfare"] },
  { title: "Travel day checklist", categories: ["Travel day"] },
];

function taskStatus(task: Task, statuses: Record<string, Status>) {
  return statuses[task.id] || "Not started";
}

async function downloadTravelReport(data: FormData, tasks: Task[], statuses: Record<string, Status>, generatedAt: Date) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const margin = 18;
  const width = 174;
  let y = 20;
  const clean = (value: string) => value.replace(/[’]/g, "'").replace(/[–—]/g, "-").replace(/↔/g, "<->");
  const ensureSpace = (needed: number) => {
    if (y + needed > 278) {
      doc.addPage();
      y = 20;
    }
  };
  const addText = (text: string, size = 10, weight: "normal" | "bold" = "normal", indent = 0) => {
    doc.setFont("helvetica", weight);
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(clean(text), width - indent);
    ensureSpace(lines.length * 5 + 2);
    doc.text(lines, margin + indent, y);
    y += lines.length * 5 + 2;
  };
  const addSection = (title: string) => {
    ensureSpace(14);
    y += 4;
    doc.setDrawColor(207, 225, 218);
    doc.line(margin, y, margin + width, y);
    y += 7;
    addText(title, 14, "bold");
  };
  const completed = tasks.filter((task) => taskStatus(task, statuses) === "Completed").length;
  const inProgress = tasks.filter((task) => taskStatus(task, statuses) === "In progress").length;
  const unverified = tasks.length - completed - inProgress;
  const pct = Math.round((completed / tasks.length) * 100);
  const next = tasks.filter((task) => taskStatus(task, statuses) !== "Completed").slice(0, 5);

  doc.setFillColor(234, 243, 239);
  doc.roundedRect(12, 10, 186, 34, 4, 4, "F");
  doc.setTextColor(22, 79, 67);
  addText("PETPASS", 10, "bold");
  addText("Travel Readiness Report", 22, "bold");
  doc.setTextColor(25, 58, 53);
  y = 53;
  addText(`Generated: ${generatedAt.toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" })}`, 9);

  addSection("Pet and travel summary");
  addText(`Pet: ${data.petName || "Not provided"} | Type: ${data.petType || "Not provided"} | Breed: ${data.breed || "Not provided"}`);
  addText(`Age: ${data.age ? `${data.age} years` : "Not provided"} | Weight: ${data.weight ? `${data.weight} kg` : "Not provided"}`);
  addText(`Route: ${data.direction || "Not provided"} | Departure: ${formatDate(data.departure)}`);
  addText(`Airline: ${data.airline || "Not selected"} | Travel method: ${data.method || "Not provided"}`);

  addSection("Overall progress");
  addText(`${pct}% prepared - ${completed} completed, ${inProgress} pending, ${unverified} not started or unverified.`, 11, "bold");

  reportSections.forEach((section) => {
    addSection(section.title);
    tasks.filter((task) => section.categories.includes(task.category)).forEach((task) => {
      addText(`[${taskStatus(task, statuses)}] ${task.title}`, 9, taskStatus(task, statuses) === "Completed" ? "bold" : "normal", 3);
    });
  });

  addSection("Completed, pending, and unverified items");
  (["Completed", "In progress", "Not started"] as Status[]).forEach((status) => {
    const count = tasks.filter((task) => taskStatus(task, statuses) === status).length;
    addText(`${status === "Not started" ? "Not started / unverified" : status}: ${count}`, 10, "bold");
  });

  addSection("Recommended next steps");
  if (next.length) next.forEach((task, index) => addText(`${index + 1}. ${task.title} - confirm with ${task.confirm.join(", ")}.`, 9));
  else addText("All listed tasks are complete. Reconfirm time-sensitive details before departure.", 9);

  addSection("Important verification disclaimer");
  addText("This report records planning progress only. It is not proof of legal compliance, live government guidance, airline approval, or veterinary clearance. Requirements and policies can change. Confirm all unverified and time-sensitive information with official government authorities, your airline, and your veterinary professional before travel.", 9);
  doc.save(`PetPass-${(data.petName || "Travel").replace(/[^a-z0-9]+/gi, "-")}-Readiness-Report.pdf`);
}

function ReportPreview({ data, tasks, statuses, close, backToChecklist }: { data: FormData; tasks: Task[]; statuses: Record<string, Status>; close: () => void; backToChecklist: () => void }) {
  const generatedAt = useMemo(() => new Date(), []);
  const completed = tasks.filter((task) => taskStatus(task, statuses) === "Completed").length;
  const inProgress = tasks.filter((task) => taskStatus(task, statuses) === "In progress").length;
  const unverified = tasks.length - completed - inProgress;
  const pct = Math.round((completed / tasks.length) * 100);
  const next = tasks.filter((task) => taskStatus(task, statuses) !== "Completed").slice(0, 4);
  return (
    <div className="report-backdrop">
      <section className="report-preview" role="dialog" aria-modal="true" aria-label="Travel readiness report">
        <div className="report-actions">
          <Button variant="ghost" onClick={close} aria-label="Close report"><Icon name="close" /></Button>
          <div><Button variant="secondary" onClick={() => downloadTravelReport(data, tasks, statuses, generatedAt)}><Icon name="file" size={17} /> Download PDF</Button><Button variant="secondary" onClick={() => window.print()}><Icon name="file" size={17} /> Print Report</Button><Button onClick={backToChecklist}>Back to Checklist</Button></div>
        </div>
        <div className="report-paper">
          <header className="report-header">
            <div><span className="section-kicker">PETPASS · TRAVEL READINESS REPORT</span><Heading level={1}>{data.petName ? `${data.petName}’s` : "Your"} travel report</Heading><div className="muted">Generated {generatedAt.toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" })}</div></div>
            <div className="report-score"><strong>{pct}%</strong><span>prepared</span></div>
          </header>
          <section className="report-summary-grid">
            <div><span>PET</span><strong>{data.petName || "Not provided"}</strong><small>{[data.petType, data.breed, data.age ? `${data.age} years` : ""].filter(Boolean).join(" · ") || "Details not provided"}</small></div>
            <div><span>ROUTE</span><strong>{data.direction || "Not provided"}</strong><small>{formatDate(data.departure)}</small></div>
            <div><span>AIRLINE & METHOD</span><strong>{data.airline || "Airline not selected"}</strong><small>{data.method || "Travel method not provided"}</small></div>
          </section>
          <section className="report-status-row">
            <div><strong>{completed}</strong><span>Completed</span></div><div><strong>{inProgress}</strong><span>Pending</span></div><div><strong>{unverified}</strong><span>Not started / unverified</span></div>
          </section>
          {reportSections.map((section) => {
            const sectionTasks = tasks.filter((task) => section.categories.includes(task.category));
            return <section className="report-section" key={section.title}>
              <div className="report-section-title"><Heading level={2}>{section.title}</Heading><span>{sectionTasks.filter((task) => taskStatus(task, statuses) === "Completed").length} of {sectionTasks.length} complete</span></div>
              <div className="report-checklist">{sectionTasks.map((task) => {
                const status = taskStatus(task, statuses);
                return <div key={task.id}><span className={`report-check report-check-${status.toLowerCase().replace(/\s/g, "-")}`}>{status === "Completed" ? <Icon name="check" size={14} /> : ""}</span><div><strong>{task.title}</strong><small>{status === "Not started" ? "Not started · requirement remains unverified" : status}</small></div></div>;
              })}</div>
            </section>;
          })}
          <section className="report-section report-next">
            <Heading level={2}>Recommended next steps</Heading>
            {next.length ? <ol>{next.map((task) => <li key={task.id}><strong>{task.title}</strong><span>Confirm with {task.confirm.join(", ")}.</span></li>)}</ol> : <div className="all-done"><Icon name="check" /> All tasks are complete. Reconfirm time-sensitive details before departure.</div>}
          </section>
          <footer className="report-disclaimer"><Icon name="alert" size={20} /><div><strong>Official requirements must still be verified</strong><span>This report records planning progress only. It is not proof of legal compliance, live government guidance, airline approval, or veterinary clearance. Confirm current requirements with official authorities, your airline, and your veterinary professional before travel.</span></div></footer>
        </div>
      </section>
    </div>
  );
}

function formatDate(date: string) {
  if (!date) return "Date not set";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${date}T12:00:00`));
}

function getStageDate(departure: string, stage: number) {
  if (!departure) return stages[stage].timing;
  const offsets = [-90, -49, -20, -5, 0, 1];
  const date = new Date(`${departure}T12:00:00`);
  date.setDate(date.getDate() + offsets[stage]);
  if (date < new Date() && stage < 4) return "Start now";
  return stage === 5 ? `From ${new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(date)}` : new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(date);
}

const progressStorageKey = "petpass-saved-progress";

function readSavedProgress(): { data?: FormData; statuses?: Record<string, Status> } {
  if (typeof window === "undefined") return {};
  try {
    const saved = window.localStorage.getItem(progressStorageKey);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

function App() {
  const savedProgress = useMemo(() => readSavedProgress(), []);
  const [screen, setScreen] = useState<Screen>("landing");
  const [data, setData] = useState<FormData>(() => ({ ...initialForm, ...savedProgress.data }));
  const [statuses, setStatuses] = useState<Record<string, Status>>(() => savedProgress.statuses || {});
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const daysUntil = data.departure ? Math.ceil((new Date(`${data.departure}T12:00:00`).getTime() - Date.now()) / 86400000) : 999;
  const soon = daysUntil <= 45;
  const tasks = useMemo(() => {
    const personal: Task[] = [];
    if (data.petType === "Dog") personal.push({
      id: "dog-treatment", stage: 1, title: "Ask about route-specific dog treatments", timing: "6–8 weeks before", summary: "Check whether any treatment applies to your route.", why: "Some routes may have dog-specific treatment and timing rules.", action: "Ask your vet and check current official guidance for your exact route.", confirm: ["Your vet", "Official government guidance"], category: "Vet tasks",
    }, {
      id: "dog-risk", stage: 0, title: "Discuss breed, size, and temperature risks", timing: "Before booking", summary: "Ask how the journey conditions may affect your dog.", why: "Breed, body size, and temperature can influence travel risk.", action: "Discuss your dog’s individual risk profile with your vet and chosen airline.", confirm: ["Your vet", "Your chosen airline"], category: "Welfare",
    });
    if (data.petType === "Cat") personal.push({
      id: "cat-carrier-rules", stage: 0, title: "Check cat carrier rules for your flight", timing: "Before booking", summary: "Confirm airline dimensions, structure, and placement rules.", why: "Carrier rules vary and can affect in-cabin or hold eligibility.", action: "Ask the airline for current cat carrier requirements for your exact flight.", confirm: ["Your chosen airline"], category: "Airline checks",
    }, {
      id: "cat-calm-carrier", stage: 1, title: "Create a calm, familiar carrier space", timing: "Begin 6–8 weeks before", summary: "Use familiar scent and gradual positive practice.", why: "Cats often cope better when their carrier feels safe and familiar.", action: "Leave the carrier accessible at home and build positive associations without forcing interaction.", confirm: ["Your vet or qualified feline behaviourist"], category: "Welfare",
    });
    if (data.health === "Yes" || data.conditions === "Yes" || data.vulnerable === "Yes") personal.push({
      id: "extra-vet-advice", stage: 0, title: "Book an individual travel risk assessment", timing: "Before confirming travel", summary: "Get professional advice tailored to your pet’s health.", why: "Existing conditions or life stage can make flying higher risk.", action: "Speak to your vet about whether travel is appropriate and what safeguards or alternatives to consider.", confirm: ["Your vet"], category: "Vet tasks", urgent: true,
    });
    if (data.carrier !== "Yes" || data.crateComfort !== "Yes") personal.push({
      id: "training-plan", stage: 0, title: "Build a gradual carrier training plan", timing: "Start now", summary: "Practise in short, calm sessions at your pet’s pace.", why: "Your answers suggest your pet may benefit from extra preparation.", action: "Start with the carrier open, reward calm investigation, and gradually build duration.", confirm: ["Your vet or qualified behaviourist"], category: "Welfare", urgent: soon,
    });
    return [...baseTasks, ...personal].sort((a, b) => a.stage - b.stage);
  }, [data.petType, data.health, data.conditions, data.vulnerable, data.carrier, data.crateComfort, soon]);

  const update = (key: keyof FormData, value: string) => setData((current) => ({ ...current, [key]: value }));
  const setStatus = (id: string, status: Status) => setStatuses((current) => ({ ...current, [id]: status }));
  const saveProgress = () => {
    try {
      window.localStorage.setItem(progressStorageKey, JSON.stringify({ data, statuses, savedAt: new Date().toISOString() }));
      return true;
    } catch {
      return false;
    }
  };
  const reset = () => {
    if (window.confirm("Start over? This will clear your trip details and task progress.")) {
      window.localStorage.removeItem(progressStorageKey);
      setData(initialForm); setStatuses({}); setSelectedTask(null); setMenuOpen(false); setReportOpen(false); setScreen("landing");
    }
  };

  return (
    <div className="app">
      <AppHeader screen={screen} go={setScreen} reset={reset} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      {screen === "landing" && <Landing start={() => setScreen("pet")} />}
      {screen === "pet" && <PetForm data={data} update={update} next={() => setScreen("travel")} back={() => setScreen("landing")} />}
      {screen === "travel" && <TravelForm data={data} update={update} next={() => setScreen("welfare")} back={() => setScreen("pet")} />}
      {screen === "welfare" && <WelfareForm data={data} update={update} next={() => setScreen("timeline")} back={() => setScreen("travel")} />}
      {screen === "timeline" && <Timeline data={data} tasks={tasks} statuses={statuses} setStatus={setStatus} openTask={setSelectedTask} go={setScreen} soon={soon} />}
      {screen === "progress" && <Progress data={data} tasks={tasks} statuses={statuses} go={setScreen} generateReport={() => setReportOpen(true)} saveProgress={saveProgress} />}
      {screen === "guidance" && <Guidance data={data} tasks={tasks} statuses={statuses} setStatus={setStatus} go={setScreen} generateReport={() => setReportOpen(true)} />}
      {screen === "summary" && <Summary data={data} tasks={tasks} statuses={statuses} go={setScreen} soon={soon} generateReport={() => setReportOpen(true)} />}
      {selectedTask && <TaskDetail task={selectedTask} status={statuses[selectedTask.id] || "Not started"} setStatus={(status) => setStatus(selectedTask.id, status)} close={() => setSelectedTask(null)} />}
      {reportOpen && <ReportPreview data={data} tasks={tasks} statuses={statuses} close={() => setReportOpen(false)} backToChecklist={() => { setReportOpen(false); setScreen("timeline"); }} />}
    </div>
  );
}

export default App;
