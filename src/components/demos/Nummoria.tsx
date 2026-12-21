import { useState } from "react";
import { ChartNoAxesCombined, Plus, Undo2 } from "lucide-react";
import { useDiscovery } from "../../lib/discovery";

const labels = ["Income", "Food", "Travel", "Gear", "Invest"];
type Entry = { category: string; cents: number };
const initial: Entry[] = [
  { category: "Income", cents: 150000 },
  { category: "Travel", cents: 12000 },
  { category: "Gear", cents: 27000 },
  { category: "Invest", cents: 35000 },
  { category: "Food", cents: 5600 },
];
const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
const money = (cents: number) => currency.format(cents / 100);
const signed = (entry: Entry) =>
  entry.category === "Income" ? entry.cents : -entry.cents;

export default function Nummoria() {
  const { tryDemo } = useDiscovery();
  const [entries, setEntries] = useState(initial);
  const [category, setCategory] = useState("Food");
  const [amount, setAmount] = useState("25");
  const [error, setError] = useState("");
  const balance = entries.reduce((n, e) => n + signed(e), 0);
  const totals = labels.map((label) =>
    entries.reduce((n, e) => n + (e.category === label ? e.cents : 0), 0),
  );
  const spent = totals[0] - totals[4] - balance;
  const metrics = [
    ["Available", balance],
    ["Spent", spent],
    ["Invested", totals[4]],
  ] as const;
  function add() {
    const cents = Math.round(Number(amount) * 100);
    if (category !== "Income" && cents > balance) {
      setError(
        "That’s more than the available cash. Add income or choose a smaller amount.",
      );
      return;
    }
    setError("");
    setEntries([...entries, { category, cents }]);
    tryDemo("nummoria");
  }
  return (
    <div className="toy ledger">
      <div className="toy-label">
        <ChartNoAxesCombined size={16} /> Nummoria / Practice account
      </div>
      <div className="balances" aria-live="polite">
        {metrics.map(([label, n]) => (
          <div key={label}>
            <small>{label}</small>
            <strong>{money(n)}</strong>
          </div>
        ))}
      </div>
      <div className="allocation" aria-hidden="true">
        {[balance, ...totals.slice(1)].map((cents, i) => (
          <i key={i} style={{ width: (100 * cents) / totals[0] + "%" }} />
        ))}
      </div>
      <div className="allocation-key">
        {labels.map((label, i) => (
          <span key={label}>
            {i ? label : "Cash"}{" "}
            {Math.round((100 * (i ? totals[i] : balance)) / totals[0])}%
          </span>
        ))}
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          add();
        }}
      >
        <div className="input-row">
          <label>
            Category
            <select
              value={category}
              onChange={(e) => {
                setError("");
                setCategory(e.target.value);
              }}
            >
              {labels.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            Amount ($)
            <input
              type="number"
              inputMode="decimal"
              min="0.01"
              max="99999"
              step="0.01"
              required
              value={amount}
              onChange={(e) => {
                setError("");
                setAmount(e.target.value);
              }}
            />
          </label>
          <button className="toy-action">
            <Plus size={16} /> Add
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
      </form>
      <div className="entries">
        <div>
          <strong>Latest activity</strong>
          <button
            disabled={entries.length === initial.length}
            onClick={() => {
              setEntries(entries.slice(0, -1));
              setError("");
            }}
          >
            <Undo2 size={14} /> Undo
          </button>
        </div>
        {entries
          .slice(-3)
          .reverse()
          .map((e, i) => (
            <div key={entries.length - i}>
              <span>{e.category}</span>
              <span>
                {e.category === "Income" ? "+" : ""}
                {money(signed(e))}
              </span>
            </div>
          ))}
      </div>
      <p className="fine-print">
        Try a purchase, a deposit or an investment. This sample ledger resets
        when you leave. Investments move cash into holdings at cost.
      </p>
    </div>
  );
}
