export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import ReferralSetting, { IReferralLevel, ICommissionSlab } from "@/models/ReferralSetting";

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();

    let settings = await ReferralSetting.findOne().lean();

    const defaultLevels: IReferralLevel[] = [
      { level: 1, type: "percentage", amount: 5, percentage: 5 },
      { level: 2, type: "percentage", amount: 3, percentage: 3 },
      { level: 3, type: "percentage", amount: 1, percentage: 1 },
    ];

    const defaultSlabs: ICommissionSlab[] = [
      {
        minAmount: 1500,
        asset: "USDT",
        appliesTo: "all",
        levelRewards: [
          { level: 1, amountInINR: 200 },
          { level: 2, amountInINR: 100 },
          { level: 3, amountInINR: 50 },
        ],
        title: "1500 USDT VIP Reward",
      },
    ];

    if (!settings) {
      const created = await ReferralSetting.create({
        isDepositCommissionEnabled: true,
        depositRewardMode: "slabs_preferred",
        depositSlabs: defaultSlabs,
        depositLevels: defaultLevels,

        isSellCommissionEnabled: true,
        sellRewardMode: "slabs_preferred",
        sellSlabs: defaultSlabs,
        sellLevels: defaultLevels,

        levels: defaultLevels,
      });
      settings = created.toObject();
    } else {
      // Ensure defaults for backwards compatibility
      const baseLevels =
        Array.isArray(settings.levels) && settings.levels.length > 0
          ? settings.levels.map((lvl: any) => ({
              level: lvl.level,
              type: lvl.type || "percentage",
              amount: typeof lvl.amount === "number" ? lvl.amount : (lvl.percentage || 0),
              percentage: lvl.percentage ?? lvl.amount ?? 0,
            }))
          : defaultLevels;

      if (!settings.depositLevels || settings.depositLevels.length === 0) {
        settings.depositLevels = baseLevels;
      }
      if (!settings.depositSlabs) {
        settings.depositSlabs = defaultSlabs;
      }
      if (!settings.depositRewardMode) {
        settings.depositRewardMode = "slabs_preferred";
      }

      if (!settings.sellLevels || settings.sellLevels.length === 0) {
        settings.sellLevels = baseLevels;
      }
      if (!settings.sellSlabs) {
        settings.sellSlabs = defaultSlabs;
      }
      if (!settings.sellRewardMode) {
        settings.sellRewardMode = "slabs_preferred";
      }

      if (!settings.levels || settings.levels.length === 0) {
        settings.levels = baseLevels;
      }
    }

    return NextResponse.json({
      success: true,
      settings,
    });
  } catch (error: any) {
    console.error("GET referral settings error:", error);
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to fetch referral settings." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      // Deposit configs
      isDepositCommissionEnabled,
      depositRewardMode,
      depositSlabs,
      depositLevels,

      // Sell configs
      isSellCommissionEnabled,
      sellRewardMode,
      sellSlabs,
      sellLevels,

      // Fallback
      levels,
    } = body;

    const sanitizeLevels = (lvls: any[]): IReferralLevel[] => {
      if (!Array.isArray(lvls)) return [];
      return lvls.map((lvl: any, idx: number) => {
        const lvlNum = Number(lvl.level) || idx + 1;
        const lvlType: "percentage" | "fixed" = lvl.type === "fixed" ? "fixed" : "percentage";
        const lvlAmt = Math.max(0, Number(lvl.amount ?? lvl.percentage ?? 0));
        return {
          level: lvlNum,
          type: lvlType,
          amount: lvlAmt,
          percentage: lvlType === "percentage" ? lvlAmt : Number(lvl.percentage) || 0,
        };
      });
    };

    const sanitizeSlabs = (slabs: any[]): ICommissionSlab[] => {
      if (!Array.isArray(slabs)) return [];
      return slabs.map((slab: any) => {
        const minAmount = Math.max(0, Number(slab.minAmount) || 0);
        const asset = (["USDT", "INR", "ANY"].includes(slab.asset) ? slab.asset : "USDT") as
          | "USDT"
          | "INR"
          | "ANY";
        const appliesTo = (
          ["first_deposit", "first_only"].includes(slab.appliesTo) ? "first_only" : "all"
        ) as "all" | "first_only";
        const title = slab.title || `${minAmount} ${asset} Commission Reward`;

        const levelRewards = Array.isArray(slab.levelRewards)
          ? slab.levelRewards.map((lr: any) => ({
              level: Number(lr.level) || 1,
              amountInINR: Math.max(0, Number(lr.amountInINR) || 0),
            }))
          : [];

        return {
          minAmount,
          asset,
          appliesTo,
          levelRewards,
          title,
        };
      });
    };

    const cleanedDepositLevels = sanitizeLevels(depositLevels || levels || []);
    const cleanedDepositSlabs = sanitizeSlabs(depositSlabs || []);

    const cleanedSellLevels = sanitizeLevels(sellLevels || levels || []);
    const cleanedSellSlabs = sanitizeSlabs(sellSlabs || []);

    const cleanedBaseLevels = sanitizeLevels(levels || depositLevels || sellLevels || []);

    await connectToDatabase();

    let settings = await ReferralSetting.findOne();
    if (!settings) {
      settings = new ReferralSetting({
        isDepositCommissionEnabled: isDepositCommissionEnabled ?? true,
        depositRewardMode: depositRewardMode || "slabs_preferred",
        depositSlabs: cleanedDepositSlabs,
        depositLevels: cleanedDepositLevels,

        isSellCommissionEnabled: isSellCommissionEnabled ?? true,
        sellRewardMode: sellRewardMode || "slabs_preferred",
        sellSlabs: cleanedSellSlabs,
        sellLevels: cleanedSellLevels,

        levels: cleanedBaseLevels,
      });
    } else {
      // Update deposit settings
      if (typeof isDepositCommissionEnabled === "boolean") {
        settings.isDepositCommissionEnabled = isDepositCommissionEnabled;
      }
      if (depositRewardMode) {
        settings.depositRewardMode = depositRewardMode;
      }
      if (depositSlabs !== undefined) {
        settings.depositSlabs = cleanedDepositSlabs;
      }
      if (depositLevels !== undefined) {
        settings.depositLevels = cleanedDepositLevels;
      }

      // Update sell settings
      if (typeof isSellCommissionEnabled === "boolean") {
        settings.isSellCommissionEnabled = isSellCommissionEnabled;
      }
      if (sellRewardMode) {
        settings.sellRewardMode = sellRewardMode;
      }
      if (sellSlabs !== undefined) {
        settings.sellSlabs = cleanedSellSlabs;
      }
      if (sellLevels !== undefined) {
        settings.sellLevels = cleanedSellLevels;
      }

      // Update base fallback
      if (levels !== undefined || cleanedDepositLevels.length > 0) {
        settings.levels = cleanedDepositLevels.length > 0 ? cleanedDepositLevels : cleanedBaseLevels;
      }
    }

    await settings.save();

    return NextResponse.json({
      success: true,
      message: "Referral deposit and sell commission settings updated successfully!",
      settings,
    });
  } catch (error: any) {
    console.error("POST referral settings error:", error);
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to update referral settings." },
      { status: 500 }
    );
  }
}
