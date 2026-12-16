import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { request } from "../api.js";
import { userType } from "../models.js";
import InspectionCard from "./InspectionCard.jsx";
import styles from "../styles/Journal.module.css";

export default function Journal({ user }) {
  const [params, setParams] = useSearchParams();
  const query = params.toString();
  const apartment = params.get("apartment") || "";
  const phase = params.get("phase") || "";
  const date = params.get("date") || "";
  const sort = params.get("sort") === "oldest" ? "oldest" : "";
  const [draft, setDraft] = useState({ apartment, phase, date, sort });
  const [response, setResponse] = useState(null);
  const apartmentInput = useRef(null);
  const recordsHeading = useRef(null);
  const loading = response?.query !== query;
  const result = loading ? null : response.result;
  const error = loading ? "" : response.error;
  const hasFilters = Boolean(apartment || phase || date);
  const filterSummary = [
    apartment && `Apartment: ${apartment}`,
    phase && (phase === "move-in" ? "Move-in" : "Move-out"),
    date && `Date: ${date}`,
    sort && "Oldest first",
  ].filter(Boolean);

  useEffect(() => {
    setDraft({ apartment, phase, date, sort });
  }, [apartment, phase, date, sort]);

  useEffect(() => {
    const controller = new AbortController();
    request("/inspections?" + query, { signal: controller.signal })
      .then((result) => {
        if (!controller.signal.aborted) setResponse({ query, result });
      })
      .catch((failure) => {
        if (!controller.signal.aborted) {
          setResponse({ query, error: failure.message });
        }
      });
    return () => controller.abort();
  }, [query]);

  function editDraft({ target: { name, value } }) {
    setDraft((current) => ({ ...current, [name]: value }));
  }

  function filter(event) {
    event.preventDefault();
    const next = new URLSearchParams(
      Object.entries(draft)
        .map(([field, value]) => [field, value.trim()])
        .filter(([, value]) => value),
    );
    if (next.toString() === query) setDraft({ apartment, phase, date, sort });
    else setParams(next);
  }

  function clearFilters() {
    setDraft({ apartment: "", phase: "", date: "", sort: "" });
    if (query) setParams({});
    apartmentInput.current.focus();
  }

  function page(number) {
    const next = new URLSearchParams(params);
    next.set("page", String(number));
    recordsHeading.current.focus();
    setParams(next);
  }

  const pages = result ? Math.ceil(result.total / result.pageSize) : 0;

  return (
    <article className="workspace">
      {user.demo && (
        <p className={styles["demo-notice"]}>
          Demo mode · These inspections use synthetic records and are read-only.
        </p>
      )}
      <section className={styles["journal-hero"]}>
        <div>
          <h1>Inspection journal</h1>
          <p>
            Keep dated room observations and see what changed between move-in
            and move-out.
          </p>
          <div className={styles["journal-actions"]}>
            {!user.demo && (
              <Link className="button" to="/journal/new">
                + New inspection
              </Link>
            )}
            <Link
              className={user.demo ? "button" : "button button-secondary"}
              to="/journal/compare"
            >
              Compare inspections
            </Link>
          </div>
        </div>
        <img src="/living-room.webp" alt="" width="470" height="180" />
      </section>
      <section
        className={styles["journal-records"]}
        aria-labelledby="record-heading"
      >
        <div className="section-heading">
          <h2 id="record-heading" ref={recordsHeading} tabIndex={-1}>
            Inspection records
          </h2>
          <span role="status" aria-atomic="true">
            {loading
              ? "Loading inspections…"
              : result &&
                `${result.total.toLocaleString()} ${result.total === 1 ? "record" : "records"}${pages > 1 ? `, page ${result.page} of ${pages}` : ""}`}
          </span>
        </div>
        <form className={styles["filter-form"]} onSubmit={filter}>
          <fieldset>
            <legend>Find inspections</legend>
            <p className="hint">
              Search by apartment name, type, or date. Sort oldest first to find
              earlier inspections.
            </p>
            <div className={styles["filter-controls"]}>
              <label>
                Apartment
                <input
                  ref={apartmentInput}
                  name="apartment"
                  placeholder="Search by apartment name"
                  maxLength={100}
                  value={draft.apartment}
                  onChange={editDraft}
                />
              </label>
              <label>
                Inspection type
                <select name="phase" value={draft.phase} onChange={editDraft}>
                  <option value="">All types</option>
                  <option value="move-in">Move-in</option>
                  <option value="move-out">Move-out</option>
                </select>
              </label>
              <label>
                Inspection date
                <input
                  name="date"
                  type="date"
                  value={draft.date}
                  onChange={editDraft}
                />
              </label>
              <label>
                Sort by date
                <select name="sort" value={draft.sort} onChange={editDraft}>
                  <option value="">Newest first</option>
                  <option value="oldest">Oldest first</option>
                </select>
              </label>
            </div>
            <div className={styles["filter-actions"]}>
              <button className="button" type="submit">
                Apply filters
              </button>
              {(filterSummary.length > 0 ||
                Object.values(draft).some(Boolean)) && (
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              )}
            </div>
            {filterSummary.length > 0 && (
              <p className={styles["filter-summary"]}>
                <strong>Showing:</strong> {filterSummary.join(" · ")}
              </p>
            )}
          </fieldset>
        </form>
        {error ? (
          <p className="error" role="alert">
            {error}
          </p>
        ) : (
          result && (
            <>
              {result.records.length ? (
                <ul className={styles["inspection-grid"]}>
                  {result.records.map((record) => (
                    <InspectionCard key={record.id} record={record} />
                  ))}
                </ul>
              ) : (
                <p className="empty-state">
                  {hasFilters
                    ? "No inspections match these filters."
                    : "Add an inspection to start documenting your apartment."}
                </p>
              )}
              {pages > 1 && (
                <nav
                  className={styles["pagination"]}
                  aria-label="Inspection pages"
                >
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => page(result.page - 1)}
                    disabled={result.page <= 1}
                  >
                    Previous
                  </button>
                  <span>
                    Page {result.page} of {pages}
                  </span>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => page(result.page + 1)}
                    disabled={result.page >= pages}
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )
        )}
      </section>
    </article>
  );
}

Journal.propTypes = { user: userType.isRequired };
