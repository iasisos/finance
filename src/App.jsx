import { useEffect, useMemo, useState } from "react";
import { supabase, supabaseReady } from "./supabase";

const initial = { salary: 0, extraIncome: 0, savingsGoal: 0, fixedExpenses: 0,
  categories: ["Food", "Travel", "Shopping", "Bills", "Health", "Other"], transactions: [],
  profile: { name: "", avatar: "" }, notificationSettings: { dailyReminder: true } };
const money = n => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(n || 0));
const todayKey = () => new Date().toISOString().slice(0,10);
const nav = [
  ["Overview","⌂"],["Add Expense","＋"],["Transactions","▤"],["Savings Goals","✧"],["Reports","◒"],["Profile","☺"],["Settings","⚙"]
];
function Stat({label,value,icon,tone,sub,onClick}) { return <button className={`stat-card ${tone}`} onClick={onClick}><span className="stat-icon">{icon}</span><span className="stat-label">{label}</span><strong>{value}</strong><small>{sub}</small></button>; }

export default function App() {
  const [session,setSession] = useState(null);
  const [authReady,setAuthReady] = useState(!supabaseReady);
  const [authMode,setAuthMode] = useState("signin");
  const [email,setEmail] = useState(""); const [password,setPassword] = useState(""); const [authError,setAuthError] = useState("");
  const [data,setData] = useState(initial); const [dataLoaded,setDataLoaded] = useState(false); const [page,setPage] = useState("Overview");
  const [theme,setTheme] = useState(localStorage.getItem("mf-theme") || "light");
  const [accent,setAccent] = useState(localStorage.getItem("mf-accent") || "#7766ee");
  const [amount,setAmount] = useState(""); const [category,setCategory] = useState("Food"); const [note,setNote] = useState("");
  const [newCategory,setNewCategory] = useState(""); const [profileName,setProfileName] = useState("");
  const [busy,setBusy] = useState(false); const [toast,setToast] = useState("");
  const [dataError,setDataError] = useState("");
  const [saveStatus,setSaveStatus] = useState("idle");

  useEffect(() => {
    if (!supabaseReady) return;
    supabase.auth.getSession().then(({data:{session}})=>{setSession(session);setAuthReady(true);});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,s)=>setSession(s));
    return ()=>subscription.unsubscribe();
  },[]);
  useEffect(() => { document.documentElement.dataset.theme=theme; document.documentElement.style.setProperty("--accent",accent); localStorage.setItem("mf-theme",theme); localStorage.setItem("mf-accent",accent); },[theme,accent]);
  useEffect(() => { if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(()=>{}); },[]);
  useEffect(() => {
    if (!session?.user) {
      setData(initial);
      setDataLoaded(false);
      setDataError("");
      setSaveStatus("idle");
      return;
    }

    let active = true;
    setDataLoaded(false);
    setDataError("");
    setSaveStatus("loading");

    const loadFinanceData = async () => {
      const { data: row, error } = await supabase
        .from("finance_data")
        .select("data")
        .eq("user_id", session.user.id)
        .maybeSingle();

      if (!active) return;
      // A failed read is not an empty account. Never overwrite data after a failed read.
      if (error) {
        setDataError(`Couldn't load your saved finance data: ${error.message}`);
        setSaveStatus("error");
        return;
      }

      if (row?.data && typeof row.data === "object") {
        setData({ ...initial, ...row.data, profile: { ...initial.profile, ...(row.data.profile || {}) } });
        setProfileName(row.data.profile?.name || "");
      } else {
        setData({ ...initial, profile: { ...initial.profile, name: session.user.user_metadata?.name || "" } });
      }
      setDataLoaded(true);
      setSaveStatus(row ? "saved" : "pending");
    };

    loadFinanceData().catch(error => {
      if (!active) return;
      setDataError(`Couldn't load your saved finance data: ${error.message || "Unknown error"}`);
      setSaveStatus("error");
    });

    return () => { active = false; };
  }, [session?.user?.id]);

  useEffect(() => {
    if (!session?.user || !dataLoaded || dataError) return;
    setSaveStatus("saving");
    const timer = setTimeout(async () => {
      const { error } = await supabase
        .from("finance_data")
        .upsert(
          { user_id: session.user.id, data, updated_at: new Date().toISOString() },
          { onConflict: "user_id" }
        );
      if (error) {
        setSaveStatus("error");
        setDataError(`Couldn't save your changes: ${error.message}`);
      } else {
        setSaveStatus("saved");
        setDataError("");
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [data, dataLoaded, dataError, session?.user?.id]);


  const update=(key,value)=>setData(d=>({...d,[key]:value}));
  const now=new Date(), monthTx=data.transactions.filter(t=>{const d=new Date(t.date);return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear();});
  const spent=monthTx.reduce((s,t)=>s+Number(t.amount||0),0);
  const income=Number(data.salary||0)+Number(data.extraIncome||0);
  const budget=Math.max(0,income-Number(data.savingsGoal||0)-Number(data.fixedExpenses||0));
  const remaining=budget-spent, days=new Date(now.getFullYear(),now.getMonth()+1,0).getDate()-now.getDate()+1;
  const daily=Math.max(0,remaining/days), pct=budget>0?Math.min(150,spent/budget*100):0;
  const totals=useMemo(()=>monthTx.reduce((o,t)=>(o[t.category]=(o[t.category]||0)+Number(t.amount||0),o),{}),[data.transactions]);
  const notify=(msg)=>{setToast(msg);setTimeout(()=>setToast(""),2600);};
  const addExpense=()=>{if(!Number(amount)||Number(amount)<=0)return notify("Enter a valid amount first.");update("transactions",[{id:crypto.randomUUID?.()||String(Date.now()),amount:Number(amount),category,note:note.trim(),date:new Date().toISOString()},...data.transactions]);setAmount("");setNote("");notify("Expense added. You're doing great! ✨");setPage("Overview");};
  const deleteExpense=id=>update("transactions",data.transactions.filter(t=>t.id!==id));
  const authSubmit=async e=>{e.preventDefault();setBusy(true);setAuthError("");const result=authMode==="signup"?await supabase.auth.signUp({email,password,options:{data:{name:profileName}}}):await supabase.auth.signInWithPassword({email,password});setBusy(false);if(result.error)setAuthError(result.error.message);else if(authMode==="signup"&&!result.data.session)setAuthError("Check your email to confirm your account, then sign in.");};
  const signOut=async()=>{await supabase.auth.signOut();setPage("Overview");};
  const enablePush=async()=>{
    try{
      if(!("serviceWorker" in navigator)||!("PushManager" in window))return notify("Push notifications are not supported by this browser.");
      const publicKey=import.meta.env.VITE_VAPID_PUBLIC_KEY;if(!publicKey)return notify("Add VITE_VAPID_PUBLIC_KEY in Vercel environment variables first.");
      const permission=await Notification.requestPermission();if(permission!=="granted")return notify("Notification permission was not granted.");
      const reg=await navigator.serviceWorker.ready;
      const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(publicKey.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0))});
      const {data:{session}}=await supabase.auth.getSession();
      const response=await fetch("/api/subscribe",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${session.access_token}`},body:JSON.stringify({subscription:sub})});
      if(!response.ok)throw new Error((await response.json()).error||"Could not save subscription");
      update("notificationSettings",{...data.notificationSettings,dailyReminder:true});notify("Push notifications enabled! 🔔");
    }catch(e){notify(e.message||"Could not enable notifications.");}
  };

  if (!supabaseReady) return <div className="setup-screen"><div className="setup-card"><div className="brand-mark">✦</div><p className="kicker">A FRESH START FOR YOUR FINANCES</p><h1>Let's connect your money space.</h1><p>Authentication and private cloud profiles need a Supabase project. Follow the setup guide included in this project, then add the two public Supabase variables in Vercel.</p><ol><li>Create a free Supabase project.</li><li>Run <code>supabase/schema.sql</code> in SQL Editor.</li><li>Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in Vercel.</li><li>Redeploy this project.</li></ol><a className="button-primary" href="https://supabase.com" target="_blank" rel="noreferrer">Open Supabase ↗</a></div></div>;

  if (!authReady) return <div className="setup-screen"><div className="loader-orb">✦</div><p>Getting your money space ready…</p></div>;
  if (!session) return <div className="auth-screen"><div className="auth-art"><div className="floating f1">✦</div><div className="floating f2">₹</div><div className="art-orb"><span>my</span><b>finance</b><small>little steps, big goals</small></div><p>Make room for what matters.</p></div><form className="auth-card" onSubmit={authSubmit}><div className="brand"><span className="brand-mark">✦</span> MyFinance</div><p className="kicker">{authMode==="signup"?"YOUR OWN MONEY SPACE":"WELCOME BACK"}</p><h1>{authMode==="signup"?"Create your account":"Good to see you!"}</h1><p className="muted">{authMode==="signup"?"Start building better money habits, one day at a time.":"Sign in to pick up where you left off."}</p>{authMode==="signup"&&<><label>Your name</label><input required value={profileName} onChange={e=>setProfileName(e.target.value)} placeholder="How should we call you?" /></>}<label>Email address</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/><label>Password</label><input type="password" minLength="8" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/>{authError&&<p className="error">{authError}</p>}<button className="button-primary full" disabled={busy}>{busy?"Please wait…":authMode==="signup"?"Create my account":"Sign in securely"}</button><p className="switch-auth">{authMode==="signup"?"Already have an account?":"New to MyFinance?"} <button type="button" onClick={()=>{setAuthMode(authMode==="signup"?"signin":"signup");setAuthError("");}}>{authMode==="signup"?"Sign in":"Create account"}</button></p><p className="secure-note">🔒 Your account and finance data are private to you.</p></form></div>;

  if (session && !dataLoaded) return <div className="setup-screen"><div className="setup-card"><div className="brand-mark">✦</div><h1>{dataError ? "Your data needs attention" : "Loading your saved money space…"}</h1><p>{dataError || "Please wait while we retrieve your saved finance data."}</p>{dataError && <button className="button-primary" onClick={() => window.location.reload()}>Try again</button>}</div></div>;

  const go=p=>setPage(p);
  const pageTitle=page==="Overview"?"Your money, in a happy place":page;
  return <div className="app-shell">
    <aside className="sidebar"><div className="brand"><span className="brand-mark">✦</span><span>MyFinance<small>YOUR MONEY COMPANION</small></span></div><div className="nav-label">WORKSPACE</div><nav>{nav.map(([name,icon])=><button key={name} className={`nav-link ${page===name?"selected":""}`} onClick={()=>go(name)}><span>{icon}</span>{name}{name==="Add Expense"&&<i>+</i>}</button>)}</nav><div className="side-tip"><span>🌱</span><b>Small steps count.</b><p>Every mindful choice moves you forward.</p></div><button className="user-mini" onClick={()=>go("Profile")}><div className="avatar">{(data.profile.name||session.user.email||"M").slice(0,1).toUpperCase()}</div><span><b>{data.profile.name||"Your profile"}</b><small>Personal account</small></span><span>›</span></button></aside>
    <main className="main-area"><header className="topbar"><div><p className="date-line">{now.toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"})}</p><h1>{pageTitle}</h1></div><div className="top-actions"><button className="icon-button" title="Toggle theme" onClick={()=>setTheme(theme==="light"?"dark":"light")}>{theme==="light"?"☾":"☀"}</button><button className="add-top" onClick={()=>go("Add Expense")}>＋ <span>Add expense</span></button><button className="avatar small" onClick={()=>go("Profile")}>{(data.profile.name||session.user.email||"M").slice(0,1).toUpperCase()}</button></div></header>
    <div className="cloud-save-status" role="status" aria-live="polite">
      {saveStatus==="loading" && "Loading saved data…"}
      {saveStatus==="saving" && "Saving changes…"}
      {saveStatus==="saved" && "✓ All changes saved"}
      {saveStatus==="error" && "Cloud sync needs attention"}
    </div>
    {dataError && <div className="cloud-error" role="alert"><b>Cloud sync problem</b><p>{dataError}</p><small>Your changes have not been confirmed as saved. Please don't refresh yet.</small></div>}

    {page==="Overview"&&<div className="page-enter"><section className="hero"><div className="hero-copy"><span className="pill">✦ YOUR MONTHLY MOMENTUM</span><h2>Hey {data.profile.name?.split(" ")[0]||"there"}, you're making progress!</h2><p>A clearer picture today makes a brighter tomorrow. Here's your money snapshot.</p><button onClick={()=>go("Reports")} className="hero-link">Explore your report <span>→</span></button></div><div className="hero-art"><div className="sun"></div><div className="plant">✿</div><div className="coin">₹</div><div className="spark s1">✦</div><div className="spark s2">✧</div></div></section>
      <div className="section-title"><div><span className="kicker">THE BIG PICTURE</span><h3>Your monthly snapshot</h3></div><span className="month-tag">● {now.toLocaleDateString("en-IN",{month:"long",year:"numeric"})}</span></div>
      <section className="stats-grid"><Stat label="Total income" value={money(income)} icon="↗" tone="lavender" sub="This month" onClick={()=>go("Savings Goals")}/><Stat label="Spent so far" value={money(spent)} icon="↘" tone="peach" sub={`${Math.round(pct)}% of flexible budget`} onClick={()=>go("Transactions")}/><Stat label="Budget left" value={money(remaining)} icon="◈" tone="mint" sub="After recorded expenses" onClick={()=>go("Reports")}/><Stat label="Savings target" value={money(data.savingsGoal)} icon="✧" tone="butter" sub="Your monthly goal" onClick={()=>go("Savings Goals")}/></section>
      <section className="content-grid"><div className="surface daily-card"><div className="surface-head"><div><span className="kicker">A LITTLE GUIDANCE</span><h3>Your daily comfort zone</h3></div><span className="emoji-bubble">☀️</span></div><div className="daily-amount">{money(daily)}</div><p className="muted">A suggested amount to spend each day and stay on track.</p><div className="bar-track"><div className="bar-fill" style={{width:`${Math.min(100,pct)}%`}}/></div><div className="bar-labels"><span>{Math.round(pct)}% of monthly budget used</span><b>{money(Math.max(0,remaining))} left</b></div>{remaining<0&&<p className="error">You've gone over your planned flexible budget. Review your spending.</p>}<button className="text-action" onClick={()=>go("Reports")}>See budget details →</button></div>
      <div className="surface savings-card"><div className="surface-head"><div><span className="kicker">FUTURE YOU SAYS THANKS</span><h3>Savings journey</h3></div><span className="emoji-bubble">🌷</span></div><div className="savings-visual"><div className="ring" style={{"--progress":`${income?Math.min(100,Number(data.savingsGoal)/income*100):0}%`}}><div><b>{income?Math.round(Number(data.savingsGoal)/income*100):0}%</b><small>of income</small></div></div><div><strong>{money(data.savingsGoal)}</strong><p className="muted">Monthly savings goal</p><button className="text-action" onClick={()=>go("Savings Goals")}>Edit your goal →</button></div></div></div></section>
      <div className="section-title"><div><span className="kicker">QUICK ACCESS</span><h3>Where would you like to go?</h3></div></div><section className="quick-grid">{[["Add Expense","＋","Log a purchase","peach"],["Transactions","▤","See every entry","lavender"],["Savings Goals","✧","Plan what matters","mint"],["Reports","◒","Understand your habits","butter"]].map(([p,ic,desc,t])=><button key={p} className="quick-card" onClick={()=>go(p)}><span className={`quick-icon ${t}`}>{ic}</span><b>{p}</b><small>{desc}</small><span className="quick-arrow">↗</span></button>)}</section>
      <section className="surface breakdown"><div className="surface-head"><div><span className="kicker">SPENDING PATTERNS</span><h3>Where your money goes</h3></div><button className="text-action" onClick={()=>go("Reports")}>Full report →</button></div>{Object.keys(totals).length===0?<p className="muted">No expenses recorded this month yet. Add one to see your spending breakdown.</p>:Object.entries(totals).sort((a,b)=>b[1]-a[1]).map(([name,val],i)=><div className="category-line" key={name}><div><span>{["🍓","🚲","🛍️","🏡","🌼"][i%5]}</span><b>{name}</b><strong>{money(val)}</strong></div><div className="bar-track"><div className="bar-fill" style={{width:`${spent?val/spent*100:0}%`}}/></div></div>)}</section></div>}

    {page==="Add Expense"&&<section className="surface form-surface page-enter"><span className="kicker">A QUICK MONEY NOTE</span><h2>What did you spend on?</h2><p className="muted">Every entry helps you see the bigger picture.</p><label>Amount (₹)</label><input className="big-input" type="number" min="1" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0.00"/><label>Category</label><select value={category} onChange={e=>setCategory(e.target.value)}>{data.categories.map(c=><option key={c}>{c}</option>)}</select><label>What was it for? <small>Optional</small></label><input value={note} onChange={e=>setNote(e.target.value)} placeholder="Coffee with a friend, groceries…"/><button className="button-primary" onClick={addExpense}>Save expense ✨</button></section>}

    {page==="Transactions"&&<section className="surface page-enter"><div className="surface-head"><div><span className="kicker">YOUR MONEY TRAIL</span><h3>Recent transactions</h3></div><button className="button-primary compact" onClick={()=>go("Add Expense")}>＋ Add new</button></div>{data.transactions.length===0?<p className="muted">Your transaction list is waiting for its first entry.</p>:data.transactions.map(t=><div className="transaction-row" key={t.id}><div className="transaction-icon">↘</div><div className="transaction-desc"><b>{t.category}</b><small>{t.note||"Expense"} · {new Date(t.date).toLocaleDateString("en-IN")}</small></div><strong>-{money(t.amount)}</strong><button className="remove-button" onClick={()=>deleteExpense(t.id)}>×</button></div>)}</section>}

    {page==="Savings Goals"&&<section className="surface form-surface page-enter"><span className="kicker">MAKE SPACE FOR YOUR DREAMS</span><h2>Build your savings plan</h2><p className="muted">Give your future plans a number to work towards.</p><label>Monthly salary (₹)</label><input type="number" min="0" value={data.salary} onChange={e=>update("salary",e.target.value)}/><label>Additional monthly income (₹)</label><input type="number" min="0" value={data.extraIncome} onChange={e=>update("extraIncome",e.target.value)}/><label>Monthly savings target (₹)</label><input type="number" min="0" value={data.savingsGoal} onChange={e=>update("savingsGoal",e.target.value)}/><label>Fixed monthly expenses (₹)</label><input type="number" min="0" value={data.fixedExpenses} onChange={e=>update("fixedExpenses",e.target.value)}/><div className="note-box">🌱 Your flexible monthly budget is <b>{money(budget)}</b> after savings and fixed expenses.</div></section>}

    {page==="Reports"&&<section className="page-enter"><div className="stats-grid"><Stat label="Income" value={money(income)} icon="↗" tone="lavender" sub="Monthly total" onClick={()=>go("Savings Goals")}/><Stat label="Expenses" value={money(spent)} icon="↘" tone="peach" sub="This month" onClick={()=>go("Transactions")}/><Stat label="Available" value={money(remaining)} icon="◈" tone="mint" sub="Flexible budget left" onClick={()=>go("Overview")}/></div><div className="surface"><span className="kicker">MONTHLY INSIGHTS</span><h3>Your spending breakdown</h3>{Object.keys(totals).length===0?<p className="muted">Add expenses to build your report.</p>:Object.entries(totals).sort((a,b)=>b[1]-a[1]).map(([name,val])=><div className="category-line" key={name}><div><b>{name}</b><strong>{money(val)} · {spent?Math.round(val/spent*100):0}%</strong></div><div className="bar-track"><div className="bar-fill" style={{width:`${spent?val/spent*100:0}%`}}/></div></div>)}</div></section>}

    {page==="Profile"&&<section className="surface form-surface page-enter"><span className="kicker">THIS IS YOUR SPACE</span><h2>Your profile</h2><div className="profile-preview"><div className="avatar large">{(data.profile.name||session.user.email||"M").slice(0,1).toUpperCase()}</div><div><b>{data.profile.name||"Your name"}</b><small>{session.user.email}</small></div></div><label>Display name</label><input value={data.profile.name||""} onChange={e=>update("profile",{...data.profile,name:e.target.value})} placeholder="Your name"/><p className="muted">Signed in securely with your personal account.</p><button className="button-secondary" onClick={signOut}>Sign out</button></section>}

    {page==="Settings"&&<section className="surface form-surface page-enter"><span className="kicker">MAKE IT FEEL LIKE YOURS</span><h2>Personalise MyFinance</h2><label>Appearance</label><div className="choice-row"><button className={theme==="light"?"choice active-choice": "choice"} onClick={()=>setTheme("light")}>☀ Light</button><button className={theme==="dark"?"choice active-choice":"choice"} onClick={()=>setTheme("dark")}>☾ Dark</button></div><label>Accent colour</label><div className="swatches">{["#7766ee","#e77d9b","#2b9c83","#e5a43a","#4d8fda","#bd75d6"].map(c=><button aria-label={`Set accent ${c}`} key={c} style={{background:c}} className={accent===c?"swatch chosen": "swatch"} onClick={()=>setAccent(c)}/>)}</div><label>Notifications</label><div className="setting-row"><div><b>Daily money check-in</b><small>Get reminders and monthly budget alerts.</small></div><button className="button-primary compact" onClick={enablePush}>Enable push alerts</button></div><p className="muted">You'll need to allow notifications in your browser. Alerts are scheduled daily when the server-side push setup is complete.</p><label>Expense categories</label><div className="add-category"><input value={newCategory} onChange={e=>setNewCategory(e.target.value)} placeholder="Add a category"/><button className="button-primary compact" onClick={()=>{const v=newCategory.trim();if(v&&!data.categories.includes(v)){update("categories",[...data.categories,v]);setNewCategory("");}}}>Add</button></div><div className="chips">{data.categories.map(c=><span key={c}>{c}<button onClick={()=>update("categories",data.categories.filter(x=>x!==c))}>×</button></span>)}</div><button className="button-secondary" onClick={signOut}>Sign out</button></section>}
    <footer>Made for mindful money moments <span>✦</span></footer></main>
    {toast&&<div className="toast">{toast}</div>}
  </div>;
}