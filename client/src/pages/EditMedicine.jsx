import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout.jsx";
import MedicineForm from "../components/MedicineForm.jsx";
import Icon from "../components/Icon.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { getDateString } from "../utils/reminder.js";

function EditMedicine() {
  const { id } = useParams();
  const { request } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load the existing medicine to pre-fill the form
  useEffect(() => {
    const loadMedicine = async () => {
      try {
        const data = await request(`/medicines/${id}`);
        const m = data.medicine;
        setInitialData({
          medicineName: m.medicineName,
          dosage: m.dosage,
          date: getDateString(m),
          time: m.time,
          notes: m.notes || "",
        });
      } catch (err) {
        if (err.status !== 401) setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadMedicine();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleSubmit = async (formData) => {
    setSaving(true);
    setError("");
    try {
      await request(`/medicines/${id}`, { method: "PUT", body: formData });
      toast.success("Medicine updated successfully!");
      navigate("/dashboard");
    } catch (err) {
      if (err.status !== 401) setError(err.message);
      setSaving(false);
    }
  };

  return (
    <AppLayout title="Edit Medicine" subtitle="Update your medicine details">
      <div className="form-page">
        <Link to="/dashboard" className="back-link"><Icon name="arrowLeft" size={16} />Back to dashboard</Link>
        <div className="panel form-panel">
          <h2>Edit medicine</h2>
          {error && <div className="alert alert-error" role="alert"><Icon name="alert" size={18} />{error}</div>}

          {loading && (
            <div aria-busy="true">
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line short" />
            </div>
          )}

          {!loading && initialData && (
            <MedicineForm
              initialData={initialData}
              onSubmit={handleSubmit}
              onCancel={() => navigate("/dashboard")}
              submitLabel="Save Changes"
              loading={saving}
            />
          )}

          {!loading && !initialData && (
            <button className="btn btn-outline" onClick={() => navigate("/dashboard")}>Back to Dashboard</button>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

export default EditMedicine;
