import { model, Schema } from "mongoose";
import bcrypt from "bcrypt";
const teamSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    number: { type: Number, required: true },
    alt_number: { type: Number },
    address: { type: String, required: true },
    avatar: { type: String, required: true },
    role: {
      type: String,
      enum: ["Supervisor", "Operator"],
      default: "Operator",
    },
    availableDays: {
      type: String,
      enum: ["Avilable", "Leave"],
      default: "Leave",
    },
  },
  { timestamps: true }
);

// Hashing Password
teamSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    return next();
  } catch (error) {
    return next(error);
  }
});

// Password comparison method
teamSchema.methods.compareTeamsPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export const Team = model("Team", teamSchema);
