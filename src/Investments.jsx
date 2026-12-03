
import { useState } from "react";

const money = n =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(n || 0));

export default function Investments({ entries = [], onChange }) {
  const [name, setName] = useState("");
  const [type, setType] = useState("Stocks");
  const [amount, setAmount] = useState("");
  const [currentValue, setCurrentValue] = useState("");
  const [date, setDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [note, setNote] = useState("");

  const totalInvested = entries.reduce(
    (sum, item) => sum + Number(item.amount || 0), 0
  );

  const totalValue = entries.reduce(
    (sum, item) => sum + Number(item.currentValue ?? item.amount ?? 0), 0
  );

  const profitLoss = totalValue - totalInvested;

  const addInvestment = () => {
    if (!name.trim() || Number(amount) <= 0 || Number(currentValue) < 0) {
      alert("Please enter a name and valid investment amounts.");
      return;
    }

    const entry = {
      id: crypto.randomUUID?.() || String(Date.now()),
      name: name.trim(),
      type,
      amount: Number(amount),
      currentValue: Number(currentValue),
      date,
      note: note.trim()
    };

    onChange([entry, ...entries]);

    setName("");
    setAmount("");
    setCurrentValue("");
    setNote("");
    setDate(new Date().toISOString().slice(0, 10));
  };

  const deleteInvestment = id => {
    onChange(entries.filter(item => item.id !== id));
  };

  return (
    <div className="page-enter">
      <div className="section-title">
        <div>
          <span className="kicker">GROW YOUR FUTURE</span>
          <h2>My Investments 📈</h2>
          <p className="muted">
            Keep track of your investments in one place.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card lavender">
          <span className="stat-label">Total invested</span>
          <strong>{money(totalInvested)}</strong>
        </div>

        <div className="stat-card mint">
          <span className="stat-label">Current value</span>
          <strong>{money(totalValue)}</strong>
        </div>

        <div className="stat-card butter">
          <span className="stat-label">Profit / Loss</span>
          <strong>{money(profitLoss)}</strong>
          <small>
            {profitLoss >= 0 ? "Overall gain" : "Overall loss"}
          </small>
        </div>
      </div>

      <section className="surface form-surface">
        <span className="kicker">NEW INVESTMENT</span>
        <h3>Add an investment</h3>

        <label>Investment name</label>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g. Reliance, Gold, Bitcoin"
        />

        <label>Investment type</label>
        <select
          value={type}
          onChange={e => setType(e.target.value)}
        >
          <option>Stocks</option>
          <option>Mutual Funds</option>
          <option>Fixed Deposit</option>
          <option>Gold</option>
          <option>Real Estate</option>
          <option>Recurring Deposit</option>
          <option>Bonds</option>
          <option>Other</option>
        </select>

        <label>Amount invested (₹)</label>
        <input
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={e => setAmount(e.target.value)}
          placeholder="Enter invested amount"
        />

        <label>Current value (₹)</label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={currentValue}
          onChange={e => setCurrentValue(e.target.value)}
          placeholder="Enter current value"
        />

        <label>Investment date</label>
        <input
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
        />

        <label>Notes (optional)</label>
        <input
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="Additional details"
        />

        <button
          className="button-primary"
          onClick={addInvestment}
        >
          ＋ Add Investment
        </button>
      </section>

      <section className="surface">
        <div className="surface-head">
          <div>
            <span className="kicker">YOUR PORTFOLIO</span>
            <h3>Investment history</h3>
          </div>
        </div>

        {entries.length === 0 ? (
          <p className="muted">
            No investments added yet. Add your first investment above.
          </p>
        ) : (
          entries.map(item => {
            const gain =
              Number(item.currentValue ?? item.amount) -
              Number(item.amount);

            return (
              <div className="transaction-row" key={item.id}>
                <div className="transaction-icon">📈</div>

                <div className="transaction-desc">
                  <b>{item.name}</b>
                  <small>
                    {item.type} · {item.date}
                    {item.note ? ` · ${item.note}` : ""}
                  </small>
                  <small>
                    Invested: {money(item.amount)}
                  </small>
                </div>

                <div>
                  <strong>
                    {money(item.currentValue ?? item.amount)}
                  </strong>
                  <small
                    style={{
                      display: "block",
                      color: gain >= 0 ? "green" : "red"
                    }}
                  >
                    {gain >= 0 ? "+" : ""}{money(gain)}
                  </small>
                </div>

                <button
                  className="remove-button"
                  onClick={() => deleteInvestment(item.id)}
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
