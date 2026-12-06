import { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { api } from '../lib/api'
import Modal from './Modal'

const FEATURE_INFO = {
  days_since_last_rental: { name: 'Days since last rental', formula: 'Today − date the last rental was returned', why: 'How long they have been away' },
  total_rentals_completed: { name: 'Completed rentals', formula: 'Count of completed rentals', why: 'How loyal they are' },
  avg_days_between_rentals: { name: 'Average gap between rentals', formula: 'Average days from one rental to the next', why: 'Their usual rhythm' },
  late_return_rate: { name: 'Late-return rate', formula: 'Late returns ÷ completed rentals', why: 'How they treat the rules' },
  preferred_service_type: { name: 'Preferred service', formula: 'Service they chose most often', why: 'Self-drive, with driver, or pickup' },
  customer_tenure_days: { name: 'Customer for (days)', formula: 'Today − date of their first rental', why: 'How long they have known Pardz' },
}

const pct = (value) => `${Math.round(value * 100)}%`

function formatValue(name, value) {
  if (name === 'late_return_rate') return pct(value)
  if (name === 'preferred_service_type') return String(value).replace('_', ' ')
  return Number(value).toLocaleString()
}

function Section({ step, title, children }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold">
        {step && <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs text-white" style={{ background: 'var(--gradient-primary)' }}>{step}</span>}
        {title}
      </h3>
      {children}
    </section>
  )
}

// "How churn is computed": the model's method in plain words, a worked example and its measured numbers.
//   example - one rated customer from the list ({ full_name, churn, churnFeatures }) used as the worked example
export default function ChurnExplainer({ example, onClose, onRetrained }) {
  const [report, setReport] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/admin/churn/model').then(setReport).catch((loadError) => setError(loadError.message))
  }, [])

  async function retrain() {
    setBusy(true)
    setError('')
    try {
      setReport(await api.post('/admin/churn/retrain'))
      onRetrained?.()
    } catch (retrainError) {
      setError(retrainError.message)
    }
    setBusy(false)
  }

  // All numbers below come from the saved model report, so they update after every retrain.
  const trees = report?.params?.n_estimators ?? 200
  const threshold = report?.risk_threshold ?? 0.5
  const recallTarget = report?.recall_target ?? 0.75
  const muted = { color: 'var(--text-muted)' }

  return (
    <Modal title="How churn is computed" description="How the model rates each customer, in plain words." onClose={onClose} size="max-w-3xl">
      <div className="flex flex-col gap-6 text-sm">
        <div className="rounded-xl p-4" style={{ background: 'var(--bg-surface-2)' }}>
          <p className="font-semibold mb-1">In short</p>
          <p style={muted}>
            WheelSync turns each customer's rentals into <b>6 numbers</b>. A <b>Random Forest</b> of {trees} small decision trees
            compares those numbers with past customers who kept renting or stopped. The share of trees that say <b>"will stop renting"</b> is
            the <b>churn risk %</b>. It only supports your decision: it never sends promotions or blocks bookings.
          </p>
        </div>

        <Section step="1" title="The 6 numbers">
          <div className="overflow-x-auto rounded-xl" style={{ border: '1px solid var(--border-soft)' }}>
            <table className="w-full text-xs">
              <thead><tr className="text-left" style={muted}>
                <th className="px-3 py-2 font-medium">Number</th>
                <th className="px-3 py-2 font-medium">How it is counted</th>
                <th className="px-3 py-2 font-medium">What it tells us</th>
                {example && <th className="px-3 py-2 font-medium">{example.full_name}</th>}
              </tr></thead>
              <tbody>
                {Object.entries(FEATURE_INFO).map(([key, info]) => (
                  <tr key={key} style={{ borderTop: '1px solid var(--border-soft)' }}>
                    <td className="px-3 py-2 font-medium">{info.name}</td>
                    <td className="px-3 py-2" style={muted}>{info.formula}</td>
                    <td className="px-3 py-2" style={muted}>{info.why}</td>
                    {example && <td className="px-3 py-2 font-semibold whitespace-nowrap">{formatValue(key, example.churnFeatures[key])}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs" style={muted}>
            Customers with fewer than 2 completed rentals are shown as <b>New Customer - Not Yet Rated</b>, because there is not enough history yet.
          </p>
        </Section>

        <Section step="2" title="How the model learned">
          <p style={muted}>
            The system looks at past customers. If a customer did <b>not</b> rent again within <b>180 days</b>, that counts as someone who
            <b> left</b>. If they did rent again, they counted as <b>staying</b>.
          </p>
          {report && (
            <p style={muted}>
              It learned from <b>{report.training_rows} past cases</b>, of which <b>{report.churned_rows} were customers who left</b>.
              The cases were split: <b>{report.train_rows}</b> used for learning and <b>{report.test_rows}</b> kept aside to test the model
              on customers it had never seen.
            </p>
          )}
        </Section>

        <Section step="3" title="From trees to one percentage">
          <div className="rounded-xl px-4 py-3 text-center font-mono text-sm" style={{ background: 'var(--bg-surface-2)' }}>
            Churn risk = (tree₁ + tree₂ + … + tree{trees}) ÷ {trees}
          </div>
          <p style={muted}>
            Each tree asks simple yes/no questions about the 6 numbers and gives its own answer. The average of all {trees} trees
            becomes the risk %, so no single tree decides.
            {example && example.churn.probability != null && <> For <b>{example.full_name}</b>, the trees give <b>{pct(example.churn.probability)}</b>.</>}
          </p>
        </Section>

        <Section step="4" title="What the labels mean">
          <ul className="flex flex-col gap-1.5" style={muted}>
            <li><span className="badge badge-rejected mr-2">At Risk of Churn</span>risk is {pct(threshold)} or higher.</li>
            <li><span className="badge badge-accepted mr-2">Likely to Return</span>risk is below {pct(threshold)}.</li>
            <li><span className="badge badge-rejected mr-2">Valuable – At Risk</span>at risk, and among the top 25% of customers by number of rentals. A regular customer to contact first.</li>
            <li><span className="mr-2 text-xs">New Customer - Not Yet Rated</span>fewer than 2 completed rentals.</li>
          </ul>
          <p className="text-xs" style={muted}>
            Why {pct(threshold)}? Missing a customer who is about to leave costs the most, so the cut-off is the highest value that still
            catches at least {pct(recallTarget)} of the customers who really left.
          </p>
        </Section>

        <div className="modal-actions flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs" style={muted}>
            {report ? `Model trained ${new Date(report.trained_at).toLocaleString()}. Retrain after new rentals are completed.` : ''}
            {error && report && <span style={{ color: 'var(--danger)' }}> {error}</span>}
          </span>
          <div className="flex gap-2">
            <button onClick={retrain} disabled={busy} className="btn-ghost flex items-center gap-1.5 px-3 py-2 text-sm"><RefreshCw size={14} className={busy ? 'animate-spin' : ''} /> {busy ? 'Retraining…' : 'Retrain model'}</button>
            <button onClick={onClose} className="btn-primary px-4 py-2 text-sm">Close</button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
