import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import AllMedicines from "./pages/AllMedicines.jsx";
import AddMedicine from "./pages/AddMedicine.jsx";
import EditMedicine from "./pages/EditMedicine.jsx";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/medicines" element={<ProtectedRoute><AllMedicines /></ProtectedRoute>} />
      <Route path="/add-medicine" element={<ProtectedRoute><AddMedicine /></ProtectedRoute>} />
      <Route path="/edit-medicine/:id" element={<ProtectedRoute><EditMedicine /></ProtectedRoute>} />

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
