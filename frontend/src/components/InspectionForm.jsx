import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { request } from "../api.js";
import styles from "../styles/InspectionForm.module.css";

const emptyRoom = { name: "", condition: "", notes: "", links: "" };
const newRoom = () => ({ ...emptyRoom, key: crypto.randomUUID() });
const longDate = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

export default function InspectionForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [record, setRecord] = useState(null);
  const [details, setDetails] = useState({
    apartment: "",
    date: "",
    phase: "move-in",
  });
  const [rooms, setRooms] = useState(() => [newRoom()]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [suggestions, setSuggestions] = useState(null);
  const [findingRooms, setFindingRooms] = useState(false);
  const newRoomInput = useRef(null);
  const roomToFocus = useRef(null);
  const apartment = details.apartment.trim();
  const selectedDate = new Date(details.date + "T00:00:00Z");
  const datePreview = Number.isFinite(selectedDate.valueOf())
    ? longDate.format(selectedDate)
    : "";
  const roomSearch = JSON.stringify([apartment, details.date]);
  const currentSuggestions =
    suggestions?.key === roomSearch ? suggestions : null;
  const moveOut = details.phase === "move-out";

  useEffect(() => {
    if (!roomToFocus.current) return;
    newRoomInput.current?.focus();
    roomToFocus.current = null;
  }, [rooms]);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    request("/inspections/" + id, { signal: controller.signal })
      .then((value) => {
        setRecord(value);
        setDetails({
          apartment: value.apartment,
          date: value.date,
          phase: value.phase,
        });
        setRooms(
          value.rooms.map((room) => ({
            ...room,
            key: crypto.randomUUID(),
            links: room.links.join("\n"),
          })),
        );
      })
      .catch((failure) => {
        if (!controller.signal.aborted) setError(failure.message);
      });
    return () => controller.abort();
  }, [id]);

  function editDetails({ target: { name, value } }) {
    setDetails((current) => ({ ...current, [name]: value }));
  }

  async function findMoveInRooms() {
    setFindingRooms(true);
    setSuggestions(null);
    try {
      const { records } = await request(
        "/inspections/choices?" + new URLSearchParams({ apartment }),
      );
      const match = records.find(
        ({ phase, date }) =>
          phase === "move-in" && (!details.date || date <= details.date),
      );
      const inspection = match && (await request("/inspections/" + match.id));
      setSuggestions({
        key: roomSearch,
        names: inspection ? inspection.rooms.map(({ name }) => name) : [],
      });
    } catch (failure) {
      setSuggestions({ key: roomSearch, error: failure.message });
    } finally {
      setFindingRooms(false);
    }
  }

  function editRoom(key, field, value) {
    setRooms((current) =>
      current.map((room) =>
        room.key === key ? { ...room, [field]: value } : room,
      ),
    );
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const observations = rooms.map(({ name, condition, notes, links }) => ({
      name,
      condition,
      notes,
      links: links
        .split("\n")
        .map((link) => link.trim())
        .filter(Boolean),
    }));

    try {
      const saved = await request("/inspections" + (id ? "/" + id : ""), {
        method: id ? "PUT" : "POST",
        body: { ...values, rooms: observations },
      });
      navigate("/journal/" + saved.id);
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  }

  return (
    <article className={`workspace ${styles["inspection-form-page"]}`}>
      <Link className="back-link" to={id ? "/journal/" + id : "/journal"}>
        ← {id ? "Back to inspection" : "Inspection journal"}
      </Link>
      <h1>{id ? "Edit inspection" : "New inspection"}</h1>
      {id &&
        !record &&
        (error ? (
          <p className="error" role="alert">
            {error}
          </p>
        ) : (
          <p role="status">Loading inspection…</p>
        ))}
      {(!id || record) && (
        <form className={styles["inspection-form"]} onSubmit={save}>
          <div className={styles["form-top"]}>
            <label>
              Apartment name
              <input
                name="apartment"
                maxLength={100}
                value={details.apartment}
                onChange={editDetails}
                placeholder="e.g. Beacon Street Apartment"
                required
              />
            </label>
            <label>
              Date
              <input
                type="date"
                name="date"
                value={details.date}
                onChange={editDetails}
                aria-describedby={
                  datePreview ? "inspection-date-preview" : undefined
                }
                required
              />
            </label>
            <label>
              Type
              <select name="phase" value={details.phase} onChange={editDetails}>
                <option value="move-in">Move-in</option>
                <option value="move-out">Move-out</option>
              </select>
            </label>
          </div>
          {datePreview && (
            <p className="hint" id="inspection-date-preview">
              Selected date: {datePreview}
            </p>
          )}
          <h2>Room observations</h2>
          <p className="hint">
            Use the same room names at move-in and move-out so the comparison
            can match them.
          </p>
          {moveOut && (
            <div className={styles["room-suggestions"]}>
              <button
                className="button button-secondary"
                type="button"
                disabled={!apartment}
                aria-disabled={findingRooms}
                onClick={() => {
                  if (!findingRooms) findMoveInRooms();
                }}
              >
                {findingRooms ? "Looking up rooms…" : "Find move-in room names"}
              </button>
              <p className="hint" role="status">
                {currentSuggestions?.error ||
                  (currentSuggestions?.names?.length
                    ? "Choose a move-in room name below, or type a different name."
                    : currentSuggestions
                      ? "No matching move-in inspection was found. You can still enter room names."
                      : "Enter the apartment name to look up rooms from its move-in inspection.")}
              </p>
              {currentSuggestions?.names?.length > 0 && (
                <datalist id="move-in-room-names">
                  {currentSuggestions.names.map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
              )}
            </div>
          )}
          {rooms.map((room, index) => (
            <fieldset className={styles["room-editor"]} key={room.key}>
              <legend>Room {index + 1}</legend>
              <div className={styles["room-fields"]}>
                <label>
                  Room name
                  <input
                    ref={room.key === roomToFocus.current ? newRoomInput : null}
                    value={room.name}
                    onChange={(event) =>
                      editRoom(room.key, "name", event.target.value)
                    }
                    maxLength={80}
                    placeholder="e.g. Living room"
                    list={
                      moveOut && currentSuggestions?.names?.length
                        ? "move-in-room-names"
                        : undefined
                    }
                    required
                  />
                </label>
                <label>
                  Condition
                  <select
                    value={room.condition}
                    required
                    onChange={(event) =>
                      editRoom(room.key, "condition", event.target.value)
                    }
                  >
                    <option value="">Select a condition</option>
                    {["Excellent", "Good", "Fair", "Needs repair"].map(
                      (condition) => (
                        <option key={condition}>{condition}</option>
                      ),
                    )}
                  </select>
                </label>
              </div>
              <label>
                Notes <span className="hint">(optional)</span>
                <textarea
                  value={room.notes}
                  onChange={(event) =>
                    editRoom(room.key, "notes", event.target.value)
                  }
                  rows={3}
                  maxLength={1000}
                />
              </label>
              <label>
                Photo links{" "}
                <span className="hint">
                  (optional, up to three links, one per line)
                </span>
                <textarea
                  value={room.links}
                  onChange={(event) =>
                    editRoom(room.key, "links", event.target.value)
                  }
                  placeholder="https://…"
                  rows={2}
                  maxLength={3002}
                />
              </label>
              {rooms.length > 1 && (
                <button
                  type="button"
                  className="plain-button danger"
                  onClick={() =>
                    setRooms((current) =>
                      current.filter(({ key }) => key !== room.key),
                    )
                  }
                >
                  Remove room {index + 1}
                </button>
              )}
            </fieldset>
          ))}
          <button
            className="button button-secondary"
            type="button"
            disabled={rooms.length >= 20}
            onClick={() => {
              const room = newRoom();
              roomToFocus.current = room.key;
              setRooms((current) => [...current, room]);
            }}
          >
            + Add room
          </button>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className={styles["form-save"]}>
            <button className="button" disabled={busy}>
              {busy ? "Saving…" : "Save inspection"}
            </button>
          </div>
        </form>
      )}
    </article>
  );
}

InspectionForm.propTypes = {};
