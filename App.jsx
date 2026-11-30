import React, { useEffect, useMemo, useState } from "react";

const defaultCategories = ["Food", "Transport", "Shopping", "Entertainment", "Health", "Personal"];
const initialData = {
  salary: 40000,
  extraIncome: 0,
  savingsGoal: 10000,
  fixedExpenses: 15000,
  categories: defaultCategories,
  transactions: []
};

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem("finance-data") || "{}");
    return { ...initialData, ...saved };
  } catch {
    return initialData;
  }
}

function money(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

function Stat({ title, value, color, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <p>{title}</p>
      <h2 style={{ color }}>{money(value)}</h2>
    </div>
  );
}

export default function App() {
  const [data, setData] = useState(loadData);
  const [page, setPage] = useState("Dashboard");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(defaultCategories[0]);
  const [note, setNote] = useState("");
  const [newCategory, setNewCategory] = useState("");

  useEffect(() => {
    localStorage.setItem("finance-data", JSON.stringify(data));
  }, [data]);

  const update = (key, value) => setData(prev => ({ ...prev, [key]: value }));

  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const daysRemaining = Math.max(1, daysInMonth - today.getDate() + 1);

  const monthlyIncome = Number(data.salary || 0) + Number(data.extraIncome || 0);
  const monthlySpendingLimit = Math.max(
    0,
    monthlyIncome - Number(data.savingsGoal || 0) - Number(data.fixedExpenses || 0)
  );

  const spent = data.transactions
    .filter(item => {
      const date = new Date(item.date);
      return date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth();
    })
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const remaining = monthlySpendingLimit - spent;
  const dailyTarget = Math.max(0, remaining / daysRemaining);
  const savingsProgress = monthlyIncome > 0
    ? Math.min(100, Number(data.savingsGoal || 0) / monthlyIncome * 100)
    : 0;

  const categoryTotals = useMemo(() => {
    return data.transactions
      .filter(item => {
        const date = new Date(item.date);
        return date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth();
      })
      .reduce((result, item) => {
        result[item.category] = (result[item.category] || 0) + Number(item.amount || 0);
        return result;
      }, {});
  }, [data.transactions, today.getMonth(), today.getFullYear()]);

  const addExpense = () => {
    if (!amount || Number(amount) <= 0) return;
    update("transactions", [{
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      amount: Number(amount),
      category,
      note: note.trim(),
      date: new Date().toISOString()
    }, ...data.transactions]);
    setAmount("");
    setNote("");
  };

  const deleteExpense = id => update(
    "transactions",
    data.transactions.filter(item => item.id !== id)
  );

  const addCategory = () => {
    const name = newCategory.trim();
    if (!name || data.categories.includes(name)) return;
    update("categories", [...data.categories, name]);
    setNewCategory("");
    if (!category) setCategory(name);
  };

  const removeCategory = name => {
    if (data.categories.length <= 1) return;
    update("categories", data.categories.filter(item => item !== name));
    if (category === name) setCategory(data.categories.find(item => item !== name) || "");
  };

  const navItems = [
    ["Dashboard", "⌂"], ["Add Expense", "+"], ["Transactions", "▤"],
    ["Savings Goals", "◎"], ["Customize", "⚙"]
  ];

  const currentMonthTransactions = data.transactions.filter(item => {
    const date = new Date(item.date);
    return date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth();
  });

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>◈ MyFinance</h2>
        <p className="eyebrow">PERSONAL MONEY MANAGER</p>
        <nav>
          {navItems.map(([name, icon]) => (
            <button key={name} className={page === name ? "nav active" : "nav"} onClick={() => setPage(name)}>
              <span>{icon}</span>{name}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">Your money. Your goals. Your control.</div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>{page}</h1>
            <p className="muted">{today.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
          </div>
          <span className="profile">Personal account</span>
        </header>

        {page === "Dashboard" && <>
          <section className="welcome">
            <div>
              <p className="eyebrow">YOUR FINANCIAL OVERVIEW</p>
              <h2>Make every rupee count.</h2>
              <p>See what you can spend today while staying on track with your savings.</p>
            </div>
            <div className="welcome-mark">₹</div>
          </section>

          <section className="stats">
            <Stat title="Monthly income" value={monthlyIncome} color="#2563eb" icon="↗" />
            <Stat title="Spent this month" value={spent} color="#d97706" icon="↘" />
            <Stat title="Budget remaining" value={remaining} color={remaining < 0 ? "#dc4545" : "#15945c"} icon="₹" />
            <Stat title="Savings target" value={data.savingsGoal} color="#8758d6" icon="◎" />
          </section>

          <section className="grid">
            <div className="panel">
              <p className="eyebrow">RECOMMENDED DAILY LIMIT</p>
              <h2 className="daily">{money(dailyTarget)}</h2>
              <p className="muted">Based on your remaining flexible budget across {daysRemaining} days, including today.</p>
              <div className="progress"><div style={{ width: `${Math.min(100, monthlySpendingLimit > 0 ? spent / monthlySpendingLimit * 100 : 0)}%` }} /></div>
              <div className="inline-between"><span>Monthly flexible budget used</span><strong>{monthlySpendingLimit > 0 ? Math.round(spent / monthlySpendingLimit * 100) : 0}%</strong></div>
              {remaining < 0 && <p className="warning">You have exceeded your planned flexible spending budget.</p>}
            </div>
            <div className="panel">
              <p className="eyebrow">SAVINGS ALLOCATION</p>
              <h2>{money(data.savingsGoal)}</h2>
              <p className="muted">{savingsProgress.toFixed(1)}% of your monthly income is assigned to savings.</p>
              <div className="progress purple"><div style={{ width: `${savingsProgress}%` }} /></div>
              <div className="inline-between"><span>Monthly income</span><strong>{money(monthlyIncome)}</strong></div>
            </div>
          </section>

          <section className="panel">
            <div className="section-heading"><div><p className="eyebrow">WHERE YOUR MONEY GOES</p><h3>Expense breakdown</h3></div><span className="muted">This month</span></div>
            {Object.entries(categoryTotals).length === 0
              ? <p className="muted">No expenses recorded this month. Add your first expense to see your breakdown.</p>
              : Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]).map(([name, value]) => (
                <div className="category-row" key={name}>
                  <div className="inline-between"><span>{name}</span><strong>{money(value)}</strong></div>
                  <div className="progress"><div style={{ width: `${spent > 0 ? value / spent * 100 : 0}%` }} /></div>
                </div>
              ))}
          </section>
        </>}

        {page === "Add Expense" && <section className="panel form-panel">
          <p className="eyebrow">TRACK YOUR SPENDING</p><h2>Add an expense</h2>
          <label>Amount (₹)</label>
          <input type="number" min="1" value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g. 250" />
          <label>Category</label>
          <select value={category} onChange={e => setCategory(e.target.value)}>
            {data.categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <label>Description (optional)</label>
          <input value={note} onChange={e => setNote(e.target.value)} placeholder="What was this expense for?" />
          <button className="primary" onClick={addExpense}>Save expense</button>
        </section>}

        {page === "Transactions" && <section className="panel">
          <p className="eyebrow">YOUR RECORDS</p><h2>Transactions</h2>
          {data.transactions.length === 0 ? <p className="muted">No transactions yet.</p> : data.transactions.map(item => (
            <div className="transaction" key={item.id}>
              <div className="transaction-main"><strong>{item.category}</strong><p className="muted">{item.note || "Expense"} · {new Date(item.date).toLocaleDateString("en-IN")}</p></div>
              <strong>{money(item.amount)}</strong>
              <button className="delete" onClick={() => deleteExpense(item.id)}>Delete</button>
            </div>
          ))}
        </section>}

        {page === "Savings Goals" && <section className="panel form-panel">
          <p className="eyebrow">PLAN YOUR FUTURE</p><h2>Income & savings plan</h2>
          <label>Monthly salary (₹)</label>
          <input type="number" min="0" value={data.salary} onChange={e => update("salary", e.target.value)} />
          <label>Additional monthly income (₹)</label>
          <input type="number" min="0" value={data.extraIncome} onChange={e => update("extraIncome", e.target.value)} />
          <label>Monthly savings target (₹)</label>
          <input type="number" min="0" value={data.savingsGoal} onChange={e => update("savingsGoal", e.target.value)} />
          <p className="muted">Your savings target is deducted from income before the app calculates your flexible spending budget.</p>
        </section>}

        {page === "Customize" && <>
          <section className="panel form-panel">
            <p className="eyebrow">MAKE IT YOURS</p><h2>Budget settings</h2>
            <label>Monthly salary (₹)</label>
            <input type="number" min="0" value={data.salary} onChange={e => update("salary", e.target.value)} />
            <label>Additional monthly income (₹)</label>
            <input type="number" min="0" value={data.extraIncome} onChange={e => update("extraIncome", e.target.value)} />
            <label>Monthly savings target (₹)</label>
            <input type="number" min="0" value={data.savingsGoal} onChange={e => update("savingsGoal", e.target.value)} />
            <label>Fixed monthly expenses (₹)</label>
            <input type="number" min="0" value={data.fixedExpenses} onChange={e => update("fixedExpenses", e.target.value)} />
          </section>
          <section className="panel">
            <p className="eyebrow">PERSONALIZE YOUR TRACKER</p><h2>Expense categories</h2>
            <div className="add-category">
              <input value={newCategory} onChange={e => setNewCategory(e.target.value)} placeholder="Create a category" />
              <button className="primary" onClick={addCategory}>Add</button>
            </div>
            {data.categories.map(name => <div className="transaction" key={name}>
              <strong>{name}</strong><button className="delete" onClick={() => removeCategory(name)}>Remove</button>
            </div>)}
          </section>
          <section className="panel">
            <p className="eyebrow">YOUR DATA</p><h2>Backup & restore</h2>
            <p className="muted">Your current data is stored in this browser. Export a backup before clearing browser data or changing devices.</p>
            <button className="secondary" onClick={() => {
              const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url; a.download = "my-finance-backup.json"; a.click();
              URL.revokeObjectURL(url);
            }}>Export data backup</button>
            <label className="file-label">Import backup
              <input type="file" accept="application/json" onChange={async e => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  const imported = JSON.parse(await file.text());
                  if (!Array.isArray(imported.categories) || !Array.isArray(imported.transactions)) throw new Error("Invalid backup");
                  setData({ ...initialData, ...imported });
                  alert("Backup imported.");
                } catch { alert("Could not import this backup file."); }
                e.target.value = "";
              }} />
            </label>
          </section>
        </>}
        <footer>MyFinance · Starter edition · Data stored locally in this browser</footer>
      </main>
    </div>
  );
}
