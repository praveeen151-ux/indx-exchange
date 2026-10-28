import mongoose, { Schema, Document, Model } from "mongoose";

export interface IReferralLevel {
  level: number;
  type: "percentage" | "fixed";
  amount: number; // Fixed INR amount or Percentage value
  percentage: number; // Kept for backward compatibility
}

export interface ICommissionSlabLevelReward {
  level: number;
  amountInINR: number;
}

export interface ICommissionSlab {
  id?: string;
  minAmount: number; // e.g. 1500
  asset: "USDT" | "INR" | "ANY";
  appliesTo: "all" | "first_only" | "all_deposits" | "first_deposit";
  levelRewards: ICommissionSlabLevelReward[];
  title?: string;
}

export interface IReferralSetting extends Document {
  // Deposit settings
  isDepositCommissionEnabled: boolean;
  depositRewardMode: "slabs_preferred" | "slabs_only" | "levels_only";
  depositSlabs: ICommissionSlab[];
  depositLevels: IReferralLevel[];

  // Sell settings
  isSellCommissionEnabled: boolean;
  sellRewardMode: "slabs_preferred" | "slabs_only" | "levels_only";
  sellSlabs: ICommissionSlab[];
  sellLevels: IReferralLevel[];

  // Backward compatibility / generic baseline
  levels: IReferralLevel[];

  createdAt: Date;
  updatedAt: Date;
}

const ReferralLevelSchema = new Schema(
  {
    level: { type: Number, required: true },
    type: { type: String, enum: ["percentage", "fixed"], default: "percentage" },
    amount: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
  },
  { _id: false }
);

const CommissionSlabSchema = new Schema(
  {
    minAmount: { type: Number, required: true, default: 0 },
    asset: { type: String, enum: ["USDT", "INR", "ANY"], default: "USDT" },
    appliesTo: {
      type: String,
      enum: ["all", "first_only", "all_deposits", "first_deposit"],
      default: "all",
    },
    levelRewards: [
      {
        level: { type: Number, required: true },
        amountInINR: { type: Number, required: true, default: 0 },
      },
    ],
    title: { type: String, default: "" },
  },
  { _id: false }
);

const ReferralSettingSchema = new Schema<IReferralSetting>(
  {
    // Deposit settings
    isDepositCommissionEnabled: { type: Boolean, default: true },
    depositRewardMode: {
      type: String,
      enum: ["slabs_preferred", "slabs_only", "levels_only"],
      default: "slabs_preferred",
    },
    depositSlabs: [CommissionSlabSchema],
    depositLevels: [ReferralLevelSchema],

    // Sell settings
    isSellCommissionEnabled: { type: Boolean, default: true },
    sellRewardMode: {
      type: String,
      enum: ["slabs_preferred", "slabs_only", "levels_only"],
      default: "slabs_preferred",
    },
    sellSlabs: [CommissionSlabSchema],
    sellLevels: [ReferralLevelSchema],

    // Fallback baseline levels
    levels: [ReferralLevelSchema],
  },
  { timestamps: true }
);

if (process.env.NODE_ENV === "development" && mongoose.models.ReferralSetting) {
  delete mongoose.models.ReferralSetting;
}

const ReferralSetting: Model<IReferralSetting> =
  mongoose.models.ReferralSetting ||
  mongoose.model<IReferralSetting>("ReferralSetting", ReferralSettingSchema);

export default ReferralSetting;
