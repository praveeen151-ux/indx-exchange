import User from "@/models/User";
import Wallet from "@/models/Wallet";
import IncomeLog from "@/models/IncomeLog";
import Transaction from "@/models/Transaction";
import ReferralSetting, { ICommissionSlab, IReferralLevel } from "@/models/ReferralSetting";

export interface ProcessCommissionParams {
  userId: string;
  transactionType: "deposit" | "sell";
  amountInINR: number;
  asset: string;
  referenceId: string;
  cryptoAmount?: number;
}

export async function processReferralCommissions({
  userId,
  transactionType,
  amountInINR,
  asset,
  referenceId,
  cryptoAmount,
}: ProcessCommissionParams) {
  try {
    if (!amountInINR || amountInINR <= 0) return;

    // 1. Fetch or initialize Referral Settings
    let settings = await ReferralSetting.findOne();
    if (!settings) {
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

      settings = await ReferralSetting.create({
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
    }

    // Check if commission is enabled for this transaction type
    if (transactionType === "deposit" && !settings.isDepositCommissionEnabled) {
      return;
    }
    if (transactionType === "sell" && !settings.isSellCommissionEnabled) {
      return;
    }

    // 2. Fetch the actor user
    const actorUser = await User.findOne({ userId });
    if (!actorUser || !actorUser.referralId) return;

    // 3. Determine slabs, mode, and levels based on transactionType
    const activeSlabs: ICommissionSlab[] =
      transactionType === "deposit"
        ? settings.depositSlabs || []
        : settings.sellSlabs || [];

    const activeMode: "slabs_preferred" | "slabs_only" | "levels_only" =
      transactionType === "deposit"
        ? settings.depositRewardMode || "slabs_preferred"
        : settings.sellRewardMode || "slabs_preferred";

    let activeLevels: IReferralLevel[] =
      transactionType === "deposit"
        ? settings.depositLevels?.length > 0
          ? settings.depositLevels
          : settings.levels || []
        : settings.sellLevels?.length > 0
        ? settings.sellLevels
        : settings.levels || [];

    if (activeLevels.length === 0) {
      activeLevels = [
        { level: 1, type: "percentage", amount: 5, percentage: 5 },
        { level: 2, type: "percentage", amount: 3, percentage: 3 },
        { level: 3, type: "percentage", amount: 1, percentage: 1 },
      ];
    }

    // Check if this is user's first completed transaction of this type
    const previousCompletedCount = await Transaction.countDocuments({
      userId,
      type: transactionType,
      status: "completed",
      referenceId: { $ne: referenceId },
    });
    const isFirstOfThisType = previousCompletedCount === 0;

    let matchingSlab: ICommissionSlab | null = null;
    let slabRewardMap: Record<number, number> = {};

    if (activeMode !== "levels_only" && activeSlabs.length > 0) {
      const eligibleSlabs = activeSlabs.filter((slab) => {
        // Condition check: first_only / first_deposit
        const isFirstOnly =
          slab.appliesTo === "first_only" || slab.appliesTo === "first_deposit";
        if (isFirstOnly && !isFirstOfThisType) {
          return false;
        }

        // Amount check
        if (slab.asset === "USDT") {
          const effectiveCrypto =
            typeof cryptoAmount === "number" && cryptoAmount > 0
              ? cryptoAmount
              : asset.toUpperCase().includes("USDT")
              ? cryptoAmount || 0
              : 0;
          return effectiveCrypto >= slab.minAmount;
        } else if (slab.asset === "INR") {
          return amountInINR >= slab.minAmount;
        } else {
          // "ANY"
          const effectiveAmt =
            typeof cryptoAmount === "number" && cryptoAmount > 0
              ? cryptoAmount
              : amountInINR;
          return effectiveAmt >= slab.minAmount;
        }
      });

      if (eligibleSlabs.length > 0) {
        // Pick the slab with highest minAmount
        eligibleSlabs.sort((a, b) => b.minAmount - a.minAmount);
        matchingSlab = eligibleSlabs[0];

        if (matchingSlab && matchingSlab.levelRewards) {
          for (const lr of matchingSlab.levelRewards) {
            slabRewardMap[lr.level] = lr.amountInINR;
          }
        }
      }
    }

    // If slabs_only mode and no slab matched, abort distribution
    if (activeMode === "slabs_only" && !matchingSlab) {
      return;
    }

    const maxLevelFromSlab = matchingSlab?.levelRewards
      ? Math.max(0, ...matchingSlab.levelRewards.map((r) => r.level))
      : 0;
    const maxLevelFromSettings = Math.max(0, ...activeLevels.map((l) => l.level));
    const totalLevelsToTraverse = Math.max(maxLevelFromSettings, maxLevelFromSlab, 3);

    let currentSponsorId = actorUser.referralId;

    for (let currentLevel = 1; currentLevel <= totalLevelsToTraverse; currentLevel++) {
      if (!currentSponsorId) break;

      const sponsor = await User.findOne({ userId: currentSponsorId });
      if (!sponsor) break;

      let commissionAmount = 0;

      // Priority 1: Slab reward if matching
      if (matchingSlab && slabRewardMap[currentLevel] !== undefined) {
        commissionAmount = Number(slabRewardMap[currentLevel]) || 0;
      } else {
        // Priority 2: Level configuration
        const levelConfig = activeLevels.find((l) => l.level === currentLevel);
        if (levelConfig) {
          const type = levelConfig.type || "percentage";
          if (type === "fixed") {
            commissionAmount = Number(levelConfig.amount || 0);
          } else {
            const pct =
              typeof levelConfig.amount === "number"
                ? levelConfig.amount
                : levelConfig.percentage || 0;
            if (pct > 0) {
              commissionAmount = Number(((amountInINR * pct) / 100).toFixed(2));
            }
          }
        }
      }

      if (commissionAmount > 0) {
        // Credit sponsor wallet
        let sponsorWallet = await Wallet.findOne({ userId: currentSponsorId });
        if (!sponsorWallet) {
          sponsorWallet = await Wallet.create({ userId: currentSponsorId });
        }

        sponsorWallet.inrBalance = Number(
          ((sponsorWallet.inrBalance || 0) + commissionAmount).toFixed(2)
        );
        sponsorWallet.levelIncome = Number(
          ((sponsorWallet.levelIncome || 0) + commissionAmount).toFixed(2)
        );
        sponsorWallet.totalIncome = Number(
          ((sponsorWallet.totalIncome || 0) + commissionAmount).toFixed(2)
        );
        await sponsorWallet.save();

        // Create Income Audit Log
        await IncomeLog.create({
          userId: currentSponsorId,
          fromUserId: userId,
          amount: commissionAmount,
          level: currentLevel,
          type: "level",
          asset,
          transactionAmount: amountInINR,
          referenceTxId: referenceId,
        });
      }

      // Move up to next sponsor in chain
      currentSponsorId = sponsor.referralId || "";
    }
  } catch (error) {
    console.error("Error processing referral commissions:", error);
  }
}
