const mongoose = require("mongoose");
const Medicine = require("../models/Medicine");

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

// Checks the fields sent for create/update. Returns an error message or null.
const validateMedicineBody = (body) => {
  const { medicineName, dosage, date, time } = body;

  if (!medicineName || typeof medicineName !== "string" || !medicineName.trim()) {
    return "Medicine name is required";
  }
  if (!dosage || typeof dosage !== "string" || !dosage.trim()) {
    return "Dosage is required";
  }
  if (!date || isNaN(new Date(date).getTime())) {
    return "A valid date is required";
  }
  if (!time || !TIME_REGEX.test(time)) {
    return "A valid time (HH:mm) is required";
  }
  if (body.notes !== undefined && typeof body.notes !== "string") {
    return "Notes must be text";
  }
  return null;
};

const notFound = (res) => res.status(404).json({ message: "Medicine not found" });

// POST /api/medicines
const addMedicine = async (req, res) => {
  try {
    const error = validateMedicineBody(req.body);
    if (error) return res.status(400).json({ message: error });

    const { medicineName, dosage, date, time, notes } = req.body;

    const medicine = await Medicine.create({
      medicineName,
      dosage,
      date,
      time,
      notes,
      user: req.userId, // from the verified JWT, never from req.body
    });

    return res.status(201).json({ message: "Medicine added successfully", medicine });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: Object.values(error.errors)[0].message });
    }
    console.error("Add medicine error:", error.message);
    return res.status(500).json({ message: "Server error while adding medicine" });
  }
};

// GET /api/medicines
const getMedicines = async (req, res) => {
  try {
    const medicines = await Medicine.find({ user: req.userId }).sort({ date: 1, time: 1 });
    return res.status(200).json({ count: medicines.length, medicines });
  } catch (error) {
    console.error("Get medicines error:", error.message);
    return res.status(500).json({ message: "Server error while fetching medicines" });
  }
};

// GET /api/medicines/:id
const getMedicineById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return notFound(res);

    // Filter by BOTH the medicine id and the logged-in user's id
    const medicine = await Medicine.findOne({ _id: id, user: req.userId });
    if (!medicine) return notFound(res);

    return res.status(200).json({ medicine });
  } catch (error) {
    console.error("Get medicine error:", error.message);
    return res.status(500).json({ message: "Server error while fetching medicine" });
  }
};

// PUT /api/medicines/:id
const updateMedicine = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return notFound(res);

    const error = validateMedicineBody(req.body);
    if (error) return res.status(400).json({ message: error });

    const { medicineName, dosage, date, time, notes } = req.body;

    // Only these fields can be changed. status and user cannot be changed here.
    const medicine = await Medicine.findOneAndUpdate(
      { _id: id, user: req.userId },
      { medicineName, dosage, date, time, notes },
      { new: true, runValidators: true }
    );
    if (!medicine) return notFound(res);

    return res.status(200).json({ message: "Medicine updated successfully", medicine });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: Object.values(error.errors)[0].message });
    }
    console.error("Update medicine error:", error.message);
    return res.status(500).json({ message: "Server error while updating medicine" });
  }
};

// DELETE /api/medicines/:id
const deleteMedicine = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return notFound(res);

    const medicine = await Medicine.findOneAndDelete({ _id: id, user: req.userId });
    if (!medicine) return notFound(res);

    return res.status(200).json({ message: "Medicine deleted successfully" });
  } catch (error) {
    console.error("Delete medicine error:", error.message);
    return res.status(500).json({ message: "Server error while deleting medicine" });
  }
};

// PATCH /api/medicines/:id/taken
const markAsTaken = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return notFound(res);

    const medicine = await Medicine.findOneAndUpdate(
      { _id: id, user: req.userId },
      { status: "Taken" },
      { new: true }
    );
    if (!medicine) return notFound(res);

    return res.status(200).json({ message: "Medicine marked as taken", medicine });
  } catch (error) {
    console.error("Mark taken error:", error.message);
    return res.status(500).json({ message: "Server error while updating status" });
  }
};

module.exports = {
  addMedicine,
  getMedicines,
  getMedicineById,
  updateMedicine,
  deleteMedicine,
  markAsTaken,
};
