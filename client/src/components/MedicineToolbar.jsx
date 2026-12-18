// Search box + status filter chips + sort dropdown (shared by Dashboard and All Medicines).
import { FILTER_OPTIONS } from "../utils/reminder.js";
import Icon from "./Icon.jsx";

// Props: search, onSearch, filter, onFilter, counts, sort, onSort, sortOptions, placeholder
function MedicineToolbar({ search, onSearch, filter, onFilter, counts, sort, onSort, sortOptions, placeholder }) {
  return (
    <div className="toolbar">
      <div className="toolbar-row">
        <div className="search-box">
          <Icon name="search" size={18} />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={placeholder}
            aria-label="Search medicines"
          />
          {search && (
            <button className="icon-btn" onClick={() => onSearch("")} aria-label="Clear search">
              <Icon name="x" size={16} />
            </button>
          )}
        </div>

        <div className="sort-box">
          <label htmlFor="sort-select">Sort by</label>
          <select id="sort-select" value={sort} onChange={(e) => onSort(e.target.value)}>
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="chips" role="group" aria-label="Filter by status">
        {FILTER_OPTIONS.map((option) => (
          <button
            key={option}
            className={`chip ${filter === option ? "active" : ""}`}
            onClick={() => onFilter(option)}
            aria-pressed={filter === option}
          >
            {option}
            <span className="chip-count">{counts[option]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default MedicineToolbar;
