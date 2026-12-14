import { useEffect, useState } from "react";
import { Building2, CalendarDays, CheckCircle2, CircleDollarSign, LayoutDashboard, LogOut, Menu, Settings, Users } from "lucide-react";

const API = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";
type User = { id: string; name: string; email: string; role: string };
type Health = { status: string; database: string };

export default function App() {
  const [user, setUser] = useState<User | null>(() => { const saved = localStorage.getItem("prestigeos_user"); return saved ? JSON.parse(saved) as User : null; });
  const [token, setToken] = useState(localStorage.getItem("prestigeos_token") ?? "");
  const [health, setHealth] = useState<Health | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [register, setRegister] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetch(`${API}/health`).then(r => r.json()).then(setHealth).catch(() => setHealth({ status: "offline", database: "unavailable" })); }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError("");
    try {
      const response = await fetch(`${API}/auth/${register ? "register" : "login"}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, ...(register ? { name } : {}) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Une erreur est survenue");
      localStorage.setItem("prestigeos_token", data.token);
      setToken(data.token); setUser(data.user); localStorage.setItem("prestigeos_user", JSON.stringify(data.user));
    } catch (err) { setError(err instanceof Error ? err.message : "Connexion impossible"); }
    finally { setLoading(false); }
  }
  function logout() { localStorage.removeItem("prestigeos_token"); localStorage.removeItem("prestigeos_user"); setToken(""); setUser(null); }

  if (!token || !user) return <main className="auth-shell"><section className="auth-card">
    <div className="brand-mark">P</div><p className="eyebrow">HOSPITALITY MANAGEMENT</p><h1>PrestigeOS</h1>
    <p className="muted">L'excellence opérationnelle, en un seul endroit.</p>
    <form onSubmit={submit}>
      {register && <label>Nom complet<input required minLength={2} value={name} onChange={e => setName(e.target.value)} placeholder="Votre nom" /></label>}
      <label>Adresse e-mail<input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="vous@exemple.fr" /></label>
      <label>Mot de passe<input required minLength={10} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="10 caractères minimum" /></label>
      {error && <p className="error">{error}</p>}
      <button disabled={loading}>{loading ? "Veuillez patienter…" : register ? "Créer mon espace" : "Se connecter"}</button>
    </form>
    <button className="text-button" onClick={() => { setRegister(!register); setError(""); }}>{register ? "Déjà un compte ? Se connecter" : "Créer un compte de démonstration"}</button>
    <p className="footnote">Accès sécurisé · Espace de démonstration</p>
  </section></main>;

  return <div className="app-shell"><aside className="sidebar"><div className="brand"><span className="brand-mark small">P</span><strong>PrestigeOS</strong></div>
    <p className="nav-label">ESPACE DE TRAVAIL</p><a className="active"><LayoutDashboard size={18}/>Vue d'ensemble</a><a><Building2 size={18}/>Logements</a><a><CalendarDays size={18}/>Réservations</a><a><Users size={18}/>Voyageurs</a><a><CircleDollarSign size={18}/>Finances</a>
    <div className="sidebar-bottom"><a><Settings size={18}/>Paramètres</a><button className="logout" onClick={logout}><LogOut size={18}/>Déconnexion</button></div>
  </aside><main className="workspace"><header><div><p className="eyebrow">VOTRE ACTIVITÉ</p><h1>Bonjour, {user.name.split(" ")[0]}</h1><p className="muted">Voici un aperçu de votre espace PrestigeOS.</p></div><div className="profile"><span>{user.name.slice(0,1).toUpperCase()}</span><div><strong>{user.name}</strong><small>{user.role}</small></div></div></header>
    <section className="welcome"><div><p className="eyebrow">PRESTIGE HOSPITALITY</p><h2>Une gestion plus sereine.<br/>Une expérience exceptionnelle.</h2><p>Votre espace de pilotage est prêt à accueillir vos logements et réservations.</p></div><Building2 size={72} strokeWidth={1}/></section>
    <section className="stats"><article><span className="stat-icon"><Building2/></span><p>Logements actifs</p><strong>—</strong><small>À configurer</small></article><article><span className="stat-icon"><CalendarDays/></span><p>Réservations à venir</p><strong>—</strong><small>À configurer</small></article><article><span className="stat-icon"><CircleDollarSign/></span><p>Chiffre d'affaires</p><strong>—</strong><small>À configurer</small></article><article><span className="stat-icon"><CheckCircle2/></span><p>État de l'API</p><strong className="health">{health?.status === "ok" ? "En ligne" : "Hors ligne"}</strong><small>{health?.database === "connected" ? "PostgreSQL connecté" : "Base indisponible"}</small></article></section>
    <section className="panel"><div><h3>Votre espace est initialisé</h3><p className="muted">La prochaine étape consiste à ajouter vos logements, puis à gérer les réservations et les opérations de ménage.</p></div><span className="pill">MVP en construction</span></section>
    <footer>PrestigeOS · Gestion de locations saisonnières · Connecté en tant que {user.email}</footer>
  </main></div>;
}