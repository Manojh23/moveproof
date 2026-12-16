import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { request } from "../api.js";
import { dateLabel, userType } from "../models.js";
import { money, statuses } from "../settlementModels.js";
import styles from "../styles/SettlementDetail.module.css";
import listStyles from "../styles/Settlements.module.css";

export default function SettlementDetail({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [record, setRecord] = useState(null);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const deleteButton = useRef(null);
  const cancelButton = useRef(null);

  useEffect(() => {
    if (confirm) cancelButton.current?.focus();
  }, [confirm]);

  useEffect(() => {
    const controller = new AbortController();
    request("/settlements/" + id, { signal: controller.signal })
      .then(setRecord)
      .catch((error) => {
        if (!controller.signal.aborted) setError(error.message);
      });
    return () => controller.abort();
  }, [id]);

  async function remove() {
    setBusy(true);
    setError("");
    try {
      await request("/settlements/" + id, { method: "DELETE" });
      navigate("/settlements");
    } catch (error) {
      setError(error.message);
      setBusy(false);
    }
  }

  const names = new Map(record?.roommates.map(({ id, name }) => [id, name]));
  const totals = record?.summary.totals;

  return (
    <article className="workspace">
      <Link className="back-link" to="/settlements">
        ← Deposit tracker
      </Link>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {!record && !error && <p role="status">Loading settlement…</p>}
      {record && (
        <>
          <div className={styles["settlement-detail-header"]}>
            <div>
              <span
                className={listStyles["settlement-status"]}
                data-status={record.summary.status}
              >
                {statuses[record.summary.status]}
              </span>
              <h1>{record.apartment}</h1>
            </div>
            {!user.demo && (
              <div className={styles["settlement-actions"]}>
                <Link
                  className="button button-secondary"
                  to={"/settlements/" + id + "/edit"}
                >
                  Edit settlement
                </Link>
                <button
                  className="button button-secondary danger"
                  type="button"
                  ref={deleteButton}
                  aria-expanded={confirm}
                  onClick={() => setConfirm(true)}
                >
                  Delete settlement
                </button>
              </div>
            )}
          </div>
          {confirm && (
            <div
              className={styles["settlement-panel"]}
              role="group"
              aria-label="Confirm deletion"
            >
              <p>Delete this settlement and its refund history?</p>
              <div className={styles["settlement-actions"]}>
                <button
                  type="button"
                  className="button button-secondary"
                  ref={cancelButton}
                  onClick={() => {
                    setConfirm(false);
                    deleteButton.current.focus();
                  }}
                  disabled={busy}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="button button-danger"
                  onClick={remove}
                  disabled={busy}
                >
                  Delete settlement
                </button>
              </div>
            </div>
          )}
          <dl className={styles["settlement-totals"]}>
            {[
              ["Deposit", totals.contributionCents],
              ["Agreed deductions", totals.deductedCents],
              ["Refunds received", totals.receivedCents],
              ["Remaining refund", totals.balanceCents],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{money(value)}</dd>
              </div>
            ))}
          </dl>
          <section
            className={styles["settlement-panel"]}
            aria-labelledby="roommate-breakdown"
          >
            <h2 id="roommate-breakdown">Roommate breakdown</h2>
            <div
              className={styles["settlement-table"]}
              role="region"
              aria-label="Roommate balances table"
              tabIndex={0}
            >
              <table>
                <thead>
                  <tr>
                    {[
                      "Roommate",
                      "Deposit",
                      "Deductions",
                      "Expected",
                      "Received",
                      "Remaining",
                    ].map((heading) => (
                      <th key={heading} scope="col">
                        {heading}
                      </th>
                    ))}
                    {totals.excessCents > 0 && <th scope="col">Overpayment</th>}
                  </tr>
                </thead>
                <tbody>
                  {record.summary.people.map((person) => (
                    <tr key={person.id}>
                      <th scope="row">{person.name}</th>
                      {[
                        person.contributionCents,
                        person.deductedCents,
                        person.expectedCents,
                        person.receivedCents,
                        person.balanceCents,
                      ].map((value, index) => (
                        <td key={index}>{money(value)}</td>
                      ))}
                      {totals.excessCents > 0 && (
                        <td>{money(person.excessCents)}</td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <div className={styles["settlement-detail-grid"]}>
            <section className={styles["settlement-panel"]}>
              <h2>Agreed deductions</h2>
              {record.deductions.length ? (
                <ul className={styles["settlement-entries"]}>
                  {record.deductions.map((deduction, index) => (
                    <li key={index}>
                      <div>
                        <strong>{deduction.label}</strong>
                        <p>
                          {names.get(deduction.roommateId) || "Split equally"}
                        </p>
                      </div>
                      <span>{money(deduction.amountCents)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No deductions recorded.</p>
              )}
            </section>
            <section className={styles["settlement-panel"]}>
              <h2>Refund and follow-up history</h2>
              {!record.payments.length && !record.notes.length ? (
                <p>No payments or notes yet.</p>
              ) : (
                <ul className={styles["settlement-entries"]}>
                  {[...record.payments, ...record.notes]
                    .sort((a, b) => b.date.localeCompare(a.date))
                    .map((entry, index) => (
                      <li key={index}>
                        <div>
                          <time dateTime={entry.date}>
                            {dateLabel(entry.date)}
                          </time>
                          <p>{entry.note || names.get(entry.roommateId)}</p>
                        </div>
                        {entry.amountCents && (
                          <span>{money(entry.amountCents)}</span>
                        )}
                      </li>
                    ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </article>
  );
}

SettlementDetail.propTypes = { user: userType.isRequired };
