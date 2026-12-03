
import { useState } from "react";

const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(n || 0));

const emptyForm = {
  name: "",
  type: "Stocks",
  invested: "",
  currentValue: "",
  date: new Date().toISOString().slice(0, 10),
  notes: "",
};

export default function Investments({ entries = [], onChange }) {
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const saveInvestment = (e) => {
    e.preventDefault();

    if (!form.name.trim() || Number(form.invested) <= 0 ||
        Number(form.currentValue) < 0) {
      alert("Please enter valid investment details.");
      return;
    }

    if (editingId) {
      const updated = entries.map((item) =>
        item.id === editingId
          ? {
              ...item,
              ...form,
              invested: Number(form.invested),
              currentValue: Number(form.currentValue),
            }
          : item
      );

      onChange(updated);
    } else {
      const newEntry = {
        id: crypto.randomUUID(),
        ...form,
        invested: Number(form.invested),
        currentValue: Number(form.currentValue),
      };

      onChange([newEntry, ...entries]);
    }

    resetForm();
  };

  const editInvestment = (item) => {
    setEditingId(item.id);

    setForm({
      name: item.name || "",
      type: item.type || "Stocks",
      invested: String(item.invested ?? ""),
      currentValue: String(item.currentValue ?? ""),
      date: item.date || new Date().toISOString().slice(0, 10),
      notes: item.notes || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteInvestment = (id) => {
    if (!window.confirm("Delete this investment?")) return;

    onChange(entries.filter((item) => item.id !== id));

    if (editingId === id) resetForm();
  };

  const totalInvested = entries.reduce(
    (sum, item) => sum + Number(item.invested || 0), 0
  );

  const currentTotal = entries.reduce(
    (sum, item) => sum + Number(item.currentValue || 0), 0
  );

  const profitLoss = currentTotal - totalInvested;

  return (
    <div className="page-enter">

      <section className="stats-grid">
        <div className="surface">
          <small>Total invested</small>
          <h2>{money(totalInvested)}</h2>
        </div>

        <div className="surface">
          <small>Current portfolio value</small>
          <h2>{money(currentTotal)}</h2>
        </div>

        <div className="surface">
          <small>Total profit / loss</small>
          <h2 style={{
            color: profitLoss >= 0 ? "#22b889" : "#ef5350"
          }}>
            {money(profitLoss)}
          </h2>
        </div>
      </section>

      <section className="surface form-surface">
        <span className="kicker">YOUR MONEY, GROWING</span>

        <h2>
          {editingId ? "Edit Investment" : "Add Investment"}
        </h2>

        <form onSubmit={saveInvestment}>

          <label>Investment name</label>
          <input
            required
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            placeholder="e.g. Gold BD"
          />

          <label>Investment type</label>
          <select
            value={form.type}
            onChange={(e) => updateField("type", e.target.value)}
          >
            <option>Stocks</option>
            <option>Mutual Funds</option>
            <option>Gold</option>
            <option>Fixed Deposit</option>
            <option>Crypto</option>
            <option>Real Estate</option>
            <option>Other</option>
          </select>

          <label>Invested amount (₹)</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            required
            value={form.invested}
            onChange={(e) => updateField("invested", e.target.value)}
            placeholder="Enter invested amount"
          />

          <label>Current value (₹)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            required
            value={form.currentValue}
            onChange={(e) => updateField("currentValue", e.target.value)}
            placeholder="Enter current value"
          />

          <label>Investment date</label>
          <input
            type="date"
            required
            value={form.date}
            onChange={(e) => updateField("date", e.target.value)}
          />

          <label>Notes (optional)</label>
          <input
            value={form.notes}
            onChange={(e) => updateField("notes", e.target.value)}
            placeholder="Additional details"
          />

          <div style={{
            display: "flex",
            gap: "10px",
            marginTop: "18px",
            flexWrap: "wrap"
          }}>
            <button className="button-primary" type="submit">
              {editingId ? "✓ Update Investment" : "+ Add Investment"}
            </button>

            {editingId && (
              <button
                className="button-secondary"
                type="button"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="surface">
        <div className="surface-head">
          <div>
            <span className="kicker">YOUR PORTFOLIO</span>
            <h3>Investment history</h3>
          </div>
          <span>{entries.length} investments</span>
        </div>

        {entries.length === 0 ? (
          <p className="muted">No investments added yet.</p>
        ) : (
          entries.map((item) => {
            const difference =
              Number(item.currentValue || 0) -
              Number(item.invested || 0);

            return (
              <div
                className="transaction-row"
                key={item.id}
                style={{ flexWrap: "wrap" }}
              >
                <div className="transaction-icon">📈</div>

                <div className="transaction-desc">
                  <b>{item.name}</b>
                  <small>
                    {item.type} · {item.date}
                  </small>
                  <small>
                    Invested: {money(item.invested)}
                  </small>
                  {item.notes && (
                    <small>{item.notes}</small>
                  )}
                </div>

                <div style={{ textAlign: "right" }}>
                  <strong>{money(item.currentValue)}</strong>
                  <small style={{
                    display: "block",
                    color: difference >= 0 ? "#22b889" : "#ef5350"
                  }}>
                    {difference >= 0 ? "+" : ""}
                    {money(difference)}
                  </small>
                </div>

                <button
                  className="button-secondary compact"
                  onClick={() => editInvestment(item)}
                >
                  ✏️ Edit
                </button>

                <button
                  className="remove-button"
                  onClick={() => deleteInvestment(item.id)}
                  title="Delete investment"
                >
                  ×
                </button>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
