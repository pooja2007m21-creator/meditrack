// Medicine schema: each medicine belongs to exactly one user.
const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema(
  {
    medicineName: {
      type: String,
      required: [true, "Medicine name is required"],
      trim: true,
      maxlength: [100, "Medicine name is too long"],
    },
    dosage: {
      type: String,
      required: [true, "Dosage is required"],
      trim: true,
      maxlength: [100, "Dosage is too long"],
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
    },
    time: {
      type: String, // stored as "HH:mm" (24-hour), e.g. "14:30"
      required: [true, "Time is required"],
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, "Time must be in HH:mm format"],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [300, "Notes must be at most 300 characters"],
      default: "",
    },
    // Only Pending/Taken are stored. Due Now / Upcoming / Missed are calculated in the frontend.
    status: {
      type: String,
      enum: ["Pending", "Taken"],
      default: "Pending",
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Medicine", medicineSchema);
