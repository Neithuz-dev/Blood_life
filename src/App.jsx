import { useEffect, useState } from "react";
import {
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
  useParams,
  useNavigate,
} from "react-router-dom";
import { apiRequest } from "./api.js";

const bloodTypes = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const districts = [
  "Alappuzha", "Ernakulam", "Idukki", "Kannur", "Kasaragod", "Kollam",
  "Kottayam", "Kozhikode", "Malappuram", "Palakkad", "Pathanamthitta",
  "Thiruvananthapuram", "Thrissur", "Wayanad",
];

function isIndianMobile(value) {
  const phone = value.trim().replace(/[\s()-]/g, "");
  return /^(?:(?:\+?91)|0)?[6-9]\d{9}$/.test(phone);
}

function todayInIndia() {
  const dateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const parts = Object.fromEntries(dateParts.map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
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
          {user ? (
            <>
              <NavLink to="/">Home</NavLink>
              <NavLink to="/donors">Find donors</NavLink>
              <NavLink to="/requests">Blood requests</NavLink>
              <NavLink to="/profile">My profile</NavLink>
            </>
          ) : (
            <>
              <NavLink to="/donors">Find donors</NavLink>
              <NavLink to="/centres">Donation centres</NavLink>
              <NavLink to="/learn">Learn</NavLink>
            </>
          )}
        </nav>
        <div className="header-actions">
          {user ? (
            <button className="button button-outline button-small" type="button" onClick={onLogout}>Log out</button>
          ) : (
            <>
              <Link className="login-link" to="/login">Login</Link>
              <Link className="button button-small" to="/register">Register</Link>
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
            <Link className="button button-light" to="/requests/new">Request blood</Link>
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

function Field({
  label, name, type = "text", required = true, options, min, max, minLength,
  maxLength, pattern, inputMode, placeholder, defaultValue,
}) {
  return (
    <label className="form-field" htmlFor={name}>
      <span>{label}</span>
      {options ? (
        <select id={name} name={name} required={required} defaultValue={defaultValue || ""}>
          <option value="" disabled>{placeholder || "Choose an option"}</option>
          {options.map((option) => {
            const value = typeof option === "object" ? option.value : option;
            const labelText = typeof option === "object" ? option.label : option;
            return <option key={value} value={value}>{labelText}</option>;
          })}
        </select>
      ) : type === "textarea" ? (
        <textarea id={name} name={name} required={required} placeholder={placeholder} rows="4" defaultValue={defaultValue} maxLength={maxLength} />
      ) : (
        <input id={name} name={name} type={type} required={required} min={min} max={max} minLength={minLength} maxLength={maxLength} pattern={pattern} inputMode={inputMode} placeholder={placeholder} defaultValue={defaultValue} />
      )}
    </label>
  );
}

function CheckboxField({ name, label, defaultChecked = false }) {
  return (
    <label className="checkbox-field">
      <input type="checkbox" name={name} value="true" defaultChecked={defaultChecked} />
      <span>{label}</span>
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

function Honeypot() {
  return (
    <label className="honeypot" aria-hidden="true">
      Leave this field empty
      <input name="website" type="text" tabIndex="-1" autoComplete="off" />
    </label>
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
    const form = event.currentTarget;
    const formData = Object.fromEntries(new FormData(event.currentTarget));
    if (register && formData.password !== formData.confirmPassword) {
      setError("Password and confirmation do not match.");
      setBusy(false);
      return;
    }
    if (register && !isIndianMobile(formData.contactNumber)) {
      setError("Enter a valid Indian mobile number.");
      setBusy(false);
      return;
    }
    if (register) formData.emailNotificationsEnabled = formData.emailNotificationsEnabled === "true";
    try {
      const { token, user } = await apiRequest(`/auth/${register ? "register" : "login"}`, {
        method: "POST",
        body: JSON.stringify(formData),
      });
      sessionStorage.setItem("bloodlife-token", token);
      onLogin(user);
      navigate("/");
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
        {register && <Honeypot />}
        {register && <Field label="Full name" name="fullName" placeholder="e.g. Maya Thomas" maxLength="100" />}
        <Field label="Email address" name="email" type="email" placeholder="you@example.com" />
        <Field label="Password" name="password" type="password" minLength={register ? 8 : undefined} placeholder={register ? "At least 8 characters" : "Your password"} />
        {register && <Field label="Confirm password" name="confirmPassword" type="password" minLength="8" placeholder="Re-enter your password" />}
        {register && <Field label="Contact number" name="contactNumber" type="tel" inputMode="tel" placeholder="+91 98765 43210" />}
        {register && <Field label="Blood group" name="bloodGroup" options={bloodTypes} />}
        {register && <div className="form-row">
          <Field label="District" name="district" options={districts} />
          <Field label="City / location" name="city" placeholder="Your city or area" maxLength="100" />
        </div>}
        {register && <div className="form-row">
          <Field label="Gender (optional)" name="gender" required={false} options={["Woman", "Man", "Non-binary", "Prefer not to say"]} />
          <Field label="Date of birth (optional)" name="dateOfBirth" type="date" required={false} max={todayInIndia()} />
        </div>}
        {register && <div className="form-row">
          <Field label="Last blood donation (optional)" name="lastDonationDate" type="date" required={false} max={todayInIndia()} />
          <Field label="Availability" name="availabilityStatus" options={["Available", "Not Available"]} defaultValue="Available" />
        </div>}
        {register && <CheckboxField name="emailNotificationsEnabled" label="Email me about matching blood requests in my district (optional)" />}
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
      <PageIntro eyebrow="FIND YOUR COMMUNITY" title={<>A helping hand<br />could be nearby.</>} description="Search available donors by blood group, district, and city. Contact details remain private." />
      <form className="search-card" onSubmit={search}>
        <Field label="Blood group" name="bloodGroup" required={false} options={[{ value: "", label: "Any blood group" }, ...bloodTypes]} />
        <Field label="District" name="district" required={false} options={[{ value: "", label: "Any district" }, ...districts]} />
        <Field label="City" name="city" required={false} placeholder="Enter a city" />
        <button className="button" type="submit" disabled={busy}>{busy ? "Searching…" : "Find donors"} <span>⌕</span></button>
      </form>
      {error && <p className="form-message form-error" role="alert">{error}</p>}
      {searched && (
        <section className="results-section" aria-live="polite">
          <h2>{donors.length ? `${donors.length} ${donors.length === 1 ? "donor" : "donors"} found` : "No donors found yet"}</h2>
          {donors.length ? <div className="donor-grid">{donors.map((donor) => (
            <article className="donor-card" key={donor.id}>
              <span className="blood-badge">{donor.bloodGroup}</span>
              <div><h3>{donor.name}</h3><p>{donor.district} · {donor.city}</p></div>
              <Link className="text-link" to="/requests/new">Request blood <span>→</span></Link>
            </article>
          ))}</div> : <p className="empty-state">Try another blood group or city, or <Link to="/register">register as a donor</Link> to grow the community.</p>}
        </section>
      )}
      {!searched && <p className="search-privacy">Donor phone numbers and emails are never shown in public search results.</p>}
    </main>
  );
}

function RequestForm() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [createdRequestId, setCreatedRequestId] = useState("");
  const [busy, setBusy] = useState(false);
  const [hospitals, setHospitals] = useState([]);

  useEffect(() => {
    // Hospital suggestions are helpful but should not prevent a request from
    // being submitted if the catalogue is temporarily unavailable.
    apiRequest("/hospitals")
      .then(({ hospitals: results }) => setHospitals(results))
      .catch(() => setHospitals([]));
  }, []);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setCreatedRequestId("");
    setBusy(true);
    const form = event.currentTarget;
    const formData = Object.fromEntries(new FormData(event.currentTarget));
    if (!isIndianMobile(formData.contactNumber)) {
      setError("Enter a valid Indian mobile number.");
      setBusy(false);
      return;
    }
    try {
      const result = await apiRequest("/blood-requests", { method: "POST", body: JSON.stringify(formData) });
      setSuccess(`Your request has been received (reference ${result.requestId}).`);
      setCreatedRequestId(result.requestId);
      form.reset();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="form-page">
      <PageIntro eyebrow="WE'RE HERE TO HELP" title="Request blood." description="Share the details below to notify matching available donors. Requests in Kollam are matched with opted-in donors in Kollam." />
      <FormCard onSubmit={submit} submitLabel="Send blood request" error={error} success={success} busy={busy}>
        <Honeypot />
        <Field label="Patient name" name="patientName" placeholder="Patient name" maxLength="100" />
        <div className="form-row"><Field label="Blood group needed" name="bloodGroup" options={bloodTypes} /><Field label="Units needed" name="unitsRequired" type="number" min="1" max="20" placeholder="1" /></div>
        <label className="form-field" htmlFor="hospitalName">
          <span>Hospital name</span>
          <input id="hospitalName" name="hospitalName" list="bloodlife-hospitals" placeholder="Start typing to choose a listed hospital" required maxLength="150" />
          <datalist id="bloodlife-hospitals">
            {hospitals.map((hospital) => <option key={hospital.id} value={hospital.name}>{`${hospital.name} - ${hospital.district}`}</option>)}
          </datalist>
        </label>
        <div className="form-row"><Field label="District" name="district" options={districts} /><Field label="Location / area" name="location" placeholder="Locality or address" maxLength="200" /></div>
        <Field label="Required date" name="requiredDate" type="date" min={todayInIndia()} />
        <div className="form-row"><Field label="Contact person" name="contactPerson" placeholder="Your name" maxLength="100" /><Field label="Contact number" name="contactNumber" type="tel" inputMode="tel" placeholder="+91 98765 43210" /></div>
      </FormCard>
      {createdRequestId && <p className="form-switch request-created-link"><Link to={`/requests/${createdRequestId}`}>View your blood request →</Link></p>}
    </main>
  );
}

function BloodRequests() {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/blood-requests")
      .then(({ requests: results }) => setRequests(results))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="content-page">
      <PageIntro eyebrow="COMMUNITY REQUESTS" title="Blood requests." description="View active requests from people in the community, or submit a request to alert matching donors." />
      <div className="requests-toolbar"><Link className="button" to="/requests/new">Create a request <span>＋</span></Link></div>
      {error && <p className="form-message form-error" role="alert">{error}</p>}
      {loading ? <p className="empty-state">Loading requests…</p> : requests.length ? (
        <div className="request-grid">{requests.map((request) => (
          <article className="request-card" key={request.id}>
            <span className="blood-badge">{request.bloodGroup}</span>
            <div className="request-card-copy"><h2>{request.hospitalName}</h2><p>{request.district} · {request.location}</p><p>{request.unitsRequired} {request.unitsRequired === 1 ? "unit" : "units"} needed · {new Date(request.requiredDate).toLocaleDateString("en-IN")}</p></div>
            <Link className="text-link" to={`/requests/${request.id}`}>View request <span>→</span></Link>
          </article>
        ))}</div>
      ) : !error && <p className="empty-state">There are no active requests right now. <Link to="/requests/new">Create a request</Link>.</p>}
    </main>
  );
}

function BloodRequestDetail() {
  const { requestId } = useParams();
  const [request, setRequest] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest(`/blood-requests/${requestId}`)
      .then(({ request: result }) => setRequest(result))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [requestId]);

  return (
    <main className="content-page">
      <PageIntro eyebrow="BLOOD REQUEST" title="Request details." description="Contact the requester directly if you are able to help." />
      {loading && <p className="empty-state">Loading request…</p>}
      {error && <p className="form-message form-error" role="alert">{error}</p>}
      {request && <article className="request-detail">
        <span className="blood-badge">{request.bloodGroup}</span>
        <h2>{request.hospitalName}</h2>
        <p>{request.patientName} · {request.district}, {request.location}</p>
        <dl>
          <div><dt>Units needed</dt><dd>{request.unitsRequired}</dd></div>
          <div><dt>Required date</dt><dd>{new Date(request.requiredDate).toLocaleDateString("en-IN")}</dd></div>
          <div><dt>Contact person</dt><dd>{request.contactPerson}</dd></div>
          <div><dt>Contact number</dt><dd><a href={`tel:${request.contactNumber}`}>{request.contactNumber}</a></dd></div>
        </dl>
        <Link className="text-link" to="/requests">← Back to blood requests</Link>
      </article>}
    </main>
  );
}

function DonorProfileForm({ profile, user, onSaved }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    const formData = Object.fromEntries(new FormData(event.currentTarget));
    if (!isIndianMobile(formData.contactNumber)) {
      setError("Enter a valid Indian mobile number.");
      return;
    }
    formData.emailNotificationsEnabled = formData.emailNotificationsEnabled === "true";
    setBusy(true);
    try {
      const { profile: updated } = await apiRequest("/donors/me", {
        method: "PATCH",
        body: JSON.stringify(formData),
      });
      onSaved(updated);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <FormCard onSubmit={submit} submitLabel={profile ? "Save profile changes" : "Create my donor profile"} error={error} busy={busy}>
      <Honeypot />
      <Field label="Full name" name="fullName" placeholder="Full name" maxLength="100" defaultValue={profile?.fullName || user.name} />
      <div className="profile-email"><span>Email address</span><strong>{profile?.email || user.email}</strong></div>
      <Field label="Contact number" name="contactNumber" type="tel" inputMode="tel" placeholder="+91 98765 43210" defaultValue={profile?.contactNumber} />
      <Field label="Blood group" name="bloodGroup" options={bloodTypes} defaultValue={profile?.bloodGroup} />
      <div className="form-row">
        <Field label="District" name="district" options={districts} defaultValue={profile?.district} />
        <Field label="City / location" name="city" placeholder="City or locality" maxLength="100" defaultValue={profile?.city} />
      </div>
      <div className="form-row">
        <Field label="Gender (optional)" name="gender" required={false} options={["Woman", "Man", "Non-binary", "Prefer not to say"]} defaultValue={profile?.gender} />
        <Field label="Date of birth (optional)" name="dateOfBirth" type="date" required={false} max={todayInIndia()} defaultValue={profile?.dateOfBirth?.slice(0, 10)} />
      </div>
      <div className="form-row">
        <Field label="Last blood donation (optional)" name="lastDonationDate" type="date" required={false} max={todayInIndia()} defaultValue={profile?.lastDonationDate?.slice(0, 10)} />
        <Field label="Availability" name="availabilityStatus" options={["Available", "Not Available"]} defaultValue={profile?.availabilityStatus || "Available"} />
      </div>
      <CheckboxField name="emailNotificationsEnabled" label="Email me about matching blood requests in my district" defaultChecked={profile?.emailNotificationsEnabled || false} />
    </FormCard>
  );
}

function DonorProfile() {
  const [profile, setProfile] = useState(null);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/donors/me")
      .then((result) => {
        setProfile(result.profile);
        setUser(result.user);
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <main className="content-page"><p className="empty-state">Loading your profile…</p></main>;
  if (error || !user) return <main className="content-page"><p className="form-message form-error" role="alert">{error || "Your profile could not be loaded."}</p></main>;

  return (
    <main className="form-page profile-page">
      <PageIntro eyebrow="YOUR BLOOD LIFE ACCOUNT" title={profile ? "Your donor profile." : "Complete your profile."} description={profile ? "Your profile is private. Update your details and availability whenever they change." : "Add your donor information to finish setting up your account."} />
      {profile && <div className="profile-summary">
        <span className="blood-badge">{profile.bloodGroup}</span>
        <div><strong>{profile.availabilityStatus}</strong><span>{profile.district} · {profile.city}</span></div>
      </div>}
      <DonorProfileForm key={profile?.id || "new"} profile={profile} user={user} onSaved={setProfile} />
      {profile && <section className="donation-history">
        <h2>Donation history</h2>
        {profile.donationHistory.length ? <ul>{profile.donationHistory.map((donation, index) => <li key={`${donation.date}-${index}`}><strong>{new Date(donation.date).toLocaleDateString("en-IN")}</strong><span>{donation.hospitalName || "Blood donation"}{donation.location ? ` · ${donation.location}` : ""}</span></li>)}</ul> : <p>No donations recorded yet. Your history will appear here when available.</p>}
      </section>}
    </main>
  );
}

function ProtectedRoute({ user, authLoading, children }) {
  if (authLoading) return <main className="content-page"><p className="empty-state">Checking your session…</p></main>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AppointmentForm() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const [centres, setCentres] = useState([]);
  const today = todayInIndia();

  useEffect(() => {
    apiRequest("/centres").then(({ centres: results }) => setCentres(results)).catch((requestError) => setError(requestError.message));
  }, []);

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
        <Honeypot />
        <Field label="Full name" name="name" placeholder="Your name" />
        <div className="form-row"><Field label="Email" name="email" type="email" placeholder="you@example.com" /><Field label="Phone" name="phone" type="tel" placeholder="Contact number" /></div>
        <div className="form-row"><Field label="Blood group (if known)" name="bloodType" required={false} options={[{ value: "", label: "I don't know" }, ...bloodTypes]} /><Field label="Preferred date" name="date" type="date" min={today} /></div>
        <label className="form-field" htmlFor="centreId"><span>Donation centre</span><select id="centreId" name="centreId" required defaultValue="" disabled={!centres.length}><option value="" disabled>{centres.length ? "Choose a listed Kerala centre" : "Loading Kerala centres..."}</option>{centres.map((centre) => <option key={centre.id} value={centre.id}>{centre.name} - {centre.district}</option>)}</select></label>
      </FormCard>
    </main>
  );
}

function Centres() {
  const [city, setCity] = useState("");
  const [centres, setCentres] = useState([]);
  useEffect(() => { apiRequest("/centres").then(({ centres: results }) => setCentres(results)).catch(() => setCentres([])); }, []);
  return (
    <main className="content-page">
      <PageIntro eyebrow="FIND A PLACE TO DONATE" title={<>Your next good deed<br />is closer than you think.</>} description="Browse listed Kerala blood donation centres, then reserve your visit." />
      <section className="centre-grid" aria-label="Listed Kerala donation centres">{centres.map((centre) => <article className="centre-card" key={centre.id}><span>{centre.ownership}</span><h2>{centre.name}</h2><p>{centre.address}</p><p className="centre-district">{centre.district}</p><Link className="text-link" to="/appointment">Choose this centre</Link></article>)}</section>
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
  const [authLoading, setAuthLoading] = useState(Boolean(sessionStorage.getItem("bloodlife-token")));
  const navigate = useNavigate();

  useEffect(() => {
    if (!sessionStorage.getItem("bloodlife-token")) {
      setAuthLoading(false);
      return;
    }
    apiRequest("/auth/me")
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch(() => {
        sessionStorage.removeItem("bloodlife-token");
        setUser(null);
      })
      .finally(() => setAuthLoading(false));
  }, []);

  function logout() {
    sessionStorage.removeItem("bloodlife-token");
    setUser(null);
    navigate("/");
  }

  return (
    <div className="app-shell">
      <Header user={user} onLogout={logout} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<AuthPage register onLogin={setUser} />} />
        <Route path="/login" element={<AuthPage onLogin={setUser} />} />
        <Route path="/donors" element={<DonorSearch />} />
        <Route path="/profile" element={<ProtectedRoute user={user} authLoading={authLoading}><DonorProfile /></ProtectedRoute>} />
        <Route path="/requests" element={<ProtectedRoute user={user} authLoading={authLoading}><BloodRequests /></ProtectedRoute>} />
        <Route path="/requests/new" element={<ProtectedRoute user={user} authLoading={authLoading}><RequestForm /></ProtectedRoute>} />
        <Route path="/requests/:requestId" element={<ProtectedRoute user={user} authLoading={authLoading}><BloodRequestDetail /></ProtectedRoute>} />
        <Route path="/request" element={<Navigate to="/requests/new" replace />} />
        <Route path="/appointment" element={<AppointmentForm />} />
        <Route path="/centres" element={<Centres />} />
        <Route path="/learn" element={<Learn />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </div>
  );
}
