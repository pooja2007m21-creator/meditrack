import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppLayout from "../components/AppLayout.jsx";
import MedicineForm from "../components/MedicineForm.jsx";
import Icon from "../components/Icon.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { getTodayString } from "../utils/reminder.js";

function AddMedicine() {
  const { request } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const initialData = { medicineName: "", dosage: "", date: getTodayString(), time: "", notes: "" };

  const handleSubmit = async (formData) => {
    setLoading(true);
    setError("");
    try {
      await request("/medicines", { method: "POST", body: formData });
      toast.success("Medicine added successfully!");
      navigate("/dashboard");
    } catch (err) {
      if (err.status !== 401) setError(err.message);
      setLoading(false);
    }
  };

  return (
    <AppLayout title="Add Medicine" subtitle="Schedule a new medicine reminder">
      <div className="form-page">
        <Link to="/dashboard" className="back-link"><Icon name="arrowLeft" size={16} />Back to dashboard</Link>
        <div className="panel form-panel">
          <h2>New medicine</h2>
          <p className="muted-text">Fields marked * are required. Use sample data only.</p>
          {error && <div className="alert alert-error" role="alert"><Icon name="alert" size={18} />{error}</div>}
          <MedicineForm
            initialData={initialData}
            onSubmit={handleSubmit}
            onCancel={() => navigate("/dashboard")}
            submitLabel="Save Medicine"
            loading={loading}
          />
        </div>
      </div>
    </AppLayout>
  );
}

export default AddMedicine;
