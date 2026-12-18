import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppLayout from "../components/AppLayout.jsx";
import SummaryCard from "../components/SummaryCard.jsx";
import MedicineCard from "../components/MedicineCard.jsx";
import MedicineToolbar from "../components/MedicineToolbar.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Icon from "../components/Icon.jsx";
import Spinner from "../components/Spinner.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { ListSkeleton, StatsSkeleton } from "../components/LoadingSkeleton.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import useMedicines from "../utils/useMedicines.js";
import useNow from "../utils/useNow.js";
import { getGreeting } from "../utils/helpers.js";
import {
  SORT_OPTIONS_TODAY,
  countByLabel,
  describeTiming,
  formatDate,
  formatTime,
  getDateString,
  getTodayString,
  labelMedicines,
  searchAndFilter,
  sortItems,
  statusSlug,
} from "../utils/reminder.js";

function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const now = useNow(); // refreshes every minute so labels stay current
  const { medicines, loading, error, busyId, reload, markTaken, remove } = useMedicines();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("time-asc");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // ----- calculate everything from the medicine list and the current time -----
  const today = getTodayString(now);
  const todays = labelMedicines(medicines.filter((m) => getDateString(m) === today), now);
  const counts = countByLabel(todays);
  const visible = sortItems(searchAndFilter(todays, search, filter), sort);

  const takenToday = counts.Taken;
  const progress = todays.length ? Math.round((takenToday / todays.length) * 100) : 0;
  const missedToday = sortItems(todays.filter((i) => i.label === "Missed"), "time-asc");

  // Next reminder: first pending medicine today, otherwise the next upcoming one on a later date
  const pendingToday = sortItems(todays.filter((i) => i.label === "Due Now" || i.label === "Upcoming"), "time-asc");
  const laterUpcoming = sortItems(labelMedicines(medicines, now).filter((i) => i.label === "Upcoming"), "time-asc");
  const nextItem = pendingToday[0] || laterUpcoming[0] || null;

  const clearFilters = () => {
    setSearch("");
    setFilter("All");
  };

  const confirmDelete = async () => {
    setDeleting(true);
    await remove(toDelete);
    setDeleting(false);
    setToDelete(null);
  };

  // ----- text for the welcome banner -----
  let summaryText = "Add your first medicine to get started.";
  if (medicines.length > 0 && todays.length === 0) summaryText = "Nothing is scheduled for today.";
  if (todays.length > 0) {
    summaryText = `${takenToday} of ${todays.length} medicine${todays.length > 1 ? "s" : ""} taken today`;
    if (counts["Due Now"] > 0) summaryText += `, ${counts["Due Now"]} due now.`;
    else summaryText += ".";
  }

  return (
    <AppLayout title="Dashboard" subtitle="Your medicine overview for today">
      {/* Welcome banner */}
      <section className="hero">
        <div>
          <p className="hero-eyebrow"><Icon name="sparkle" size={14} /> {getGreeting(now)}</p>
          <h2>Welcome, {user?.name}</h2>
          <p className="hero-text">{loading ? "Loading your schedule..." : summaryText}</p>
        </div>
        <Link to="/add-medicine" className="btn btn-light">
          <Icon name="plus" size={18} />
          Add Medicine
        </Link>
      </section>

      {error && (
        <div className="alert alert-error" role="alert">
          <Icon name="alert" size={18} />
          <span>{error}</span>
          <button className="btn btn-outline btn-sm alert-action" onClick={reload}>Try again</button>
        </div>
      )}

      {/* Statistics */}
      {loading ? (
        <StatsSkeleton />
      ) : (
        <section className="stats-grid" aria-label="Summary">
          <SummaryCard label="Total Medicines" value={medicines.length} sub="All saved medicines" icon="pill" tone="total" />
          <SummaryCard label="Due Now" value={counts["Due Now"]} sub="Today" icon="bell" tone="due-now" />
          <SummaryCard label="Upcoming" value={counts.Upcoming} sub="Today" icon="clock" tone="upcoming" />
          <SummaryCard label="Missed" value={counts.Missed} sub="Today" icon="alert" tone="missed" />
        </section>
      )}

      {loading ? (
        <ListSkeleton />
      ) : !error && medicines.length === 0 ? (
        <EmptyState
          icon="pill"
          title="No medicines added yet"
          text="Add your first medicine to start getting reminder labels."
        >
          <Link to="/add-medicine" className="btn btn-primary"><Icon name="plus" size={18} />Add Medicine</Link>
        </EmptyState>
      ) : (
        !error && (
          <div className="dash-grid">
            {/* ---------- Today's schedule ---------- */}
            <section className="panel">
              <div className="panel-head">
                <h2>Today's Schedule</h2>
                <Link to="/medicines" className="link-small">View all medicines</Link>
              </div>

              {todays.length === 0 ? (
                <EmptyState icon="calendar" title="Nothing scheduled for today" text={`You have ${medicines.length} medicine(s) saved for other dates.`}>
                  <Link to="/add-medicine" className="btn btn-primary"><Icon name="plus" size={18} />Add Medicine</Link>
                </EmptyState>
              ) : (
                <>
                  <MedicineToolbar
                    search={search}
                    onSearch={setSearch}
                    filter={filter}
                    onFilter={setFilter}
                    counts={counts}
                    sort={sort}
                    onSort={setSort}
                    sortOptions={SORT_OPTIONS_TODAY}
                    placeholder="Search today's medicines..."
                  />
                  {visible.length === 0 ? (
                    <EmptyState icon="search" title="No matching medicines" text="Try a different search or filter.">
                      <button className="btn btn-outline" onClick={clearFilters}>Clear filters</button>
                    </EmptyState>
                  ) : (
                    <div className="med-list">
                      {visible.map(({ medicine, label }) => (
                        <MedicineCard
                          key={medicine._id}
                          medicine={medicine}
                          label={label}
                          now={now}
                          busy={busyId === medicine._id}
                          onTaken={markTaken}
                          onDelete={setToDelete}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}
            </section>

            {/* ---------- Side panels ---------- */}
            <div className="dash-side">
              <section className="panel next-panel">
                <h2>Next Reminder</h2>
                {nextItem ? (
                  <div className="next-body">
                    <StatusBadge label={nextItem.label} />
                    <h3>{nextItem.medicine.medicineName}</h3>
                    <p className="next-dosage">{nextItem.medicine.dosage}</p>
                    <p className="next-time">
                      <Icon name="clock" size={16} />
                      {formatTime(nextItem.medicine.time)}
                      {getDateString(nextItem.medicine) !== today && ` on ${formatDate(getDateString(nextItem.medicine))}`}
                    </p>
                    <p className={`next-countdown ${statusSlug(nextItem.label)}`}>{describeTiming(nextItem.medicine, nextItem.label, now)}</p>
                    <div className="next-actions">
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() => markTaken(nextItem.medicine)}
                        disabled={busyId === nextItem.medicine._id}
                      >
                        {busyId === nextItem.medicine._id ? <Spinner light size={15} /> : <Icon name="check" size={16} />}
                        Mark as Taken
                      </button>
                      <button className="btn btn-outline btn-sm" onClick={() => navigate(`/edit-medicine/${nextItem.medicine._id}`)}>
                        <Icon name="edit" size={15} />Edit
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="muted-text">No pending reminders. You are all caught up!</p>
                )}
              </section>

              <section className="panel">
                <h2>Today's Progress</h2>
                <div className="progress-row">
                  <strong>{progress}%</strong>
                  <span>{takenToday} of {todays.length} taken</span>
                </div>
                <div className="progress" role="progressbar" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100">
                  <div className="progress-fill" style={{ width: `${progress}%` }} />
                </div>
              </section>

              <section className="panel">
                <h2>Missed Reminders</h2>
                {missedToday.length === 0 ? (
                  <p className="muted-text">Nothing missed today. Great job!</p>
                ) : (
                  <ul className="mini-list">
                    {missedToday.map(({ medicine }) => (
                      <li key={medicine._id}>
                        <div>
                          <strong>{medicine.medicineName}</strong>
                          <span>{formatTime(medicine.time)} · {medicine.dosage}</span>
                        </div>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => markTaken(medicine)}
                          disabled={busyId === medicine._id}
                        >
                          {busyId === medicine._id ? <Spinner size={14} /> : "Taken"}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        )
      )}

      <p className="disclaimer center">
        Reminder labels are app notifications only, not medical advice. Educational project.
      </p>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this medicine?"
        message={toDelete ? `"${toDelete.medicineName}" will be permanently removed. This cannot be undone.` : ""}
        confirmText="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </AppLayout>
  );
}

export default Dashboard;
