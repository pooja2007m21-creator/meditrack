// Form shared by the Add and Edit pages.
import { useState } from "react";
import InputField from "./InputField.jsx";
import Icon from "./Icon.jsx";
import Spinner from "./Spinner.jsx";

const TIME_PRESETS = [
  { label: "Morning", time: "08:00" },
  { label: "Afternoon", time: "13:00" },
  { label: "Evening", time: "18:00" },
  { label: "Night", time: "21:00" },
];

const NOTES_LIMIT = 300;

// Props: initialData, onSubmit(data), onCancel, submitLabel, loading
function MedicineForm({ initialData, onSubmit, onCancel, submitLabel, loading }) {
  const [form, setForm] = useState(initialData);
  const [errors, setErrors] = useState({});

  const setField = (name, value) => {
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const handleChange = (e) => setField(e.target.name, e.target.value);

  const validate = () => {
    const newErrors = {};
    if (!form.medicineName.trim()) newErrors.medicineName = "Medicine name is required";
    if (!form.dosage.trim()) newErrors.dosage = "Dosage is required";
    if (!form.date) newErrors.date = "Date is required";
    if (!form.time) newErrors.time = "Time is required";
    if (form.notes.length > NOTES_LIMIT) newErrors.notes = `Notes must be at most ${NOTES_LIMIT} characters`;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    // send trimmed values
    onSubmit({
      medicineName: form.medicineName.trim(),
      dosage: form.dosage.trim(),
      date: form.date,
      time: form.time,
      notes: form.notes.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="med-form">
      <div className="form-section">
        <h3 className="form-section-title"><Icon name="pill" size={18} /> Medicine details</h3>
        <div className="form-grid">
          <InputField
            label="Medicine Name *"
            id="medicineName"
            name="medicineName"
            icon="pill"
            value={form.medicineName}
            onChange={handleChange}
            placeholder="e.g. Sample Medicine"
            error={errors.medicineName}
            maxLength={100}
          />
          <InputField
            label="Dosage *"
            id="dosage"
            name="dosage"
            icon="package"
            value={form.dosage}
            onChange={handleChange}
            placeholder="e.g. 1 tablet"
            error={errors.dosage}
            maxLength={100}
          />
        </div>
      </div>

      <div className="form-section">
        <h3 className="form-section-title"><Icon name="clock" size={18} /> Schedule</h3>
        <div className="form-grid">
          <InputField
            label="Date *"
            id="date"
            name="date"
            type="date"
            value={form.date}
            onChange={handleChange}
            error={errors.date}
          />
          <InputField
            label="Time *"
            id="time"
            name="time"
            type="time"
            value={form.time}
            onChange={handleChange}
            error={errors.time}
          />
        </div>
        <div className="time-presets" role="group" aria-label="Quick time">
          <span>Quick time:</span>
          {TIME_PRESETS.map((preset) => (
            <button
              type="button"
              key={preset.label}
              className={`chip chip-sm ${form.time === preset.time ? "active" : ""}`}
              onClick={() => setField("time", preset.time)}
            >
              {preset.label} · {preset.time}
            </button>
          ))}
        </div>
      </div>

      <div className="form-section">
        <h3 className="form-section-title"><Icon name="fileText" size={18} /> Notes</h3>
        <InputField
          label="Notes (optional)"
          id="notes"
          name="notes"
          as="textarea"
          rows="3"
          value={form.notes}
          onChange={handleChange}
          placeholder="e.g. After food"
          error={errors.notes}
          hint={`${form.notes.length}/${NOTES_LIMIT} characters`}
          maxLength={NOTES_LIMIT}
        />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <Spinner light size={16} /> : <Icon name="check" size={17} />}
          {loading ? "Saving..." : submitLabel}
        </button>
        <button type="button" className="btn btn-outline" onClick={onCancel} disabled={loading}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default MedicineForm;
