import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";

const bloodTypes = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

async function apiRequest(path, options = {}) {
  const token = sessionStorage.getItem("bloodlife-token");
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Something went wrong. Please try again.");
  }
  return data;
}

function Brand() {
  return (
    <Link className="brand" to="/" aria-label="BloodLife home">
      <span className="brand-mark" aria-hidden="true">♥</span>
      <span>blood<span className="brand-accent">life</span></span>
    </Link>
  );
}

function Header({ user, onLogout }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand />
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/donors">Find donors</NavLink>
          <NavLink to="/centres">Donation centres</NavLink>
          <NavLink to="/learn">Learn</NavLink>
        </nav>
        <div className="header-actions">
          {user ? (
            <>
              <span className="welcome-user">Hi, {user.name.split(" ")[0]}</span>
              <button className="button button-outline button-small" type="button" onClick={onLogout}>Log out</button>
            </>
          ) : (
            <>
              <Link className="login-link" to="/login">Log in</Link>
              <Link className="button button-small" to="/register">Become a donor</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <Brand />
        <p>Every drop makes a difference. Thank you for being here.</p>
        <span>© {new Date().getFullYear()} BloodLife</span>
      </div>
    </footer>
  );
}

function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow"><span className="eyebrow-dot" /> DONATE BLOOD. SHARE LIFE.</span>
          <h1>Your kindness<br />can be someone&apos;s <em>tomorrow.</em></h1>
          <p>One donation can help save up to three lives. Find a donor, become one, or get help when it matters most.</p>
          <div className="hero-actions">
            <Link className="button" to="/register">Become a donor <span aria-hidden="true">→</span></Link>
            <Link className="button button-light" to="/request">Request blood</Link>
          </div>
          <div className="hero-note"><span className="note-icon">✳</span> A community that shows up for one another.</div>
        </div>
        <div className="hero-art" aria-label="Blood donation saves lives">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-heart">♥</div>
          <div className="art-drop">✦</div>
          <div className="art-tag tag-top"><span>O−</span> UNIVERSAL DONOR</div>
          <div className="art-tag tag-bottom"><span>1 → 3</span> LIVES TOUCHED</div>
          <div className="art-spark spark-one">✳</div>
          <div className="art-spark spark-two">✦</div>
        </div>
      </section>

      <section className="quick-stats" aria-label="Blood donation facts">
        <div><strong>01</strong><span>Donation can help<br />save up to 3 lives</span></div>
        <div><strong>02</strong><span>Blood is needed<br />every single day</span></div>
        <div><strong>03</strong><span>Every blood type<br />can make a difference</span></div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div><span className="eyebrow">HOW BLOODLIFE HELPS</span><h2>Small steps. <em>Real impact.</em></h2></div>
          <p>Whether you&apos;re ready to give or looking for support, you&apos;re in the right place.</p>
        </div>
        <div className="feature-grid">
          <Link className="feature-card" to="/register">
            <span className="feature-icon icon-red">♥</span><span className="feature-number">01 / GIVE</span>
            <h3>Become a donor</h3><p>Join our donor community and let people nearby know you&apos;re ready to help.</p>
            <span className="feature-link">Register as a donor <b>↗</b></span>
          </Link>
          <Link className="feature-card" to="/donors">
            <span className="feature-icon icon-peach">⌕</span><span className="feature-number">02 / FIND</span>
            <h3>Find a donor</h3><p>Search registered donors by blood group and city when time is precious.</p>
            <span className="feature-link">Search donors <b>↗</b></span>
          </Link>
          <Link className="feature-card" to="/appointment">
            <span className="feature-icon icon-yellow">＋</span><span className="feature-number">03 / VISIT</span>
            <h3>Plan a donation</h3><p>Choose a day and your preferred centre to schedule your next donation.</p>
            <span className="feature-link">Make an appointment <b>↗</b></span>
          </Link>
        </div>
      </section>

      <section className="process-band">
        <div className="process-copy"><span className="eyebrow">YOUR FIRST DONATION</span><h2>Good to know<br />before you go.</h2><p>Donating is a simple, guided process. A medical professional will check your eligibility at the centre.</p><Link className="text-link" to="/learn">Learn about donating <span>→</span></Link></div>
        <div className="process-list">
          <div><span>01</span><div><h3>Register</h3><p>Share a few details to join the donor community.</p></div></div>
          <div><span>02</span><div><h3>Get screened</h3><p>Centre staff will check your health and blood type.</p></div></div>
          <div><span>03</span><div><h3>Make a difference</h3><p>Donate safely with trained medical professionals.</p></div></div>
        </div>
      </section>

      <section className="closing-cta">
        <div><span className="eyebrow">SOMEONE OUT THERE NEEDS YOU</span><h2>Be the reason<br />hope <em>arrives.</em></h2></div>
        <div><p>Take a moment today to join a community that cares.</p><Link className="button button-white" to="/register">I want to help <span>→</span></Link></div>
      </section>
    </>
  );
}

function PageIntro({ eyebrow, title, description }) {
  return <div className="page-intro"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>;
}

function Field({ label, name, type = "text", required = true, options, min, max, minLength, placeholder, defaultValue }) {
  return (
    <label className="form-field" htmlFor={name}>
      <span>{label}</span>
      {options ? (
        <select id={name} name={name} required={required} defaultValue={defaultValue || ""}>
          <option value="" disabled>{placeholder || "Choose an option"}</option>
          {options.map((option) => <option key={option.value || option} value={option.value || option}>{option.label || option}</option>)}
        </select>
      ) : type === "textarea" ? (
        <textarea id={name} name={name} required={required} placeholder={placeholder} rows="4" />
      ) : (
        <input id={name} name={name} type={type} required={required} min={min} max={max} minLength={minLength} placeholder={placeholder} />
      )}
    </label>
  );
}

function FormCard({ children, onSubmit, submitLabel, error, success, busy }) {
  return (
    <form className="form-card" onSubmit={onSubmit}>
      {children}
      {error && <p className="form-message form-error" role="alert">{error}</p>}
      {success && <p className="form-message form-success" role="status">{success}</p>}
      <button className="button form-submit" type="submit" disabled={busy}>{busy ? "Please wait…" : submitLabel} {!busy && <span>→</span>}</button>
    </form>
  );
}

function AuthPage({ register, onLogin }) {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const formData = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const { token, user } = await apiRequest(`/auth/${register ? "register" : "login"}`, {
        method: "POST",
        body: JSON.stringify(formData),
      });
      sessionStorage.setItem("bloodlife-token", token);
      onLogin(user);
      navigate("/donors");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="form-page">
      <PageIntro eyebrow={register ? "JOIN THE COMMUNITY" : "WELCOME BACK"} title={register ? "A little about you." : "Good to see you."} description={register ? "Create your donor profile and be there when someone needs you." : "Log in to your BloodLife account."} />
      <FormCard onSubmit={submit} submitLabel={register ? "Create donor profile" : "Log in"} error={error} busy={busy}>
        {register && <Field label="Full name" name="name" placeholder="e.g. Maya Thomas" />}
        <Field label="Email address" name="email" type="email" placeholder="you@example.com" />
        <Field label="Password" name="password" type="password" minLength={register ? 8 : undefined} placeholder={register ? "At least 8 characters" : "Your password"} />
        {register && <>
          <Field label="Blood group" name="bloodType" options={bloodTypes} />
          <div className="form-row">
            <Field label="Age" name="age" type="number" min="18" max="65" placeholder="18–65" />
            <Field label="City" name="city" placeholder="Your city" />
          </div>
        </>}
        <p className="form-switch">{register ? "Already a donor?" : "New to BloodLife?"} <Link to={register ? "/login" : "/register"}>{register ? "Log in" : "Create a donor profile"}</Link></p>
      </FormCard>
    </main>
  );
}

function DonorSearch() {
  const [donors, setDonors] = useState([]);
  const [searched, setSearched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function search(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const formData = new FormData(event.currentTarget);
    const query = new URLSearchParams();
    for (const [key, value] of formData) if (value) query.set(key, value);
    try {
      const result = await apiRequest(`/donors?${query}`);
      setDonors(result.donors);
      setSearched(true);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="content-page">
      <PageIntro eyebrow="FIND YOUR COMMUNITY" title={<>A helping hand<br />could be nearby.</>} description="Search the BloodLife donor community by blood group and city." />
      <form className="search-card" onSubmit={search}>
        <Field label="Blood group" name="bloodType" required={false} options={[{ value: "", label: "Any blood group" }, ...bloodTypes]} />
        <Field label="City" name="city" required={false} placeholder="Enter a city" />
        <button className="button" type="submit" disabled={busy}>{busy ? "Searching…" : "Find donors"} <span>⌕</span></button>
      </form>
      {error && <p className="form-message form-error" role="alert">{error}</p>}
      {searched && (
        <section className="results-section" aria-live="polite">
          <h2>{donors.length ? `${donors.length} ${donors.length === 1 ? "donor" : "donors"} found` : "No donors found yet"}</h2>
          {donors.length ? <div className="donor-grid">{donors.map((donor) => (
            <article className="donor-card" key={donor.id}>
              <span className="blood-badge">{donor.bloodType}</span>
              <div><h3>{donor.name}</h3><p>{donor.city}</p></div>
              <Link className="text-link" to="/request">Request blood <span>→</span></Link>
            </article>
          ))}</div> : <p className="empty-state">Try another blood group or city, or <Link to="/register">register as a donor</Link> to grow the community.</p>}
        </section>
      )}
      {!searched && <p className="search-privacy">Donor contact details are kept private. Create a blood request and our community can respond.</p>}
    </main>
  );
}

function RequestForm() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    const form = event.currentTarget;
    const formData = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const result = await apiRequest("/blood-requests", { method: "POST", body: JSON.stringify(formData) });
      setSuccess(`Your request has been received (reference ${result.requestId}).`);
      form.reset();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="form-page">
      <PageIntro eyebrow="WE'RE HERE TO HELP" title="Request blood." description="Share the details below so the BloodLife community can see what is needed." />
      <FormCard onSubmit={submit} submitLabel="Send blood request" error={error} success={success} busy={busy}>
        <Field label="Your name" name="name" placeholder="Full name" />
        <div className="form-row"><Field label="Email" name="email" type="email" placeholder="you@example.com" /><Field label="Phone" name="phone" type="tel" placeholder="Contact number" /></div>
        <div className="form-row"><Field label="Blood group needed" name="bloodType" options={bloodTypes} /><Field label="Units needed" name="units" type="number" min="1" max="20" placeholder="1" /></div>
        <Field label="City" name="city" placeholder="City where blood is needed" />
        <Field label="Hospital or care centre" name="hospital" placeholder="Facility name" />
        <Field label="Additional details (optional)" name="details" type="textarea" required={false} placeholder="Anything donors should know" />
      </FormCard>
    </main>
  );
}

function AppointmentForm() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    const form = event.currentTarget;
    const formData = Object.fromEntries(new FormData(event.currentTarget));
    try {
      await apiRequest("/appointments", { method: "POST", body: JSON.stringify(formData) });
      setSuccess("Your appointment request is saved. The centre will confirm the details with you.");
      form.reset();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="form-page">
      <PageIntro eyebrow="MAKE TIME TO GIVE" title="Plan your donation." description="Choose a date and centre. A centre representative will follow up to confirm your visit." />
      <FormCard onSubmit={submit} submitLabel="Request appointment" error={error} success={success} busy={busy}>
        <Field label="Full name" name="name" placeholder="Your name" />
        <div className="form-row"><Field label="Email" name="email" type="email" placeholder="you@example.com" /><Field label="Phone" name="phone" type="tel" placeholder="Contact number" /></div>
        <div className="form-row"><Field label="Blood group (if known)" name="bloodType" required={false} options={[{ value: "", label: "I don't know" }, ...bloodTypes]} /><Field label="Preferred date" name="date" type="date" min={today} /></div>
        <Field label="Preferred centre" name="centre" placeholder="Centre or hospital name and city" />
      </FormCard>
    </main>
  );
}

function Centres() {
  const [city, setCity] = useState("");
  return (
    <main className="content-page">
      <PageIntro eyebrow="FIND A PLACE TO DONATE" title={<>Your next good deed<br />is closer than you think.</>} description="Search for blood donation centres and hospitals near you using Maps." />
      <form className="centre-search" onSubmit={(event) => {
        event.preventDefault();
        if (city.trim()) window.open(`https://www.google.com/maps/search/blood+donation+centres+${encodeURIComponent(city.trim())}`, "_blank", "noopener,noreferrer");
      }}>
        <label className="form-field" htmlFor="centre-city"><span>Your city or area</span><input id="centre-city" value={city} onChange={(event) => setCity(event.target.value)} placeholder="e.g. Kochi, Kerala" required /></label>
        <button className="button" type="submit">Search on Maps <span>↗</span></button>
      </form>
      <div className="info-note"><span>✳</span><p>BloodLife does not verify external centre listings. Please contact the centre directly to confirm opening hours and donation eligibility.</p></div>
    </main>
  );
}

function Learn() {
  const topics = [
    { number: "01", title: "Who can donate?", body: "Eligibility varies by location and individual health. In general, donors should be in good health and meet the minimum age and weight requirements set by their local blood service. A medical professional will assess you before donation." },
    { number: "02", title: "What happens at a donation?", body: "Your identity and health history are checked first. Staff then screen your blood and guide you through the donation using sterile, single-use equipment. The process is supervised by trained professionals." },
    { number: "03", title: "How do I prepare?", body: "Follow your donation centre's instructions. In general, eat a balanced meal, drink water, bring identification, and tell staff about medicines or recent health changes." },
    { number: "04", title: "After your donation", body: "Take time to rest, have a snack and drink fluids. Follow the advice given by the donation team, and contact a healthcare professional if you feel unwell." },
  ];
  return (
    <main className="content-page learn-page">
      <PageIntro eyebrow="KNOW BEFORE YOU GO" title={<>A little knowledge<br />goes a long way.</>} description="Donation guidance can vary by country and by person. Your local donation centre is the authority on your eligibility." />
      <div className="learn-grid">{topics.map((topic) => <article className="learn-card" key={topic.number}><span>{topic.number}</span><h2>{topic.title}</h2><p>{topic.body}</p></article>)}</div>
      <div className="info-note"><span>♥</span><p>This information is general and not medical advice. For personal eligibility or health questions, speak with a qualified healthcare professional or your local blood service.</p></div>
    </main>
  );
}

function NotFound() {
  return <main className="content-page not-found"><PageIntro eyebrow="404" title="That page isn't here." description="Let's get you back to finding ways to help." /><Link className="button" to="/">Back to BloodLife</Link></main>;
}

export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!sessionStorage.getItem("bloodlife-token")) return;
    apiRequest("/auth/me")
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch(() => sessionStorage.removeItem("bloodlife-token"));
  }, []);

  function logout() {
    sessionStorage.removeItem("bloodlife-token");
    setUser(null);
  }

  return (
    <div className="app-shell">
      <Header user={user} onLogout={logout} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<AuthPage register onLogin={setUser} />} />
        <Route path="/login" element={<AuthPage onLogin={setUser} />} />
        <Route path="/donors" element={<DonorSearch />} />
        <Route path="/request" element={<RequestForm />} />
        <Route path="/appointment" element={<AppointmentForm />} />
        <Route path="/centres" element={<Centres />} />
        <Route path="/learn" element={<Learn />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </div>
  );
}
