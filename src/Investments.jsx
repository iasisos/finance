
import React, { useState } from "react";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const emptyForm = {
  name: "",
  type: "Stocks",
  invested: "",
  currentValue: "",
  date: today(),
  note: "",
};

export default function Investments({ entries = [], onChange }) {
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);

  const totalInvested = entries.reduce(
    (sum, item) => sum + Number(item.invested || 0), 0
  );

  const currentTotal = entries.reduce(
    (sum, item) => sum + Number(item.currentValue || 0), 0
  );

  const profit = currentTotal - totalInvested;
  const percentage = totalInvested
    ? (profit / totalInvested) * 100
    : 0;

  const saveInvestment = (e) => {
    e.preventDefault();

    if (!form.name.trim() || Number(form.invested) <= 0 ||
        form.currentValue === "" || Number(form.currentValue) < 0) {
      alert("Please enter valid investment details.");
      return;
    }

    const item = {
      ...form,
      id: editing || crypto.randomUUID(),
      invested: Number(form.invested),
      currentValue: Number(form.currentValue),
    };

    const updated = editing
      ? entries.map((x) => x.id === editing ? item : x)
      : [item, ...entries];

    onChange(updated);
    setForm(emptyForm);
    setEditing(null);
  };

  const editInvestment = (item) => {
    setEditing(item.id);
    setForm({
      ...item,
      invested: String(item.invested),
      currentValue: String(item.currentValue),
    });
  };

  const deleteInvestment = (id) => {
    if (window.confirm("Delete this investment?")) {
      onChange(entries.filter((x) => x.id !== id));
    }
  };

  const updateValue = (id, value) => {
    if (value === "" || Number(value) < 0) return;
    onChange(entries.map((x) =>
      x.id === id ? { ...x, currentValue: Number(value) } : x
    ));
  };

  return (
    <section className="investment-page">
      <div className="investment-heading">
        <span>YOUR WEALTH</span>
        <h2>Investment Manager 📈</h2>
        <p>Track your investments and watch your portfolio grow.</p>
      </div>

      <div className="investment-summary">
        <div>
          <small>Total invested</small>
          <h2>{money(totalInvested)}</h2>
        </div>
        <div>
          <small>Current value</small>
          <h2>{money(currentTotal)}</h2>
        </div>
        <div>
          <small>Total profit / loss</small>
          <h2 style={{ color: profit >= 0 ? "#16a36a" : "#e05252" }}>
            {profit >= 0 ? "+" : ""}{money(profit)}
          </h2>
          <small>{percentage.toFixed(2)}% overall return</small>
        </div>
      </div>

      <form className="investment-form" onSubmit={saveInvestment}>
        <h3>{editing ? "Edit investment" : "＋ Add investment"}</h3>

        <label>Investment name</label>
        <input
          placeholder="e.g. Reliance, Nifty 50"
          value={form.name}
          onChange={(e) => setForm({...form, name:e.target.value})}
          required
        />

        <label>Investment type</label>
        <select
          value={form.type}
          onChange={(e) => setForm({...form, type:e.target.value})}
        >
          {["Stocks", "Mutual Funds", "Gold", "Fixed Deposit",
            "Crypto", "Bonds", "ETF", "Real Estate", "Other"
          ].map(type => <option key={type}>{type}</option>)}
        </select>

        <label>Amount invested (₹)</label>
        <input
          type="number"
          min="0.01"
          step="0.01"
          value={form.invested}
          onChange={(e) => setForm({...form, invested:e.target.value})}
          required
        />

        <label>Current value (₹)</label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={form.currentValue}
          onChange={(e) => setForm({...form, currentValue:e.target.value})}
          required
        />

        <label>Investment date</label>
        <input
          type="date"
          value={form.date}
          onChange={(e) => setForm({...form, date:e.target.value})}
          required
        />

        <label>Notes</label>
        <input
          placeholder="Optional notes"
          value={form.note}
          onChange={(e) => setForm({...form, note:e.target.value})}
        />

        <button className="button-primary" type="submit">
          {editing ? "Update investment" : "Save investment ✨"}
        </button>

        {editing && (
          <button type="button" onClick={() => {
            setEditing(null);
            setForm(emptyForm);
          }}>
            Cancel
          </button>
        )}
      </form>

      <div className="investment-list">
        <h3>My portfolio</h3>

        {entries.length === 0 ? (
          <p>No investments yet. Add your first investment!</p>
        ) : entries.map(item => {
          const gain = Number(item.currentValue) - Number(item.invested);
          return (
            <div className="investment-card" key={item.id}>
              <div className="investment-card-top">
                <div>
                  <h3>{item.name}</h3>
                  <small>{item.type} · {item.date}</small>
                </div>
                <strong style={{
                  color: gain >= 0 ? "#16a36a" : "#e05252"
                }}>
                  {gain >= 0 ? "+" : ""}{money(gain)}
                </strong>
              </div>

              <div className="investment-values">
                <span>Invested: {money(item.invested)}</span>
                <span>Current: {money(item.currentValue)}</span>
              </div>

              <label>Update current market value (₹)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={item.currentValue}
                onChange={(e) => updateValue(item.id, e.target.value)}
              />

              {item.note && <p>{item.note}</p>}

              <div className="investment-actions">
                <button onClick={() => editInvestment(item)}>Edit</button>
                <button onClick={() => deleteInvestment(item.id)}>Delete</button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
