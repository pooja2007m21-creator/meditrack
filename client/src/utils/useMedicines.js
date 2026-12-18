// Custom hook: loads the logged-in user's medicines and provides Taken / Delete actions.
// Used by the Dashboard and the All Medicines page so the logic is written only once.
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

function useMedicines() {
  const { request } = useAuth();
  const toast = useToast();

  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null); // id of the medicine currently being updated

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await request("/medicines");
      setMedicines(data.medicines);
    } catch (err) {
      if (err.status !== 401) setError(err.message); // 401 is handled by AuthContext (logout)
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const markTaken = async (medicine) => {
    setBusyId(medicine._id);
    try {
      const data = await request(`/medicines/${medicine._id}/taken`, { method: "PATCH" });
      // functional update: always works on the latest list
      setMedicines((prev) => prev.map((m) => (m._id === medicine._id ? data.medicine : m)));
      toast.success(`${medicine.medicineName} marked as taken.`);
    } catch (err) {
      if (err.status !== 401) toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (medicine) => {
    try {
      await request(`/medicines/${medicine._id}`, { method: "DELETE" });
      setMedicines((prev) => prev.filter((m) => m._id !== medicine._id));
      toast.success(`${medicine.medicineName} deleted.`);
      return true;
    } catch (err) {
      if (err.status !== 401) toast.error(err.message);
      return false;
    }
  };

  return { medicines, loading, error, busyId, reload: load, markTaken, remove };
}

export default useMedicines;
