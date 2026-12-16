import { Link } from "react-router-dom";
import { dateLabel, inspectionType, phaseLabel } from "../models.js";
import styles from "../styles/InspectionCard.module.css";

export default function InspectionCard({ record }) {
  return (
    <li className={styles["inspection-card"]}>
      <div className={styles["inspection-card-meta"]}>
        <span className={"phase " + record.phase}>
          {phaseLabel[record.phase]}
        </span>
        <time dateTime={record.date}>{dateLabel(record.date)}</time>
      </div>
      <h3>{record.apartment}</h3>
      <p>
        {record.rooms.length} {record.rooms.length === 1 ? "room" : "rooms"}{" "}
        documented
      </p>
      <Link
        className={styles["inspection-card-link"]}
        aria-label={
          "View inspection: " +
          record.apartment +
          " " +
          phaseLabel[record.phase] +
          " on " +
          dateLabel(record.date)
        }
        to={"/journal/" + record.id}
      >
        View inspection
      </Link>
    </li>
  );
}

InspectionCard.propTypes = { record: inspectionType.isRequired };
