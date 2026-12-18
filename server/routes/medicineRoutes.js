const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  addMedicine,
  getMedicines,
  getMedicineById,
  updateMedicine,
  deleteMedicine,
  markAsTaken,
} = require("../controllers/medicineController");

const router = express.Router();

router.use(protect); // every medicine route requires a valid JWT

router.route("/").post(addMedicine).get(getMedicines);
router.route("/:id").get(getMedicineById).put(updateMedicine).delete(deleteMedicine);
router.patch("/:id/taken", markAsTaken);

module.exports = router;
