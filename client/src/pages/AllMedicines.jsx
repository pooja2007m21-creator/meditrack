// Lists ALL of the user's medicines (any date) with search, status filter and sorting.
import { useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout.jsx";
import MedicineCard from "../components/MedicineCard.jsx";
import MedicineToolbar from "../components/MedicineToolbar.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Icon from "../components/Icon.jsx";
import { ListSkeleton } from "../components/LoadingSkeleton.jsx";
import useMedicines from "../utils/useMedicines.js";
import useNow from "../utils/useNow.js";
import { SORT_OPTIONS_ALL, countByLabel, labelMedicines, searchAndFilter, sortItems } from "../utils/reminder.js";

function AllMedicines() {
  const now = useNow();
  const { medicines, loading, error, busyId, reload, markTaken, remove } = useMedicines();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("date-desc");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const all = labelMedicines(medicines, now);
  const counts = countByLabel(all);
  const visible = sortItems(searchAndFilter(all, search, filter), sort);

  const confirmDelete = async () => {
    setDeleting(true);
    await remove(toDelete);
    setDeleting(false);
    setToDelete(null);
  };

  return (
    <AppLayout title="All Medicines" subtitle="Search, filter and manage every medicine">
      {error && (
        <div className="alert alert-error" role="alert">
          <Icon name="alert" size={18} />
          <span>{error}</span>
          <button className="btn btn-outline btn-sm alert-action" onClick={reload}>Try again</button>
        </div>
      )}

      {loading ? (
        <ListSkeleton count={4} />
      ) : !error && medicines.length === 0 ? (
        <EmptyState icon="pill" title="No medicines added yet" text="Add your first medicine to see it here.">
          <Link to="/add-medicine" className="btn btn-primary"><Icon name="plus" size={18} />Add Medicine</Link>
        </EmptyState>
      ) : (
        !error && (
          <section className="panel">
            <MedicineToolbar
              search={search}
              onSearch={setSearch}
              filter={filter}
              onFilter={setFilter}
              counts={counts}
              sort={sort}
              onSort={setSort}
              sortOptions={SORT_OPTIONS_ALL}
              placeholder="Search by name, dosage or notes..."
            />
            <p className="result-count">Showing {visible.length} of {medicines.length} medicines</p>

            {visible.length === 0 ? (
              <EmptyState icon="search" title="No matching medicines" text="Try a different search or filter.">
                <button className="btn btn-outline" onClick={() => { setSearch(""); setFilter("All"); }}>Clear filters</button>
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
          </section>
        )
      )}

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

export default AllMedicines;
