import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  company: { type: String, required: true, trim: true },
  source: { type: String, enum: ["internal", "external"], default: "internal" },
  role: { type: String, default: "" },
  ctc: { type: String, default: "" },
  priority: { type: String, enum: ["top", "normal", "backup"], default: "normal" },
  eligibility: { type: String, enum: ["eligible", "not_eligible"], default: "eligible" },
  stage: {
    type: String,
    enum: ["Applied", "OA", "Tech 1", "Tech 2", "HR", "Offer", "Rejected"],
    default: "Applied",
  },
  nextAction: { type: String, default: "" },
  nextDate: { type: String, default: "" },
  notes: { type: String, default: "" },
}, { timestamps: true });

export default mongoose.model("Application", applicationSchema);
