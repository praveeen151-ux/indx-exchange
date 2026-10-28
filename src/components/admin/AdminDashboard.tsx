"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  LayoutDashboard,
  Users,
  ArrowDownCircle,
  ArrowUpCircle,
  History,
  Wallet,
  Settings,
  LogOut,
  Search,
  RefreshCw,
  PlusCircle,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  Shield,
  Menu,
  X,
  CreditCard,
  Building2,
  DollarSign,
  Activity,
  Layers,
  Sparkles,
  QrCode,
  Eye,
  EyeOff,
  Lock,
  UserCheck,
  Ban,
  Trash2,
  ShieldCheck,
  Copy,
  Check,
  Gift,
  Plus,
  Award,
} from "lucide-react";

interface AdminDashboardProps {
  adminUser: any;
  onLogout: () => void;
}

export default function AdminDashboard({ adminUser, onLogout }: AdminDashboardProps) {
  // Navigation tab state
  const [activeTab, setActiveTab] = useState<
    "overview" | "users" | "deposits" | "withdrawals" | "transfers" | "transactions" | "wallets" | "rates" | "limits" | "depositSettings" | "referralSettings" | "settings" | "userDetails"
  >("overview");

  // Load last active tab from localStorage on mount
  useEffect(() => {
    const savedTab = localStorage.getItem("adminActiveTab");
    if (savedTab) {
      setActiveTab(savedTab as any);
    }
  }, []);

  // Save active tab to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("adminActiveTab", activeTab);
  }, [activeTab]);

  // Mobile sidebar drawer state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Data states
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  
  // Exchange Rates state strictly fetched from API
  const [rates, setRates] = useState<Record<string, number>>({});
  const [savingRates, setSavingRates] = useState(false);
  const [ratesAlert, setRatesAlert] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Withdrawal Limits & Fee state
  const [limits, setLimits] = useState<{ minAmount: string; maxAmount: string; feePercentage: string }>({
    minAmount: "",
    maxAmount: "",
    feePercentage: "",
  });
  const [savingLimits, setSavingLimits] = useState(false);
  const [limitsAlert, setLimitsAlert] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Deposit Settings (QR Code Base64 & Address) state
  const [depositAddressInput, setDepositAddressInput] = useState("");
  const [qrImageDataInput, setQrImageDataInput] = useState("");
  const [qrPreview, setQrPreview] = useState("");
  const [savingDepositSettings, setSavingDepositSettings] = useState(false);
  const [depositSettingsAlert, setDepositSettingsAlert] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [depositAssetType, setDepositAssetType] = useState<"USDT-TRC20" | "USDT-BEP20">("USDT-TRC20");

  // Email OTP step for Deposit Settings (the code is tied to the exact asset/address/QR)
  const [depositOtpSent, setDepositOtpSent] = useState(false);
  const [depositOtpInput, setDepositOtpInput] = useState("");
  const [depositOtpMaskedEmail, setDepositOtpMaskedEmail] = useState("");
  const [depositOtpCooldown, setDepositOtpCooldown] = useState(0);

  // Admin Credentials Settings state
  const [settingsCurrentPass, setSettingsCurrentPass] = useState("");
  const [settingsNewAdminId, setSettingsNewAdminId] = useState(adminUser?.adminId || "admin");
  const [settingsNewPass, setSettingsNewPass] = useState("");
  const [settingsConfirmPass, setSettingsConfirmPass] = useState("");
  const [settingsName, setSettingsName] = useState(adminUser?.name || "Super Admin");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [savingAdminSettings, setSavingAdminSettings] = useState(false);
  const [adminSettingsAlert, setAdminSettingsAlert] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Referral & Commission Settings state
  const [refSubTab, setRefSubTab] = useState<"deposits" | "sells">("deposits");

  // Deposit Settings states
  const [refIsDepositEnabled, setRefIsDepositEnabled] = useState(true);
  const [refDepositRewardMode, setRefDepositRewardMode] = useState<
    "slabs_preferred" | "slabs_only" | "levels_only"
  >("slabs_preferred");
  const [refDepositSlabs, setRefDepositSlabs] = useState<
    {
      minAmount: number;
      asset: "USDT" | "INR" | "ANY";
      appliesTo: "all" | "first_only" | "all_deposits" | "first_deposit";
      levelRewards: { level: number; amountInINR: number }[];
      title?: string;
    }[]
  >([
    {
      minAmount: 1500,
      asset: "USDT",
      appliesTo: "all",
      title: "1500 USDT Deposit Reward",
      levelRewards: [
        { level: 1, amountInINR: 200 },
        { level: 2, amountInINR: 100 },
        { level: 3, amountInINR: 50 },
      ],
    },
  ]);
  const [refDepositLevels, setRefDepositLevels] = useState<
    { level: number; type: "percentage" | "fixed"; amount: number }[]
  >([
    { level: 1, type: "percentage", amount: 5 },
    { level: 2, type: "percentage", amount: 3 },
    { level: 3, type: "percentage", amount: 1 },
  ]);

  // Sell Settings states
  const [refIsSellEnabled, setRefIsSellEnabled] = useState(true);
  const [refSellRewardMode, setRefSellRewardMode] = useState<
    "slabs_preferred" | "slabs_only" | "levels_only"
  >("slabs_preferred");
  const [refSellSlabs, setRefSellSlabs] = useState<
    {
      minAmount: number;
      asset: "USDT" | "INR" | "ANY";
      appliesTo: "all" | "first_only" | "all_deposits" | "first_deposit";
      levelRewards: { level: number; amountInINR: number }[];
      title?: string;
    }[]
  >([
    {
      minAmount: 1500,
      asset: "USDT",
      appliesTo: "all",
      title: "1500 USDT Sell Reward",
      levelRewards: [
        { level: 1, amountInINR: 200 },
        { level: 2, amountInINR: 100 },
        { level: 3, amountInINR: 50 },
      ],
    },
  ]);
  const [refSellLevels, setRefSellLevels] = useState<
    { level: number; type: "percentage" | "fixed"; amount: number }[]
  >([
    { level: 1, type: "percentage", amount: 5 },
    { level: 2, type: "percentage", amount: 3 },
    { level: 3, type: "percentage", amount: 1 },
  ]);

  const [fetchingReferralSettings, setFetchingReferralSettings] = useState(false);
  const [savingReferralSettings, setSavingReferralSettings] = useState(false);
  const [referralSettingsAlert, setReferralSettingsAlert] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [txnFilter, setTxnFilter] = useState<"all" | "pending" | "completed" | "rejected">("all");
  const [userStatusFilter, setUserStatusFilter] = useState<"all" | "active" | "blocked">("all");
  const [userTxnFilter, setUserTxnFilter] = useState<string>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    if (typeof window !== "undefined" && navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  // Modals state
  const [balanceModalOpen, setBalanceModalOpen] = useState(false);
  const [selectedUserForBalance, setSelectedUserForBalance] = useState<any>(null);
  const [balanceAction, setBalanceAction] = useState<"credit" | "debit">("credit");
  const [balanceAsset, setBalanceAsset] = useState<"INR" | "USDT-TRC20" | "USDT-BEP20">("INR");
  const [balanceAmount, setBalanceAmount] = useState<string>("");
  const [balanceSubmitting, setBalanceSubmitting] = useState(false);
  const [balanceAlert, setBalanceAlert] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Transaction approval modal state
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [selectedTxn, setSelectedTxn] = useState<any>(null);
  const [txnActionType, setTxnActionType] = useState<"approve" | "reject">("approve");
  const [txnSubmitting, setTxnSubmitting] = useState(false);
  const [actionAlert, setActionAlert] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [userDetailsModalOpen, setUserDetailsModalOpen] = useState(false);
  const [selectedUserDetails, setSelectedUserDetails] = useState<any>(null);

  // Block / Unblock & Delete user state
  const [userActionModalOpen, setUserActionModalOpen] = useState(false);
  const [userActionType, setUserActionType] = useState<"block" | "unblock" | "delete">("block");
  const [selectedUserForAction, setSelectedUserForAction] = useState<any>(null);
  const [blockReason, setBlockReason] = useState("");
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [userActionSubmitting, setUserActionSubmitting] = useState(false);
  const [userActionAlert, setUserActionAlert] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Admin API calls: a 401 means the server-side session expired, so go back to login
  const adminFetch = async (input: string, init?: RequestInit) => {
    const res = await fetch(input, init);
    if (res.status === 401) onLogout();
    return res;
  };

  // Fetch all dashboard data
  const fetchData = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    try {
      // 1. Stats & recent activity
      const statsRes = await adminFetch("/api/admin/stats", { cache: "no-store" });
      const statsData = await statsRes.json();
      if (statsData.success) {
        setStats(statsData.stats);
      }

      // 2. Users list
      const usersRes = await adminFetch("/api/admin/users", { cache: "no-store" });
      const usersData = await usersRes.json();
      if (usersData.success) {
        const fetchedUsers = usersData.users || [];
        setUsers(fetchedUsers);
        setSelectedUserDetails((prev: any) => {
          if (!prev) return null;
          return fetchedUsers.find((u: any) => u.userId === prev.userId) || prev;
        });
      }

      // 3. Transactions list
      const txnRes = await adminFetch("/api/admin/transactions", { cache: "no-store" });
      const txnData = await txnRes.json();
      if (txnData.success) {
        setTransactions(txnData.transactions || []);
      }

      // 4. Exchange rates
      const ratesRes = await fetch("/api/rates", { cache: "no-store" });
      const ratesData = await ratesRes.json();
      if (ratesData.success && ratesData.rates) {
        setRates(ratesData.rates);
      }

      // 5. Withdrawal limits
      const limitsRes = await fetch("/api/withdrawal-settings", { cache: "no-store" });
      const limitsData = await limitsRes.json();
      if (limitsData.success && limitsData.settings) {
        setLimits({
          minAmount: limitsData.settings.minAmount?.toString() || "",
          maxAmount: limitsData.settings.maxAmount?.toString() || "",
          feePercentage: limitsData.settings.feePercentage?.toString() || "",
        });
      }
    } catch (err) {
      console.error("Fetch data error:", err);
    } finally {
      setLoading(false);
      if (isManualRefresh) setRefreshing(false);
    }
  };

  const handleSaveLimits = async (e: React.FormEvent) => {
    e.preventDefault();
    setLimitsAlert(null);

    const numMin = parseFloat(limits.minAmount);
    const numMax = parseFloat(limits.maxAmount);
    if (isNaN(numMin) || isNaN(numMax) || numMin < 0 || numMax <= numMin) {
      setLimitsAlert({ type: "error", msg: "Invalid limits. Max limit must be greater than Min limit." });
      return;
    }

    setSavingLimits(true);

    try {
      const res = await adminFetch("/api/admin/withdrawal-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          minAmount: numMin,
          maxAmount: numMax,
          feePercentage: parseFloat(limits.feePercentage) || 0,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setLimitsAlert({ type: "error", msg: data.message || "Failed to update limits." });
      } else {
        setLimitsAlert({ type: "success", msg: "Withdrawal limits updated successfully!" });
      }
    } catch (err) {
      setLimitsAlert({ type: "error", msg: "Network error saving limits." });
    } finally {
      setSavingLimits(false);
    }
  };

  // A code only approves the details it was sent for, so any edit needs a new code
  const resetDepositOtp = () => {
    if (depositOtpSent) setDepositSettingsAlert(null);
    setDepositOtpSent(false);
    setDepositOtpInput("");
  };

  const handleQrFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    resetDepositOtp();

    // Convert file to Base64 data URI string
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setQrImageDataInput(result);
      setQrPreview(result);
    };
    reader.readAsDataURL(file);
  };

  // Step 1: email a verification code for the current asset/address/QR
  const requestDepositOtp = async () => {
    setDepositSettingsAlert(null);

    if (!depositAddressInput.trim()) {
      setDepositSettingsAlert({ type: "error", msg: "Please enter a valid deposit wallet address." });
      return;
    }

    if (!qrImageDataInput) {
      setDepositSettingsAlert({ type: "error", msg: "Please select a QR Code image file." });
      return;
    }

    setSavingDepositSettings(true);

    try {
      const res = await adminFetch("/api/admin/deposit-settings/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          depositAddress: depositAddressInput.trim(),
          qrImageData: qrImageDataInput,
          asset: depositAssetType,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setDepositSettingsAlert({ type: "error", msg: data.message || "Failed to send verification code." });
      } else {
        setDepositOtpSent(true);
        setDepositOtpInput("");
        setDepositOtpMaskedEmail(data.maskedEmail || "");
        setDepositOtpCooldown(60);
        setDepositSettingsAlert({ type: "success", msg: data.message || "Verification code sent to your email." });
      }
    } catch (err) {
      setDepositSettingsAlert({ type: "error", msg: "Network error sending verification code." });
    } finally {
      setSavingDepositSettings(false);
    }
  };

  // Step 2: save with the emailed code
  const handleSaveDepositSettings = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!depositOtpSent) {
      await requestDepositOtp();
      return;
    }

    setDepositSettingsAlert(null);

    if (!/^\d{6}$/.test(depositOtpInput.trim())) {
      setDepositSettingsAlert({ type: "error", msg: "Enter the 6-digit verification code sent to your email." });
      return;
    }

    setSavingDepositSettings(true);

    try {
      const res = await adminFetch("/api/admin/deposit-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          depositAddress: depositAddressInput.trim(),
          qrImageData: qrImageDataInput,
          asset: depositAssetType,
          otp: depositOtpInput.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setDepositSettingsAlert({ type: "error", msg: data.message || "Failed to update deposit settings." });
      } else {
        setDepositOtpSent(false);
        setDepositOtpInput("");
        setDepositSettingsAlert({ type: "success", msg: `Deposit Wallet Address & QR Code saved to MongoDB for ${depositAssetType}!` });
      }
    } catch (err) {
      setDepositSettingsAlert({ type: "error", msg: "Network error saving deposit settings." });
    } finally {
      setSavingDepositSettings(false);
    }
  };

  useEffect(() => {
    if (depositOtpCooldown <= 0) return;
    const timer = setTimeout(() => setDepositOtpCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [depositOtpCooldown]);

  const handleSaveAdminSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminSettingsAlert(null);

    if (!settingsCurrentPass.trim()) {
      setAdminSettingsAlert({ type: "error", msg: "Please enter your Current Password to verify identity." });
      return;
    }

    if (settingsNewPass && settingsNewPass.trim().length < 6) {
      setAdminSettingsAlert({ type: "error", msg: "New Password must be at least 6 characters long." });
      return;
    }

    if (settingsNewPass && settingsNewPass !== settingsConfirmPass) {
      setAdminSettingsAlert({ type: "error", msg: "New Password and Confirm Password do not match." });
      return;
    }

    setSavingAdminSettings(true);

    try {
      const res = await adminFetch("/api/admin/auth/change-credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminId: adminUser?.adminId || "admin",
          currentPassword: settingsCurrentPass.trim(),
          newAdminId: settingsNewAdminId.trim(),
          newPassword: settingsNewPass.trim(),
          newName: settingsName.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setAdminSettingsAlert({ type: "error", msg: data.message || "Failed to update credentials." });
      } else {
        setAdminSettingsAlert({ type: "success", msg: "Admin credentials & password updated successfully in MongoDB!" });
        setSettingsCurrentPass("");
        setSettingsNewPass("");
        setSettingsConfirmPass("");
      }
    } catch (err) {
      setAdminSettingsAlert({ type: "error", msg: "Network error updating admin credentials." });
    } finally {
      setSavingAdminSettings(false);
    }
  };

  const handleSaveRates = async (e: React.FormEvent) => {
    e.preventDefault();
    setRatesAlert(null);
    setSavingRates(true);

    try {
      const trcRate = rates["USDT-TRC20"] ?? rates.USDT ?? 0;
      const ratesToSave = {
        ...rates,
        "USDT-TRC20": trcRate,
        USDT: trcRate,
      };

      const res = await adminFetch("/api/admin/rates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rates: ratesToSave }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setRatesAlert({ type: "error", msg: data.message || "Failed to update rates." });
      } else {
        setRatesAlert({ type: "success", msg: "Exchange rates updated successfully!" });
        if (data.rates) setRates(data.rates);
      }
    } catch (err) {
      setRatesAlert({ type: "error", msg: "Network error saving exchange rates." });
    } finally {
      setSavingRates(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Fetch deposit settings when the active tab is depositSettings or when the asset type changes
  useEffect(() => {
    const fetchDepositSettings = async () => {
      // Reset inputs immediately on change to avoid showing previous asset's data
      setDepositAddressInput("");
      setQrImageDataInput("");
      setQrPreview("");
      setDepositSettingsAlert(null);

      try {
        const res = await fetch(`/api/deposit-settings?asset=${depositAssetType}`, { cache: "no-store" });
        const data = await res.json();
        if (data.success && data.settings) {
          setDepositAddressInput(data.settings.depositAddress || "");
          setQrImageDataInput(data.settings.qrImageData || "");
          setQrPreview(data.settings.qrImageData || "");
        }
      } catch (err) {
        console.error("Fetch deposit settings error:", err);
      }
    };

    if (activeTab === "depositSettings") {
      fetchDepositSettings();
    }
  }, [depositAssetType, activeTab]);

  // Fetch Referral & Commission Settings when referralSettings tab is opened
  useEffect(() => {
    const fetchReferralSettings = async () => {
      setFetchingReferralSettings(true);
      setReferralSettingsAlert(null);
      try {
        const res = await fetch("/api/admin/referral-settings", { cache: "no-store" });
        const data = await res.json();
        if (data.success && data.settings) {
          if (typeof data.settings.isDepositCommissionEnabled === "boolean") {
            setRefIsDepositEnabled(data.settings.isDepositCommissionEnabled);
          }
          if (data.settings.depositRewardMode) {
            setRefDepositRewardMode(data.settings.depositRewardMode);
          }
          if (Array.isArray(data.settings.depositSlabs)) {
            setRefDepositSlabs(data.settings.depositSlabs);
          }
          if (Array.isArray(data.settings.depositLevels)) {
            setRefDepositLevels(data.settings.depositLevels);
          } else if (Array.isArray(data.settings.levels)) {
            setRefDepositLevels(data.settings.levels);
          }

          if (typeof data.settings.isSellCommissionEnabled === "boolean") {
            setRefIsSellEnabled(data.settings.isSellCommissionEnabled);
          }
          if (data.settings.sellRewardMode) {
            setRefSellRewardMode(data.settings.sellRewardMode);
          }
          if (Array.isArray(data.settings.sellSlabs)) {
            setRefSellSlabs(data.settings.sellSlabs);
          }
          if (Array.isArray(data.settings.sellLevels)) {
            setRefSellLevels(data.settings.sellLevels);
          } else if (Array.isArray(data.settings.levels)) {
            setRefSellLevels(data.settings.levels);
          }
        }
      } catch (err) {
        console.error("Fetch referral settings error:", err);
      } finally {
        setFetchingReferralSettings(false);
      }
    };

    if (activeTab === "referralSettings") {
      fetchReferralSettings();
    }
  }, [activeTab]);

  // Handle Save Referral & Commission Settings
  const handleSaveReferralSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingReferralSettings(true);
    setReferralSettingsAlert(null);

    try {
      const res = await adminFetch("/api/admin/referral-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isDepositCommissionEnabled: refIsDepositEnabled,
          depositRewardMode: refDepositRewardMode,
          depositSlabs: refDepositSlabs,
          depositLevels: refDepositLevels,

          isSellCommissionEnabled: refIsSellEnabled,
          sellRewardMode: refSellRewardMode,
          sellSlabs: refSellSlabs,
          sellLevels: refSellLevels,

          levels: refDepositLevels,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setReferralSettingsAlert({
          type: "success",
          msg: "Referral deposit and sell commission settings saved successfully!",
        });
        if (data.settings) {
          if (Array.isArray(data.settings.depositLevels)) setRefDepositLevels(data.settings.depositLevels);
          if (Array.isArray(data.settings.depositSlabs)) setRefDepositSlabs(data.settings.depositSlabs);
          if (Array.isArray(data.settings.sellLevels)) setRefSellLevels(data.settings.sellLevels);
          if (Array.isArray(data.settings.sellSlabs)) setRefSellSlabs(data.settings.sellSlabs);
        }
      } else {
        setReferralSettingsAlert({
          type: "error",
          msg: data.message || "Failed to save referral settings.",
        });
      }
    } catch (err) {
      setReferralSettingsAlert({
        type: "error",
        msg: "Network error saving referral settings.",
      });
    } finally {
      setSavingReferralSettings(false);
    }
  };

  const handleAddRefLevel = (type: "deposits" | "sells") => {
    const list = type === "deposits" ? refDepositLevels : refSellLevels;
    const nextLvl = list.length > 0 ? Math.max(...list.map((l) => l.level)) + 1 : 1;
    const updated = [...list, { level: nextLvl, type: "percentage" as const, amount: 1 }];
    if (type === "deposits") setRefDepositLevels(updated);
    else setRefSellLevels(updated);
  };

  const handleRemoveRefLevel = (type: "deposits" | "sells", index: number) => {
    const list = type === "deposits" ? refDepositLevels : refSellLevels;
    if (list.length <= 1) return;
    const updated = list.filter((_, i) => i !== index);
    if (type === "deposits") setRefDepositLevels(updated);
    else setRefSellLevels(updated);
  };

  const handleRefLevelChange = (type: "deposits" | "sells", index: number, field: string, val: any) => {
    const list = type === "deposits" ? refDepositLevels : refSellLevels;
    const updated = [...list];
    (updated[index] as any)[field] = val;
    if (type === "deposits") setRefDepositLevels(updated);
    else setRefSellLevels(updated);
  };

  const handleAddSlab = (type: "deposits" | "sells") => {
    const newSlab = {
      minAmount: 1500,
      asset: "USDT" as const,
      appliesTo: "all" as const,
      title: type === "deposits" ? "1500 USDT Deposit Reward" : "1500 USDT Sell Reward",
      levelRewards: [
        { level: 1, amountInINR: 200 },
        { level: 2, amountInINR: 100 },
        { level: 3, amountInINR: 50 },
      ],
    };
    if (type === "deposits") setRefDepositSlabs([...refDepositSlabs, newSlab]);
    else setRefSellSlabs([...refSellSlabs, newSlab]);
  };

  const handleRemoveSlab = (type: "deposits" | "sells", index: number) => {
    if (type === "deposits") {
      setRefDepositSlabs(refDepositSlabs.filter((_, i) => i !== index));
    } else {
      setRefSellSlabs(refSellSlabs.filter((_, i) => i !== index));
    }
  };

  const handleSlabChange = (type: "deposits" | "sells", index: number, field: string, val: any) => {
    const list = type === "deposits" ? refDepositSlabs : refSellSlabs;
    const updated = [...list];
    (updated[index] as any)[field] = val;
    if (type === "deposits") setRefDepositSlabs(updated);
    else setRefSellSlabs(updated);
  };

  const handleSlabRewardChange = (type: "deposits" | "sells", slabIndex: number, levelNum: number, amount: number) => {
    const list = type === "deposits" ? refDepositSlabs : refSellSlabs;
    const updated = [...list];
    const currentRewards = [...(updated[slabIndex].levelRewards || [])];
    const rIdx = currentRewards.findIndex((r) => r.level === levelNum);
    if (rIdx >= 0) {
      currentRewards[rIdx] = { ...currentRewards[rIdx], amountInINR: Math.max(0, amount) };
    } else {
      currentRewards.push({ level: levelNum, amountInINR: Math.max(0, amount) });
    }
    currentRewards.sort((a, b) => a.level - b.level);
    updated[slabIndex].levelRewards = currentRewards;
    if (type === "deposits") setRefDepositSlabs(updated);
    else setRefSellSlabs(updated);
  };

  const handleAddSlabRewardLevel = (type: "deposits" | "sells", slabIndex: number) => {
    const list = type === "deposits" ? refDepositSlabs : refSellSlabs;
    const updated = [...list];
    const currentRewards = updated[slabIndex].levelRewards || [];
    const nextLvl = currentRewards.length > 0 ? Math.max(...currentRewards.map((r) => r.level)) + 1 : 1;
    updated[slabIndex].levelRewards = [...currentRewards, { level: nextLvl, amountInINR: 0 }];
    if (type === "deposits") setRefDepositSlabs(updated);
    else setRefSellSlabs(updated);
  };

  const handleRemoveSlabRewardLevel = (type: "deposits" | "sells", slabIndex: number, levelNum: number) => {
    const list = type === "deposits" ? refDepositSlabs : refSellSlabs;
    const updated = [...list];
    updated[slabIndex].levelRewards = (updated[slabIndex].levelRewards || []).filter(
      (r) => r.level !== levelNum
    );
    if (type === "deposits") setRefDepositSlabs(updated);
    else setRefSellSlabs(updated);
  };

  // Handle Balance Adjustment submit
  const handleBalanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBalanceAlert(null);

    const numAmount = parseFloat(balanceAmount);
    if (!selectedUserForBalance || isNaN(numAmount) || numAmount <= 0) {
      setBalanceAlert({ type: "error", msg: "Please enter a valid amount > 0." });
      return;
    }

    setBalanceSubmitting(true);

    try {
      const res = await adminFetch("/api/admin/users/balance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedUserForBalance.userId,
          asset: balanceAsset,
          action: balanceAction,
          amount: numAmount,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setBalanceAlert({ type: "error", msg: data.message || "Failed to update balance." });
      } else {
        setBalanceAlert({ type: "success", msg: data.message });
        setBalanceAmount("");
        setTimeout(() => {
          setBalanceModalOpen(false);
          setBalanceAlert(null);
          fetchData();
        }, 1200);
      }
    } catch (err: any) {
      setBalanceAlert({ type: "error", msg: "Network error during balance update." });
    } finally {
      setBalanceSubmitting(false);
    }
  };

  // Handle Transaction Approve / Reject submit
  const handleTxnActionSubmit = async () => {
    if (!selectedTxn) return;
    setActionAlert(null);
    setTxnSubmitting(true);

    try {
      const res = await adminFetch("/api/admin/transactions/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transactionId: selectedTxn._id,
          action: txnActionType,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setActionAlert({ type: "error", msg: data.message || "Failed to update status." });
      } else {
        setActionAlert({ type: "success", msg: data.message });
        setTimeout(() => {
          setActionModalOpen(false);
          setActionAlert(null);
          fetchData();
        }, 1200);
      }
    } catch (err) {
      setActionAlert({ type: "error", msg: "Network error processing transaction action." });
    } finally {
      setTxnSubmitting(false);
    }
  };

  // Open the block / unblock / delete confirmation modal for a user
  const openUserActionModal = (user: any, type: "block" | "unblock" | "delete") => {
    setSelectedUserForAction(user);
    setUserActionType(type);
    setBlockReason(user?.blockReason || "");
    setDeleteConfirmText("");
    setUserActionAlert(null);
    setUserActionModalOpen(true);
  };

  // Handle Block / Unblock / Delete submit
  const handleUserActionSubmit = async () => {
    if (!selectedUserForAction) return;

    if (userActionType === "delete" && deleteConfirmText.trim() !== selectedUserForAction.userId) {
      setUserActionAlert({ type: "error", msg: `Please type ${selectedUserForAction.userId} exactly to confirm deletion.` });
      return;
    }

    setUserActionAlert(null);
    setUserActionSubmitting(true);

    try {
      const isDelete = userActionType === "delete";
      const res = await adminFetch(isDelete ? "/api/admin/users/delete" : "/api/admin/users/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isDelete
            ? { userId: selectedUserForAction.userId }
            : {
                userId: selectedUserForAction.userId,
                blocked: userActionType === "block",
                reason: blockReason.trim(),
              }
        ),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setUserActionAlert({ type: "error", msg: data.message || "Failed to complete the action." });
      } else {
        setUserActionAlert({ type: "success", msg: data.message });

        // Leave the details page if the user we were viewing was deleted
        if (isDelete && selectedUserDetails?.userId === selectedUserForAction.userId) {
          setSelectedUserDetails(null);
          setActiveTab("users");
        } else if (!isDelete && selectedUserDetails?.userId === selectedUserForAction.userId) {
          setSelectedUserDetails({
            ...selectedUserDetails,
            isBlocked: userActionType === "block",
            blockReason: userActionType === "block" ? blockReason.trim() : "",
          });
        }

        setTimeout(() => {
          setUserActionModalOpen(false);
          setUserActionAlert(null);
          setSelectedUserForAction(null);
          setDeleteConfirmText("");
          fetchData();
        }, 1200);
      }
    } catch (err) {
      setUserActionAlert({ type: "error", msg: "Network error while updating the user." });
    } finally {
      setUserActionSubmitting(false);
    }
  };

  // Filtered users for search & status filter
  const filteredUsers = users.filter((u) => {
    const q = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (u.userId && u.userId.toLowerCase().includes(q)) ||
      (u.name && u.name.toLowerCase().includes(q)) ||
      (u.mobileNumber && u.mobileNumber.includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q));

    if (!matchesSearch) return false;
    if (userStatusFilter === "active") return !u.isBlocked;
    if (userStatusFilter === "blocked") return !!u.isBlocked;
    return true;
  });

  const totalUsersCount = users.length;
  const activeUsersCount = users.filter((u) => !u.isBlocked).length;
  const blockedUsersCount = users.filter((u) => u.isBlocked).length;
  const totalUserInr = users.reduce((acc, u) => acc + (u.wallet?.inrBalance || 0), 0);
  const totalUserUsdt = users.reduce(
    (acc, u) => acc + (u.wallet?.usdtTrc20Balance || 0) + (u.wallet?.usdtBep20Balance || 0),
    0
  );

  // Filtered transactions for search & tabs
  const filteredTransactions = transactions.filter((t) => {
    const matchesSearch =
      t.userId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.referenceId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.asset.toLowerCase().includes(searchTerm.toLowerCase());

    if (activeTab === "deposits") {
      return matchesSearch && t.type === "deposit";
    }
    if (activeTab === "withdrawals") {
      return matchesSearch && t.type === "withdrawal";
    }
    if (activeTab === "transfers") {
      return matchesSearch && t.type === "transfer";
    }
    if (txnFilter !== "all") {
      return matchesSearch && t.status === txnFilter;
    }
    return matchesSearch;
  });

  // Pending deposits & withdrawals count
  const pendingDeposits = transactions.filter((t) => t.type === "deposit" && t.status === "pending");
  const pendingWithdrawals = transactions.filter((t) => t.type === "withdrawal" && t.status === "pending");
  const pendingTransfers = transactions.filter((t) => t.type === "transfer" && t.status === "pending");

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col font-sans select-none overflow-x-hidden">
      
      {/* TOP HEADER NAVBAR */}
      <header className="sticky top-0 z-40 w-full h-16 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 sm:px-6 flex items-center justify-between">
        
        {/* Left Side: Brand Logo & Status */}
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white bg-slate-800/80 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#3CB3FA] via-[#31A9F6] to-[#2099F3] p-0.5 shadow-[0_4px_15px_rgba(49,169,246,0.3)] flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Shield className="w-5 h-5 text-[#31A9F6]" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-base tracking-tight text-white">
                  ind-X <span className="text-[#31A9F6]">Admin</span>
                </span>
                <span className="hidden sm:inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>Operational</span>
                </span>
              </div>
              <p className="text-[10px] text-slate-400 hidden sm:block">Enterprise Management Portal</p>
            </div>
          </div>
        </div>

        {/* Center Search Input (Desktop) */}
        <div className="hidden md:flex items-center w-72 lg:w-96 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
          <input
            type="text"
            placeholder="Search User ID, Ref ID, or Name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-9 bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 text-xs text-white placeholder-slate-500 outline-none focus:border-[#31A9F6] transition-all"
          />
        </div>

        {/* Right Action Icons & Admin Profile */}
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => fetchData(true)}
            disabled={refreshing}
            className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800 transition-all cursor-pointer flex items-center justify-center"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin text-[#31A9F6]" : ""}`} />
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedUserForBalance(users[0] || null);
              setBalanceModalOpen(true);
            }}
            className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#31A9F6]/10 hover:bg-[#31A9F6]/20 border border-[#31A9F6]/40 text-[#31A9F6] font-semibold text-xs transition-all cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Adjust Balance</span>
          </button>

          <div className="h-6 w-px bg-slate-800 hidden sm:block" />

          {/* Admin User Info Badge */}
          <div className="flex items-center space-x-2.5 bg-slate-800/60 border border-slate-800 pl-2.5 pr-3 py-1 rounded-xl">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#31A9F6] to-[#2099F3] text-white flex items-center justify-center font-bold text-xs shadow-sm">
              {(adminUser?.name || "A")[0]}
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-bold text-white leading-tight">
                {adminUser?.name || "Super Admin"}
              </span>
              <span className="text-[9px] text-[#31A9F6] uppercase font-semibold">
                {adminUser?.role || "superadmin"}
              </span>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="ml-1 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* BODY LAYOUT (Sidebar + Main Content) */}
      <div className="flex-1 flex w-full relative">
        
        {/* DESKTOP SIDEBAR */}
        <aside className="hidden lg:flex flex-col w-64 bg-slate-900/60 border-r border-slate-800 p-4 space-y-4 select-none">
          {/* Section 1: CORE */}
          <div className="space-y-1">
            <div className="text-[10px] font-black text-slate-500 uppercase px-3 py-1 tracking-wider">
              Core Platform
            </div>

            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all cursor-pointer ${
                activeTab === "overview"
                  ? "bg-[#31A9F6] text-white font-bold shadow-[0_4px_15px_rgba(49,169,246,0.3)]"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Overview</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("users")}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all cursor-pointer ${
                activeTab === "users" || activeTab === "userDetails"
                  ? "bg-[#31A9F6] text-white font-bold shadow-[0_4px_15px_rgba(49,169,246,0.3)]"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <div className="flex items-center space-x-3">
                <Users className="w-4 h-4" />
                <span>Users Management</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300 font-mono font-bold">
                {users.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("transactions")}
              className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all cursor-pointer ${
                activeTab === "transactions"
                  ? "bg-[#31A9F6] text-white font-bold shadow-[0_4px_15px_rgba(49,169,246,0.3)]"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <History className="w-4 h-4" />
              <span>All Transactions</span>
            </button>
          </div>

          {/* Section 2: OPERATIONS & APPROVALS */}
          <div className="space-y-1">
            <div className="text-[10px] font-black text-slate-500 uppercase px-3 py-1 tracking-wider">
              Operations & Approvals
            </div>

            <button
              type="button"
              onClick={() => setActiveTab("deposits")}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all cursor-pointer ${
                activeTab === "deposits"
                  ? "bg-[#31A9F6] text-white font-bold shadow-[0_4px_15px_rgba(49,169,246,0.3)]"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <div className="flex items-center space-x-3">
                <ArrowDownCircle className="w-4 h-4 text-emerald-400" />
                <span>Deposits</span>
              </div>
              {pendingDeposits.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500/20 text-amber-400 border border-amber-500/30 font-bold animate-pulse">
                  {pendingDeposits.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("withdrawals")}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all cursor-pointer ${
                activeTab === "withdrawals"
                  ? "bg-[#31A9F6] text-white font-bold shadow-[0_4px_15px_rgba(49,169,246,0.3)]"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <div className="flex items-center space-x-3">
                <ArrowUpCircle className="w-4 h-4 text-purple-400" />
                <span>Withdrawals</span>
              </div>
              {pendingWithdrawals.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500/20 text-amber-400 border border-amber-500/30 font-bold animate-pulse">
                  {pendingWithdrawals.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("transfers")}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all cursor-pointer ${
                activeTab === "transfers"
                  ? "bg-[#31A9F6] text-white font-bold shadow-[0_4px_15px_rgba(49,169,246,0.3)]"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <div className="flex items-center space-x-3">
                <ArrowUpCircle className="w-4 h-4 text-blue-400" />
                <span>Transfers</span>
              </div>
              {pendingTransfers.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500/20 text-amber-400 border border-amber-500/30 font-bold animate-pulse">
                  {pendingTransfers.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("wallets")}
              className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all cursor-pointer ${
                activeTab === "wallets"
                  ? "bg-[#31A9F6] text-white font-bold shadow-[0_4px_15px_rgba(49,169,246,0.3)]"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <Wallet className="w-4 h-4 text-amber-400" />
              <span>System Wallets</span>
            </button>
          </div>

          {/* Section 3: CONFIGURATION */}
          <div className="space-y-1">
            <div className="text-[10px] font-black text-slate-500 uppercase px-3 py-1 tracking-wider">
              Platform Settings
            </div>

            <button
              type="button"
              onClick={() => setActiveTab("rates")}
              className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all cursor-pointer ${
                activeTab === "rates"
                  ? "bg-[#31A9F6] text-white font-bold shadow-[0_4px_15px_rgba(49,169,246,0.3)]"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <DollarSign className="w-4 h-4 text-[#F5B301]" />
              <span>Exchange Rates</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("limits")}
              className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all cursor-pointer ${
                activeTab === "limits"
                  ? "bg-[#31A9F6] text-white font-bold shadow-[0_4px_15px_rgba(49,169,246,0.3)]"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <Settings className="w-4 h-4 text-[#31A9F6]" />
              <span>Withdrawal Limits</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("depositSettings")}
              className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all cursor-pointer ${
                activeTab === "depositSettings"
                  ? "bg-[#31A9F6] text-white font-bold shadow-[0_4px_15px_rgba(49,169,246,0.3)]"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <QrCode className="w-4 h-4 text-purple-400" />
              <span>Deposit Settings (QR)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("referralSettings")}
              className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all cursor-pointer ${
                activeTab === "referralSettings"
                  ? "bg-[#31A9F6] text-white font-bold shadow-[0_4px_15px_rgba(49,169,246,0.3)]"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <Gift className="w-4 h-4 text-emerald-400" />
              <span>Referral & Rewards</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all cursor-pointer ${
                activeTab === "settings"
                  ? "bg-[#31A9F6] text-white font-bold shadow-[0_4px_15px_rgba(49,169,246,0.3)]"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <Lock className="w-4 h-4 text-rose-400" />
              <span>Admin Credentials</span>
            </button>
          </div>

          <div className="pt-2 mt-auto">
            <div className="p-3 bg-slate-950/80 border border-slate-800/80 rounded-2xl flex flex-col space-y-1.5">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-xs font-bold text-white">System Status</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-tight">
                All microservices & databases synchronized.
              </p>
            </div>
          </div>
        </aside>

        {/* MOBILE DRAWER OVERLAY */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            />
            <div className="relative w-72 max-w-[80%] bg-slate-950 border-r border-slate-800 h-full p-5 flex flex-col z-10 animate-in slide-in-from-left duration-200 overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
                <div className="font-extrabold text-base text-white">
                  ind-X <span className="text-[#31A9F6]">Admin</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-1.5">
                {[
                  { key: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
                  { key: "users", label: `Users Management (${users.length})`, icon: Users },
                  { key: "deposits", label: `Deposits (${pendingDeposits.length})`, icon: ArrowDownCircle },
                  { key: "withdrawals", label: `Withdrawals (${pendingWithdrawals.length})`, icon: ArrowUpCircle },
                  { key: "transfers", label: `Transfers (${pendingTransfers.length})`, icon: ArrowUpCircle },
                  { key: "transactions", label: "All Transactions", icon: History },
                  { key: "wallets", label: "System Wallets", icon: Wallet },
                  { key: "rates", label: "Exchange Rates", icon: DollarSign },
                  { key: "limits", label: "Withdrawal Limits", icon: Settings },
                  { key: "depositSettings", label: "Deposit Settings (QR)", icon: QrCode },
                  { key: "referralSettings", label: "Referral & Deposit Rewards", icon: Gift },
                  { key: "settings", label: "Admin Security Settings", icon: Lock },
                ].map((item) => {
                  const IconComp = item.icon;
                  const isCurrent = activeTab === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.key as any);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center space-x-3 px-3.5 py-3 rounded-xl font-medium text-xs ${
                        isCurrent
                          ? "bg-[#31A9F6] text-white font-bold"
                          : "text-slate-400 hover:bg-slate-800/60"
                      }`}
                    >
                      <IconComp className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 p-4 space-y-2 w-full">
          
          {/* SEARCH BAR (Mobile view) */}
          <div className="md:hidden w-full relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              placeholder="Search User ID, Ref ID, or Name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-9 bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 text-xs text-white placeholder-slate-500 outline-none"
            />
          </div>

          {/* DASHBOARD OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div className="space-y-6 animate-in fade-in duration-300">
              
              {/* 4 KPI METRICS CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Card 1: Total Users */}
                <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-5 relative overflow-hidden shadow-lg hover:border-[#31A9F6]/40 transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400">Total Users</span>
                    <div className="w-10 h-10 rounded-xl bg-[#31A9F6]/10 border border-[#31A9F6]/30 flex items-center justify-center text-[#31A9F6]">
                      <Users className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between">
                    <span className="text-2xl sm:text-3xl font-extrabold text-white">
                      {stats?.totalUsers || users.length}
                    </span>
                    <span className="inline-flex items-center space-x-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                      <TrendingUp className="w-3 h-3" />
                      <span>+12.4%</span>
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">Active platform accounts</p>
                </div>

                {/* Card 2: Total Deposits */}
                <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-5 relative overflow-hidden shadow-lg hover:border-emerald-500/40 transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400">Total Deposits</span>
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                      <ArrowDownCircle className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between">
                    <div className="flex flex-col">
                      <span className="text-2xl font-extrabold text-white">
                        ₹{(stats?.totalDepositsINR || 0).toLocaleString()}
                      </span>
                      <span className="text-xs text-emerald-400 font-mono">
                        +${(stats?.totalDepositsUSDT || 0).toLocaleString()} USDT
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card 3: Total Withdrawals */}
                <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-5 relative overflow-hidden shadow-lg hover:border-purple-500/40 transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400">Total Withdrawals</span>
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                      <ArrowUpCircle className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between">
                    <div className="flex flex-col">
                      <span className="text-2xl font-extrabold text-white">
                        ₹{(stats?.totalWithdrawalsINR || 0).toLocaleString()}
                      </span>
                      <span className="text-xs text-purple-400 font-mono">
                        -${(stats?.totalWithdrawalsUSDT || 0).toLocaleString()} USDT
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card 4: Action Required */}
                <div className="bg-slate-900/80 border border-[#F5B301]/40 rounded-2xl p-5 relative overflow-hidden shadow-[0_0_20px_rgba(245,179,1,0.08)]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-amber-300">Pending Actions</span>
                    <div className="w-10 h-10 rounded-xl bg-[#F5B301]/10 border border-[#F5B301]/30 flex items-center justify-center text-[#F5B301]">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between">
                    <span className="text-2xl sm:text-3xl font-extrabold text-white">
                      {(pendingDeposits.length + pendingWithdrawals.length)}
                    </span>
                    <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/30">
                      Need Review
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {pendingDeposits.length} Deposits | {pendingWithdrawals.length} Withdrawals
                  </p>
                </div>
              </div>

              {/* ANALYTICS VISUALIZER & ASSET BREAKDOWN */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Volume Trend Graph (SVG Curve) */}
                <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-md">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                        <Activity className="w-4 h-4 text-[#31A9F6]" />
                        <span>Platform Transaction Volume</span>
                      </h3>
                      <p className="text-xs text-slate-400">Weekly Deposit vs Withdrawal activity trend</p>
                    </div>

                    <div className="flex items-center space-x-4 text-xs font-medium">
                      <div className="flex items-center space-x-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#31A9F6]"></span>
                        <span className="text-slate-300">Deposits</span>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
                        <span className="text-slate-300">Withdrawals</span>
                      </div>
                    </div>
                  </div>

                  {/* Custom SVG Trend Chart */}
                  <div className="w-full h-48 relative flex items-end pt-4 pb-2">
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 500 160" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="depositGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#31A9F6" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#31A9F6" stopOpacity="0.0" />
                        </linearGradient>
                        <linearGradient id="withdrawGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#A855F7" stopOpacity="0.3" />
                          <stop offset="100%" stopColor="#A855F7" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      {/* Deposit Area & Line */}
                      <path
                        d="M 0,120 Q 80,40 160,80 T 320,30 T 500,70 L 500,160 L 0,160 Z"
                        fill="url(#depositGrad)"
                      />
                      <path
                        d="M 0,120 Q 80,40 160,80 T 320,30 T 500,70"
                        fill="none"
                        stroke="#31A9F6"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />

                      {/* Withdrawal Line */}
                      <path
                        d="M 0,140 Q 80,90 160,110 T 320,80 T 500,100"
                        fill="none"
                        stroke="#A855F7"
                        strokeWidth="2.5"
                        strokeDasharray="4 4"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  <div className="flex justify-between text-[11px] text-slate-500 border-t border-slate-800/80 pt-3">
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri</span>
                    <span>Sat</span>
                    <span>Sun</span>
                  </div>
                </div>

                {/* System Asset Allocation Widget */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-md">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center space-x-2 mb-1">
                      <Layers className="w-4 h-4 text-[#F5B301]" />
                      <span>System Asset Liquidity</span>
                    </h3>
                    <p className="text-xs text-slate-400 mb-6">Combined balances across user wallets</p>
                  </div>

                  <div className="space-y-4">
                    {/* INR */}
                    <div>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="font-bold text-slate-200">INR Balance</span>
                        <span className="font-mono text-[#31A9F6]">
                          ₹{(stats?.systemBalances?.inr || 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                        <div className="h-full bg-[#31A9F6] rounded-full w-[65%]" />
                      </div>
                    </div>

                    {/* USDT */}
                    <div>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="font-bold text-slate-200">USDT / BEP20</span>
                        <span className="font-mono text-emerald-400">
                          ${(stats?.systemBalances?.usdt || 0).toLocaleString()} USDT
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full w-[45%]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* EXCHANGE RATES TAB */}
          {activeTab === "rates" && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-white flex items-center space-x-2">
                    <DollarSign className="w-5 h-5 text-[#F5B301]" />
                    <span>Manage Platform Exchange Rates</span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Set sell exchange rates per unit (INR). Rates set here immediately reflect on the user Sell page.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveRates} className="space-y-6 max-w-4xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* USDT */}
                  <div className="bg-slate-900/90 border border-slate-800/90 rounded-2xl p-5 space-y-3 shadow-md hover:border-[#31A9F6]/40 transition-all">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center font-bold text-emerald-400">
                          ₮
                        </div>
                        <div>
                          <div className="text-sm font-bold text-white">USDT Rate</div>
                          <div className="text-[11px] text-slate-400">Tether USD (TRC20 / Standard)</div>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-[#31A9F6]">1 USDT = ₹{rates["USDT-TRC20"] ?? rates.USDT ?? 0}</span>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">Selling Price (INR)</label>
                      <div className="relative flex items-center">
                        <span className="absolute left-3.5 text-slate-400 text-sm font-bold">₹</span>
                        <input
                          type="number"
                          step="any"
                          value={rates["USDT-TRC20"] ?? rates.USDT ?? ""}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setRates({ ...rates, "USDT-TRC20": val, USDT: val });
                          }}
                          className="w-full h-11 bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-4 text-sm text-white font-bold outline-none focus:border-[#31A9F6]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* USDT-BEP20 */}
                  <div className="bg-slate-900/90 border border-slate-800/90 rounded-2xl p-5 space-y-3 shadow-md hover:border-[#F5B301]/40 transition-all">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center font-bold text-amber-400">
                          ₮
                        </div>
                        <div>
                          <div className="text-sm font-bold text-white">USDT-BEP20 Rate</div>
                          <div className="text-[11px] text-slate-400">Binance Smart Chain (BEP20)</div>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-amber-400">1 USDT-BEP20 = ₹{rates["USDT-BEP20"]}</span>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">Selling Price (INR)</label>
                      <div className="relative flex items-center">
                        <span className="absolute left-3.5 text-slate-400 text-sm font-bold">₹</span>
                        <input
                          type="number"
                          step="any"
                          value={rates["USDT-BEP20"] || ""}
                          onChange={(e) => setRates({ ...rates, "USDT-BEP20": parseFloat(e.target.value) || 0 })}
                          className="w-full h-11 bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-4 text-sm text-white font-bold outline-none focus:border-[#F5B301]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Alert Notification */}
                {ratesAlert && (
                  <div
                    className={`p-3.5 rounded-xl text-xs font-semibold text-center border animate-in fade-in duration-200 ${
                      ratesAlert.type === "success"
                        ? "bg-emerald-950/80 border-emerald-800 text-emerald-300"
                        : "bg-rose-950/80 border-rose-800 text-rose-300"
                    }`}
                  >
                    {ratesAlert.msg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingRates}
                  className="w-full sm:w-auto px-8 h-12 rounded-xl bg-gradient-to-r from-[#3CB3FA] via-[#31A9F6] to-[#2099F3] text-white font-bold text-sm shadow-lg hover:opacity-95 transition-all cursor-pointer"
                >
                  {savingRates ? "Saving Exchange Rates..." : "Save & Publish Exchange Rates"}
                </button>
              </form>
            </div>
          )}



          {/* WITHDRAWAL LIMITS TAB */}
          {activeTab === "limits" && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-white flex items-center space-x-2">
                    <Settings className="w-5 h-5 text-[#31A9F6]" />
                    <span>Withdrawal Limits & Fees Configuration</span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Set Min/Max withdrawal limits in INR. User withdrawal page validates strictly against these limits.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveLimits} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 max-w-xl shadow-md">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Minimum Withdrawal Amount (₹)</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3.5 text-slate-400 text-sm font-bold">₹</span>
                    <input
                      type="number"
                      step="any"
                      placeholder="e.g. 500"
                      value={limits.minAmount}
                      onChange={(e) => setLimits({ ...limits, minAmount: e.target.value })}
                      className="w-full h-11 bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-4 text-sm text-white font-bold outline-none focus:border-[#31A9F6]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Maximum Withdrawal Amount (₹)</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3.5 text-slate-400 text-sm font-bold">₹</span>
                    <input
                      type="number"
                      step="any"
                      placeholder="e.g. 100000"
                      value={limits.maxAmount}
                      onChange={(e) => setLimits({ ...limits, maxAmount: e.target.value })}
                      className="w-full h-11 bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-4 text-sm text-white font-bold outline-none focus:border-[#31A9F6]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Withdrawal Fee (%)</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3.5 text-slate-400 text-sm font-bold">%</span>
                    <input
                      type="number"
                      step="any"
                      placeholder="e.g. 0"
                      value={limits.feePercentage}
                      onChange={(e) => setLimits({ ...limits, feePercentage: e.target.value })}
                      className="w-full h-11 bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-4 text-sm text-white font-bold outline-none focus:border-[#31A9F6]"
                    />
                  </div>
                </div>

                {limitsAlert && (
                  <div
                    className={`p-3.5 rounded-xl text-xs font-semibold text-center border animate-in fade-in duration-200 ${
                      limitsAlert.type === "success"
                        ? "bg-emerald-950 border-emerald-800 text-emerald-300"
                        : "bg-rose-950 border-rose-800 text-rose-300"
                    }`}
                  >
                    {limitsAlert.msg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingLimits}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-[#3CB3FA] via-[#31A9F6] to-[#2099F3] text-white font-bold text-sm shadow-md hover:opacity-95 cursor-pointer"
                >
                  {savingLimits ? "Saving Limits..." : "Save Withdrawal Limits"}
                </button>
              </form>
            </div>
          )}

          {/* DEPOSIT SETTINGS TAB (QR & TRC20 ADDRESS) */}
          {activeTab === "depositSettings" && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-white flex items-center space-x-2">
                    <QrCode className="w-5 h-5 text-purple-400" />
                    <span>Deposit Wallet Address & QR Code Settings</span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Upload your deposit QR Code image and enter your TRC20 wallet address. Saving requires a verification code sent to the admin email, and values saved here update the user Deposit page immediately.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveDepositSettings} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 max-w-xl shadow-md">
                {/* Select Asset */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Select Asset to Update</label>
                  <select
                    value={depositAssetType}
                    onChange={(e) => {
                      resetDepositOtp();
                      setDepositAssetType(e.target.value as "USDT-TRC20" | "USDT-BEP20");
                    }}
                    className="w-full h-11 bg-slate-950 border border-slate-800 rounded-xl px-4 text-xs text-white font-bold outline-none focus:border-[#31A9F6]"
                  >
                    <option value="USDT-TRC20">USDT (TRC20)</option>
                    <option value="USDT-BEP20">USDT (BEP20)</option>
                  </select>
                </div>

                {/* Deposit Address Field */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Wallet Address for {depositAssetType}</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. TCD5c5uBFQ3KaaJR48BwWBYsLKCcozco8h"
                    value={depositAddressInput}
                    onChange={(e) => {
                      resetDepositOtp();
                      setDepositAddressInput(e.target.value);
                    }}
                    className="w-full h-11 bg-slate-950 border border-slate-800 rounded-xl px-4 text-xs text-white font-mono font-bold outline-none focus:border-[#31A9F6]"
                  />
                </div>

                {/* Upload QR Image File */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300">Upload Deposit QR Code Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleQrFileChange}
                    className="w-full text-xs text-slate-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#31A9F6] file:text-white hover:file:opacity-90 cursor-pointer bg-slate-950 border border-slate-800 rounded-xl p-2"
                  />
                </div>

                {/* QR Image Live Preview */}
                {qrPreview && (
                  <div className="space-y-2 pt-1">
                    <label className="text-xs font-semibold text-slate-400 block">QR Code Preview (Saved in MongoDB)</label>
                    <div className="w-48 h-48 bg-white p-3 rounded-2xl border border-slate-700 shadow-md flex items-center justify-center">
                      <img
                        src={qrPreview}
                        alt="Deposit QR Code Preview"
                        className="w-full h-full object-contain rounded-lg"
                      />
                    </div>
                  </div>
                )}

                {/* Email OTP Verification Step */}
                {depositOtpSent && (
                  <div className="space-y-2 p-4 bg-slate-950 border border-slate-800 rounded-xl animate-in fade-in duration-200">
                    <label className="text-xs font-semibold text-slate-300 flex items-center space-x-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>Enter the 6-digit code sent to {depositOtpMaskedEmail || "the admin email"}</span>
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      placeholder="000000"
                      value={depositOtpInput}
                      onChange={(e) => setDepositOtpInput(e.target.value.replace(/\D/g, ""))}
                      className="w-full h-11 bg-slate-900 border border-slate-800 rounded-xl px-4 text-center text-base tracking-[0.5em] text-white font-mono font-bold outline-none focus:border-[#31A9F6]"
                    />
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>The code approves only the address & QR shown above.</span>
                      <button
                        type="button"
                        onClick={requestDepositOtp}
                        disabled={savingDepositSettings || depositOtpCooldown > 0}
                        className="font-semibold text-[#31A9F6] hover:underline disabled:text-slate-500 disabled:no-underline disabled:cursor-not-allowed cursor-pointer"
                      >
                        {depositOtpCooldown > 0 ? `Resend in ${depositOtpCooldown}s` : "Resend code"}
                      </button>
                    </div>
                  </div>
                )}

                {depositSettingsAlert && (
                  <div
                    className={`p-3.5 rounded-xl text-xs font-semibold text-center border animate-in fade-in duration-200 ${
                      depositSettingsAlert.type === "success"
                        ? "bg-emerald-950 border-emerald-800 text-emerald-300"
                        : "bg-rose-950 border-rose-800 text-rose-300"
                    }`}
                  >
                    {depositSettingsAlert.msg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingDepositSettings}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-[#3CB3FA] via-[#31A9F6] to-[#2099F3] text-white font-bold text-sm shadow-md hover:opacity-95 cursor-pointer"
                >
                  {depositOtpSent
                    ? savingDepositSettings
                      ? "Verifying & Saving to MongoDB..."
                      : "Verify Code & Save Deposit Details"
                    : savingDepositSettings
                      ? "Sending Verification Code..."
                      : "Send Verification Code to Email"}
                </button>
              </form>
            </div>
          )}

          {/* REFERRAL & DEPOSIT COMMISSION SETTINGS TAB */}
          {activeTab === "referralSettings" && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-white flex items-center space-x-2">
                    <Gift className="w-5 h-5 text-emerald-400" />
                    <span>Referral & Deposit Commission Settings</span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Configure multi-level referral commissions in ₹ INR, custom deposit amount tiers (e.g. 1500 USDT deposit gets ₹200), and first-deposit rewards.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const fetchSettings = async () => {
                      setFetchingReferralSettings(true);
                      try {
                        const res = await fetch("/api/admin/referral-settings", { cache: "no-store" });
                        const data = await res.json();
                        if (data.success && data.settings) {
                          if (typeof data.settings.isDepositCommissionEnabled === "boolean") {
                            setRefIsDepositEnabled(data.settings.isDepositCommissionEnabled);
                          }
                          if (data.settings.depositRewardMode) {
                            setRefDepositRewardMode(data.settings.depositRewardMode);
                          }
                          if (Array.isArray(data.settings.depositSlabs)) {
                            setRefDepositSlabs(data.settings.depositSlabs);
                          }
                          if (Array.isArray(data.settings.depositLevels)) {
                            setRefDepositLevels(data.settings.depositLevels);
                          } else if (Array.isArray(data.settings.levels)) {
                            setRefDepositLevels(data.settings.levels);
                          }

                          if (typeof data.settings.isSellCommissionEnabled === "boolean") {
                            setRefIsSellEnabled(data.settings.isSellCommissionEnabled);
                          }
                          if (data.settings.sellRewardMode) {
                            setRefSellRewardMode(data.settings.sellRewardMode);
                          }
                          if (Array.isArray(data.settings.sellSlabs)) {
                            setRefSellSlabs(data.settings.sellSlabs);
                          }
                          if (Array.isArray(data.settings.sellLevels)) {
                            setRefSellLevels(data.settings.sellLevels);
                          } else if (Array.isArray(data.settings.levels)) {
                            setRefSellLevels(data.settings.levels);
                          }
                        }
                      } finally {
                        setFetchingReferralSettings(false);
                      }
                    };
                    fetchSettings();
                  }}
                  disabled={fetchingReferralSettings}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:text-white hover:bg-slate-800 transition-all flex items-center space-x-1.5 self-start sm:self-auto cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${fetchingReferralSettings ? "animate-spin" : ""}`} />
                  <span>Reload Settings</span>
                </button>
              </div>

              {referralSettingsAlert && (
                <div
                  className={`p-3.5 rounded-xl text-xs font-semibold text-center border animate-in fade-in duration-200 ${
                    referralSettingsAlert.type === "success"
                      ? "bg-emerald-950 border-emerald-800 text-emerald-300"
                      : "bg-rose-950 border-rose-800 text-rose-300"
                  }`}
                >
                  {referralSettingsAlert.msg}
                </div>
              )}

              {/* SUB-TABS: DEPOSIT COMMISSIONS VS SELL COMMISSIONS */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-2xl p-2.5">
                <div className="flex items-center space-x-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setRefSubTab("deposits")}
                    className={`flex-1 sm:flex-initial flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                      refSubTab === "deposits"
                        ? "bg-gradient-to-r from-[#31A9F6] to-[#2099F3] text-white shadow-md shadow-[#31A9F6]/25"
                        : "text-slate-400 hover:text-white hover:bg-slate-800/80"
                    }`}
                  >
                    <ArrowDownCircle className="w-4 h-4" />
                    <span>Deposit Commissions</span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                        refIsDepositEnabled
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {refIsDepositEnabled ? "ENABLED" : "DISABLED"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRefSubTab("sells")}
                    className={`flex-1 sm:flex-initial flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                      refSubTab === "sells"
                        ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/25"
                        : "text-slate-400 hover:text-white hover:bg-slate-800/80"
                    }`}
                  >
                    <TrendingUp className="w-4 h-4" />
                    <span>Sell Commissions</span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                        refIsSellEnabled
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {refIsSellEnabled ? "ENABLED" : "DISABLED"}
                    </span>
                  </button>
                </div>

                <div className="text-[11px] text-slate-400 font-medium px-2 hidden sm:block">
                  {refSubTab === "deposits" ? "Configuring Deposit Rewards & Slabs" : "Configuring Sell Order Rewards & Slabs"}
                </div>
              </div>

              <form onSubmit={handleSaveReferralSettings} className="space-y-6">
                {/* ======================================================== */}
                {/* 1. DEPOSIT COMMISSIONS CONFIGURATION                     */}
                {/* ======================================================== */}
                {refSubTab === "deposits" && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    {/* Deposit Switch & Mode */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-md">
                      <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-3">
                        <ArrowDownCircle className="w-4 h-4 text-[#31A9F6]" />
                        <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                          Deposit Commission Master Switch &amp; Strategy
                        </h3>
                      </div>

                      <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-4 flex items-center justify-between">
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-white block">Deposit Referral Commission</span>
                          <p className="text-[11px] text-slate-400">
                            Distribute referral commissions to sponsors whenever user deposits are approved
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setRefIsDepositEnabled(!refIsDepositEnabled)}
                          className={`px-3.5 py-1.5 rounded-lg font-bold text-xs cursor-pointer transition-all ${
                            refIsDepositEnabled
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              : "bg-slate-800 text-slate-400 border border-slate-700"
                          }`}
                        >
                          {refIsDepositEnabled ? "ENABLED" : "DISABLED"}
                        </button>
                      </div>

                      <div className="space-y-2 pt-2">
                        <label className="text-xs font-semibold text-slate-300 block">
                          Deposit Reward Processing Strategy:
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div
                            onClick={() => setRefDepositRewardMode("slabs_preferred")}
                            className={`p-3 rounded-xl border cursor-pointer transition-all ${
                              refDepositRewardMode === "slabs_preferred"
                                ? "bg-[#31A9F6]/10 border-[#31A9F6] text-white"
                                : "bg-slate-950 border-slate-800/90 text-slate-400 hover:border-slate-700"
                            }`}
                          >
                            <div className="font-bold text-xs mb-1 flex items-center justify-between">
                              <span>Slabs Preferred</span>
                              <span className="text-[10px] px-1.5 py-0.5 bg-[#31A9F6]/20 text-[#31A9F6] rounded">Recommended</span>
                            </div>
                            <p className="text-[10.5px] leading-relaxed">
                              If deposit reaches a configured slab, reward the slab INR amounts. Otherwise, apply standard level rates.
                            </p>
                          </div>

                          <div
                            onClick={() => setRefDepositRewardMode("slabs_only")}
                            className={`p-3 rounded-xl border cursor-pointer transition-all ${
                              refDepositRewardMode === "slabs_only"
                                ? "bg-[#31A9F6]/10 border-[#31A9F6] text-white"
                                : "bg-slate-950 border-slate-800/90 text-slate-400 hover:border-slate-700"
                            }`}
                          >
                            <div className="font-bold text-xs mb-1">Slabs Only</div>
                            <p className="text-[10.5px] leading-relaxed">
                              Commissions are given ONLY if deposit reaches a defined slab (e.g. 1500 USDT). Otherwise ₹0.
                            </p>
                          </div>

                          <div
                            onClick={() => setRefDepositRewardMode("levels_only")}
                            className={`p-3 rounded-xl border cursor-pointer transition-all ${
                              refDepositRewardMode === "levels_only"
                                ? "bg-[#31A9F6]/10 border-[#31A9F6] text-white"
                                : "bg-slate-950 border-slate-800/90 text-slate-400 hover:border-slate-700"
                            }`}
                          >
                            <div className="font-bold text-xs mb-1">Level Rates Only</div>
                            <p className="text-[10.5px] leading-relaxed">
                              Always use standard level % or fixed ₹ rates, ignoring all deposit amount slabs.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Deposit Slabs Section */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-md">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                        <div className="flex items-center space-x-2">
                          <Sparkles className="w-4 h-4 text-[#31A9F6]" />
                          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                            Deposit Amount Slabs &amp; Custom INR Rewards
                          </h3>
                          <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full font-mono">
                            {refDepositSlabs.length} {refDepositSlabs.length === 1 ? "Slab" : "Slabs"}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddSlab("deposits")}
                          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#3CB3FA] to-[#2099F3] text-white font-bold text-xs hover:opacity-95 transition-all flex items-center space-x-1.5 self-start cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Deposit Slab</span>
                        </button>
                      </div>

                      <div className="p-3.5 bg-slate-950/60 border border-slate-800/80 rounded-xl text-xs text-slate-300 space-y-1">
                        <p className="font-semibold text-[#31A9F6] flex items-center space-x-1.5">
                          <span>💡 How Deposit Slabs Work:</span>
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Set a minimum deposit amount (e.g. <strong>1500 USDT</strong>) and specify the exact INR reward for each level (e.g. <strong>Level 1: ₹200</strong>, <strong>Level 2: ₹100</strong>, <strong>Level 3: ₹50</strong>). You can choose whether it applies on <strong>Every Deposit</strong> or only on the user&apos;s <strong>First Deposit</strong>.
                        </p>
                      </div>

                      {refDepositSlabs.length === 0 ? (
                        <div className="p-8 text-center bg-slate-950 rounded-xl border border-dashed border-slate-800">
                          <p className="text-xs text-slate-500 font-medium">
                            No deposit slabs configured. Click &quot;Add Deposit Slab&quot; above to create one.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {refDepositSlabs.map((slab, sIdx) => (
                            <div
                              key={sIdx}
                              className="bg-slate-950 border border-slate-800/90 rounded-2xl p-4 sm:p-5 space-y-4 relative"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/60 pb-3">
                                <div className="flex items-center space-x-2">
                                  <span className="w-6 h-6 rounded-lg bg-[#31A9F6]/20 text-[#31A9F6] font-bold font-mono text-xs flex items-center justify-center">
                                    #{sIdx + 1}
                                  </span>
                                  <input
                                    type="text"
                                    value={slab.title || ""}
                                    placeholder="e.g. 1500 USDT Deposit Reward"
                                    onChange={(e) => handleSlabChange("deposits", sIdx, "title", e.target.value)}
                                    className="bg-transparent text-xs font-bold text-white border-b border-dashed border-slate-700 pb-0.5 focus:border-[#31A9F6] outline-none"
                                  />
                                </div>
                                <div className="flex items-center space-x-2">
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20">
                                    {slab.appliesTo === "first_only" || slab.appliesTo === "first_deposit"
                                      ? "First Deposit Only"
                                      : "Every Deposit"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveSlab("deposits", sIdx)}
                                    className="p-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                                    title="Delete this slab"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="space-y-1">
                                  <label className="text-[11px] font-semibold text-slate-400">
                                    Minimum Deposit Amount
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    step="any"
                                    required
                                    value={slab.minAmount}
                                    onChange={(e) =>
                                      handleSlabChange("deposits", sIdx, "minAmount", parseFloat(e.target.value) || 0)
                                    }
                                    className="w-full h-10 bg-slate-900 border border-slate-800 rounded-xl px-3 text-xs text-white font-mono font-bold outline-none focus:border-[#31A9F6]"
                                  />
                                </div>

                                <div className="space-y-1">
                                  <label className="text-[11px] font-semibold text-slate-400">
                                    Asset Type
                                  </label>
                                  <select
                                    value={slab.asset || "USDT"}
                                    onChange={(e) => handleSlabChange("deposits", sIdx, "asset", e.target.value)}
                                    className="w-full h-10 bg-slate-900 border border-slate-800 rounded-xl px-3 text-xs text-white font-semibold outline-none focus:border-[#31A9F6] cursor-pointer"
                                  >
                                    <option value="USDT">USDT (TRC20 &amp; BEP20)</option>
                                    <option value="INR">INR (₹)</option>
                                    <option value="ANY">ANY Currency</option>
                                  </select>
                                </div>

                                <div className="space-y-1">
                                  <label className="text-[11px] font-semibold text-slate-400">
                                    Trigger Condition
                                  </label>
                                  <select
                                    value={
                                      slab.appliesTo === "first_only" || slab.appliesTo === "first_deposit"
                                        ? "first_only"
                                        : "all"
                                    }
                                    onChange={(e) => handleSlabChange("deposits", sIdx, "appliesTo", e.target.value)}
                                    className="w-full h-10 bg-slate-900 border border-slate-800 rounded-xl px-3 text-xs text-white font-semibold outline-none focus:border-[#31A9F6] cursor-pointer"
                                  >
                                    <option value="all">Every Qualifying Deposit</option>
                                    <option value="first_only">First Deposit Only (1st time)</option>
                                  </select>
                                </div>
                              </div>

                              <div className="space-y-2 pt-2 border-t border-slate-800/60">
                                <div className="flex items-center justify-between">
                                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                                    Commission Rewards per Sponsor Level (in ₹ INR):
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => handleAddSlabRewardLevel("deposits", sIdx)}
                                    className="text-[10.5px] font-semibold text-[#31A9F6] hover:underline flex items-center space-x-1 cursor-pointer"
                                  >
                                    <Plus className="w-3 h-3" />
                                    <span>Add Level Reward</span>
                                  </button>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                                  {(slab.levelRewards || []).map((reward) => (
                                    <div
                                      key={reward.level}
                                      className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 space-y-1 relative group"
                                    >
                                      <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-bold text-[#31A9F6] uppercase">
                                          Level {reward.level}
                                        </span>
                                        {(slab.levelRewards || []).length > 1 && (
                                          <button
                                            type="button"
                                            onClick={() => handleRemoveSlabRewardLevel("deposits", sIdx, reward.level)}
                                            className="text-slate-500 hover:text-rose-400 text-[10px]"
                                            title="Remove this level from slab"
                                          >
                                            &times;
                                          </button>
                                        )}
                                      </div>
                                      <div className="relative flex items-center">
                                        <span className="absolute left-2.5 text-xs font-bold text-emerald-400">₹</span>
                                        <input
                                          type="number"
                                          min="0"
                                          step="any"
                                          value={reward.amountInINR}
                                          onChange={(e) =>
                                            handleSlabRewardChange("deposits", sIdx, reward.level, parseFloat(e.target.value) || 0)
                                          }
                                          className="w-full h-8 bg-slate-950 border border-slate-800 rounded-lg pl-6 pr-2 text-xs text-white font-mono font-bold outline-none focus:border-emerald-500"
                                        />
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Deposit Standard Level Commissions */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-md">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                        <div className="flex items-center space-x-2">
                          <Award className="w-4 h-4 text-[#31A9F6]" />
                          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                            Standard Deposit Level Commissions (Base Rates)
                          </h3>
                          <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full font-mono">
                            {refDepositLevels.length} {refDepositLevels.length === 1 ? "Level" : "Levels"}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddRefLevel("deposits")}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-all flex items-center space-x-1.5 self-start cursor-pointer border border-slate-700"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Level</span>
                        </button>
                      </div>

                      <p className="text-[11px] text-slate-400">
                        Baseline rates applied when deposits do not meet any configured deposit slab. Each level can be set to either a <strong>Fixed INR Amount (₹)</strong> or a <strong>Percentage (%)</strong> of the deposit amount.
                      </p>

                      <div className="space-y-3">
                        {refDepositLevels.map((lvl, lIdx) => (
                          <div
                            key={lIdx}
                            className="bg-slate-950 border border-slate-800/90 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="flex items-center space-x-3">
                              <span className="w-8 h-8 rounded-xl bg-[#31A9F6]/20 text-[#31A9F6] font-extrabold text-xs flex items-center justify-center font-mono">
                                L{lvl.level}
                              </span>
                              <div>
                                <span className="text-xs font-bold text-white block">
                                  Level {lvl.level} Sponsor
                                </span>
                                <span className="text-[10px] text-slate-400">
                                  {lvl.level === 1 ? "Direct Referrer (Introducer)" : `${lvl.level}th generation upline sponsor`}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center space-x-3">
                              <div className="w-36">
                                <select
                                  value={lvl.type || "percentage"}
                                  onChange={(e) => handleRefLevelChange("deposits", lIdx, "type", e.target.value)}
                                  className="w-full h-9 bg-slate-900 border border-slate-800 rounded-lg px-2.5 text-xs text-white font-semibold outline-none focus:border-[#31A9F6] cursor-pointer"
                                >
                                  <option value="percentage">Percentage (%)</option>
                                  <option value="fixed">Fixed INR (₹)</option>
                                </select>
                              </div>

                              <div className="relative flex items-center w-32">
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  value={lvl.amount}
                                  onChange={(e) =>
                                    handleRefLevelChange("deposits", lIdx, "amount", parseFloat(e.target.value) || 0)
                                  }
                                  className="w-full h-9 bg-slate-900 border border-slate-800 rounded-lg pl-3 pr-8 text-xs text-white font-mono font-bold outline-none focus:border-[#31A9F6]"
                                />
                                <span className="absolute right-2.5 text-xs font-bold text-slate-400">
                                  {lvl.type === "fixed" ? "₹" : "%"}
                                </span>
                              </div>

                              {refDepositLevels.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveRefLevel("deposits", lIdx)}
                                  className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                                  title="Delete this level"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* ======================================================== */}
                {/* 2. SELL COMMISSIONS CONFIGURATION                        */}
                {/* ======================================================== */}
                {refSubTab === "sells" && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    {/* Sell Switch & Mode */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-md">
                      <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-3">
                        <TrendingUp className="w-4 h-4 text-emerald-400" />
                        <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                          Sell Commission Master Switch &amp; Strategy
                        </h3>
                      </div>

                      <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-4 flex items-center justify-between">
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-white block">Sell Referral Commission</span>
                          <p className="text-[11px] text-slate-400">
                            Distribute referral commissions to sponsors whenever users sell USDT for INR
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setRefIsSellEnabled(!refIsSellEnabled)}
                          className={`px-3.5 py-1.5 rounded-lg font-bold text-xs cursor-pointer transition-all ${
                            refIsSellEnabled
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              : "bg-slate-800 text-slate-400 border border-slate-700"
                          }`}
                        >
                          {refIsSellEnabled ? "ENABLED" : "DISABLED"}
                        </button>
                      </div>

                      <div className="space-y-2 pt-2">
                        <label className="text-xs font-semibold text-slate-300 block">
                          Sell Reward Processing Strategy:
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div
                            onClick={() => setRefSellRewardMode("slabs_preferred")}
                            className={`p-3 rounded-xl border cursor-pointer transition-all ${
                              refSellRewardMode === "slabs_preferred"
                                ? "bg-emerald-500/10 border-emerald-500 text-white"
                                : "bg-slate-950 border-slate-800/90 text-slate-400 hover:border-slate-700"
                            }`}
                          >
                            <div className="font-bold text-xs mb-1 flex items-center justify-between">
                              <span>Slabs Preferred</span>
                              <span className="text-[10px] px-1.5 py-0.5 bg-emerald-500/20 text-emerald-300 rounded">Recommended</span>
                            </div>
                            <p className="text-[10.5px] leading-relaxed">
                              If the user&apos;s sell amount meets a configured slab, reward the slab INR amounts. Otherwise, apply baseline sell level rates.
                            </p>
                          </div>

                          <div
                            onClick={() => setRefSellRewardMode("slabs_only")}
                            className={`p-3 rounded-xl border cursor-pointer transition-all ${
                              refSellRewardMode === "slabs_only"
                                ? "bg-emerald-500/10 border-emerald-500 text-white"
                                : "bg-slate-950 border-slate-800/90 text-slate-400 hover:border-slate-700"
                            }`}
                          >
                            <div className="font-bold text-xs mb-1">Slabs Only</div>
                            <p className="text-[10.5px] leading-relaxed">
                              Commissions are given ONLY if the sell order meets or exceeds a defined slab (e.g. 1500 USDT). Otherwise ₹0.
                            </p>
                          </div>

                          <div
                            onClick={() => setRefSellRewardMode("levels_only")}
                            className={`p-3 rounded-xl border cursor-pointer transition-all ${
                              refSellRewardMode === "levels_only"
                                ? "bg-emerald-500/10 border-emerald-500 text-white"
                                : "bg-slate-950 border-slate-800/90 text-slate-400 hover:border-slate-700"
                            }`}
                          >
                            <div className="font-bold text-xs mb-1">Level Rates Only</div>
                            <p className="text-[10.5px] leading-relaxed">
                              Always use standard sell level % or fixed ₹ rates, ignoring all sell amount slabs.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Sell Slabs Section */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-md">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                        <div className="flex items-center space-x-2">
                          <Sparkles className="w-4 h-4 text-emerald-400" />
                          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                            Sell Amount Slabs &amp; Custom INR Rewards
                          </h3>
                          <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full font-mono">
                            {refSellSlabs.length} {refSellSlabs.length === 1 ? "Slab" : "Slabs"}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddSlab("sells")}
                          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-xs hover:opacity-95 transition-all flex items-center space-x-1.5 self-start cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Sell Slab</span>
                        </button>
                      </div>

                      <div className="p-3.5 bg-slate-950/60 border border-slate-800/80 rounded-xl text-xs text-slate-300 space-y-1">
                        <p className="font-semibold text-emerald-400 flex items-center space-x-1.5">
                          <span>💡 How Sell Slabs Work:</span>
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Set a minimum sell order amount (e.g. <strong>1500 USDT</strong>) and specify the exact INR reward for each level (e.g. <strong>Level 1: ₹200</strong>, <strong>Level 2: ₹100</strong>, <strong>Level 3: ₹50</strong>). You can choose whether it applies on <strong>Every Sell</strong> or only on the user&apos;s <strong>First Sell Order</strong>.
                        </p>
                      </div>

                      {refSellSlabs.length === 0 ? (
                        <div className="p-8 text-center bg-slate-950 rounded-xl border border-dashed border-slate-800">
                          <p className="text-xs text-slate-500 font-medium">
                            No sell slabs configured. Click &quot;Add Sell Slab&quot; above to create one.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {refSellSlabs.map((slab, sIdx) => (
                            <div
                              key={sIdx}
                              className="bg-slate-950 border border-slate-800/90 rounded-2xl p-4 sm:p-5 space-y-4 relative"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/60 pb-3">
                                <div className="flex items-center space-x-2">
                                  <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold font-mono text-xs flex items-center justify-center">
                                    #{sIdx + 1}
                                  </span>
                                  <input
                                    type="text"
                                    value={slab.title || ""}
                                    placeholder="e.g. 1500 USDT Sell Reward"
                                    onChange={(e) => handleSlabChange("sells", sIdx, "title", e.target.value)}
                                    className="bg-transparent text-xs font-bold text-white border-b border-dashed border-slate-700 pb-0.5 focus:border-emerald-500 outline-none"
                                  />
                                </div>
                                <div className="flex items-center space-x-2">
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                                    {slab.appliesTo === "first_only" || slab.appliesTo === "first_deposit"
                                      ? "First Sell Only"
                                      : "Every Sell"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveSlab("sells", sIdx)}
                                    className="p-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                                    title="Delete this slab"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="space-y-1">
                                  <label className="text-[11px] font-semibold text-slate-400">
                                    Minimum Sell Amount
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    step="any"
                                    required
                                    value={slab.minAmount}
                                    onChange={(e) =>
                                      handleSlabChange("sells", sIdx, "minAmount", parseFloat(e.target.value) || 0)
                                    }
                                    className="w-full h-10 bg-slate-900 border border-slate-800 rounded-xl px-3 text-xs text-white font-mono font-bold outline-none focus:border-emerald-500"
                                  />
                                </div>

                                <div className="space-y-1">
                                  <label className="text-[11px] font-semibold text-slate-400">
                                    Asset Type
                                  </label>
                                  <select
                                    value={slab.asset || "USDT"}
                                    onChange={(e) => handleSlabChange("sells", sIdx, "asset", e.target.value)}
                                    className="w-full h-10 bg-slate-900 border border-slate-800 rounded-xl px-3 text-xs text-white font-semibold outline-none focus:border-emerald-500 cursor-pointer"
                                  >
                                    <option value="USDT">USDT (TRC20 &amp; BEP20)</option>
                                    <option value="INR">INR (₹)</option>
                                    <option value="ANY">ANY Currency</option>
                                  </select>
                                </div>

                                <div className="space-y-1">
                                  <label className="text-[11px] font-semibold text-slate-400">
                                    Trigger Condition
                                  </label>
                                  <select
                                    value={
                                      slab.appliesTo === "first_only" || slab.appliesTo === "first_deposit"
                                        ? "first_only"
                                        : "all"
                                    }
                                    onChange={(e) => handleSlabChange("sells", sIdx, "appliesTo", e.target.value)}
                                    className="w-full h-10 bg-slate-900 border border-slate-800 rounded-xl px-3 text-xs text-white font-semibold outline-none focus:border-emerald-500 cursor-pointer"
                                  >
                                    <option value="all">Every Qualifying Sell Order</option>
                                    <option value="first_only">First Sell Order Only (1st time)</option>
                                  </select>
                                </div>
                              </div>

                              <div className="space-y-2 pt-2 border-t border-slate-800/60">
                                <div className="flex items-center justify-between">
                                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                                    Commission Rewards per Sponsor Level (in ₹ INR):
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => handleAddSlabRewardLevel("sells", sIdx)}
                                    className="text-[10.5px] font-semibold text-emerald-400 hover:underline flex items-center space-x-1 cursor-pointer"
                                  >
                                    <Plus className="w-3 h-3" />
                                    <span>Add Level Reward</span>
                                  </button>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                                  {(slab.levelRewards || []).map((reward) => (
                                    <div
                                      key={reward.level}
                                      className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 space-y-1 relative group"
                                    >
                                      <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-bold text-emerald-400 uppercase">
                                          Level {reward.level}
                                        </span>
                                        {(slab.levelRewards || []).length > 1 && (
                                          <button
                                            type="button"
                                            onClick={() => handleRemoveSlabRewardLevel("sells", sIdx, reward.level)}
                                            className="text-slate-500 hover:text-rose-400 text-[10px]"
                                            title="Remove this level from slab"
                                          >
                                            &times;
                                          </button>
                                        )}
                                      </div>
                                      <div className="relative flex items-center">
                                        <span className="absolute left-2.5 text-xs font-bold text-emerald-400">₹</span>
                                        <input
                                          type="number"
                                          min="0"
                                          step="any"
                                          value={reward.amountInINR}
                                          onChange={(e) =>
                                            handleSlabRewardChange("sells", sIdx, reward.level, parseFloat(e.target.value) || 0)
                                          }
                                          className="w-full h-8 bg-slate-950 border border-slate-800 rounded-lg pl-6 pr-2 text-xs text-white font-mono font-bold outline-none focus:border-emerald-500"
                                        />
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Sell Standard Level Commissions */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-md">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                        <div className="flex items-center space-x-2">
                          <Award className="w-4 h-4 text-emerald-400" />
                          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                            Standard Sell Level Commissions (Base Rates)
                          </h3>
                          <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full font-mono">
                            {refSellLevels.length} {refSellLevels.length === 1 ? "Level" : "Levels"}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddRefLevel("sells")}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-all flex items-center space-x-1.5 self-start cursor-pointer border border-slate-700"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Level</span>
                        </button>
                      </div>

                      <p className="text-[11px] text-slate-400">
                        Baseline rates applied when users sell USDT for INR. Set each level to either a <strong>Fixed INR Amount (₹)</strong> or a <strong>Percentage (%)</strong> of the sold INR value.
                      </p>

                      <div className="space-y-3">
                        {refSellLevels.map((lvl, lIdx) => (
                          <div
                            key={lIdx}
                            className="bg-slate-950 border border-slate-800/90 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="flex items-center space-x-3">
                              <span className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 font-extrabold text-xs flex items-center justify-center font-mono">
                                L{lvl.level}
                              </span>
                              <div>
                                <span className="text-xs font-bold text-white block">
                                  Level {lvl.level} Sponsor
                                </span>
                                <span className="text-[10px] text-slate-400">
                                  {lvl.level === 1 ? "Direct Referrer (Introducer)" : `${lvl.level}th generation upline sponsor`}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center space-x-3">
                              <div className="w-36">
                                <select
                                  value={lvl.type || "percentage"}
                                  onChange={(e) => handleRefLevelChange("sells", lIdx, "type", e.target.value)}
                                  className="w-full h-9 bg-slate-900 border border-slate-800 rounded-lg px-2.5 text-xs text-white font-semibold outline-none focus:border-emerald-500 cursor-pointer"
                                >
                                  <option value="percentage">Percentage (%)</option>
                                  <option value="fixed">Fixed INR (₹)</option>
                                </select>
                              </div>

                              <div className="relative flex items-center w-32">
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  value={lvl.amount}
                                  onChange={(e) =>
                                    handleRefLevelChange("sells", lIdx, "amount", parseFloat(e.target.value) || 0)
                                  }
                                  className="w-full h-9 bg-slate-900 border border-slate-800 rounded-lg pl-3 pr-8 text-xs text-white font-mono font-bold outline-none focus:border-emerald-500"
                                />
                                <span className="absolute right-2.5 text-xs font-bold text-slate-400">
                                  {lvl.type === "fixed" ? "₹" : "%"}
                                </span>
                              </div>

                              {refSellLevels.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveRefLevel("sells", lIdx)}
                                  className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                                  title="Delete this level"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* GLOBAL SAVE BUTTON */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={savingReferralSettings}
                    className="w-full h-12 rounded-xl bg-gradient-to-r from-[#3CB3FA] via-[#31A9F6] to-[#2099F3] text-white font-bold text-sm shadow-md hover:opacity-95 transition-all cursor-pointer flex items-center justify-center space-x-2"
                  >
                    {savingReferralSettings ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Saving Settings to MongoDB...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 stroke-[3]" />
                        <span>Save All Referral &amp; Commission Settings</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ADMIN ACCOUNT & SECURITY SETTINGS TAB */}
          {activeTab === "settings" && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-white flex items-center space-x-2">
                    <Shield className="w-5 h-5 text-[#31A9F6]" />
                    <span>Admin Account & Login Security Settings</span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Update your admin login ID, display name, and password. Requires current password verification for security.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveAdminSettings} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 max-w-xl shadow-md">
                {/* Admin Display Name */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Admin Display Name</label>
                  <div className="relative flex items-center">
                    <UserCheck className="absolute left-3.5 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Super Admin"
                      value={settingsName}
                      onChange={(e) => setSettingsName(e.target.value)}
                      className="w-full h-11 bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 text-xs text-white font-semibold outline-none focus:border-[#31A9F6]"
                    />
                  </div>
                </div>

                {/* Admin ID / Login Username */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Admin Login ID (Username)</label>
                  <div className="relative flex items-center">
                    <Shield className="absolute left-3.5 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. admin"
                      value={settingsNewAdminId}
                      onChange={(e) => setSettingsNewAdminId(e.target.value)}
                      className="w-full h-11 bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 text-xs text-white font-mono font-bold outline-none focus:border-[#31A9F6]"
                    />
                  </div>
                </div>

                <div className="border-t border-slate-800/80 pt-4 space-y-4">
                  <h3 className="text-xs font-bold text-[#31A9F6] uppercase tracking-wider">Change Admin Password</h3>

                  {/* Current Password */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Current Password (Required for verification)</label>
                    <div className="relative flex items-center">
                      <Lock className="absolute left-3.5 w-4 h-4 text-slate-500" />
                      <input
                        type={showCurrentPass ? "text" : "password"}
                        required
                        placeholder="Enter your current password"
                        value={settingsCurrentPass}
                        onChange={(e) => setSettingsCurrentPass(e.target.value)}
                        className="w-full h-11 bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-10 text-xs text-white outline-none focus:border-[#31A9F6]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPass(!showCurrentPass)}
                        className="absolute right-3 text-slate-500 hover:text-slate-300 p-1"
                      >
                        {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* New Password */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">New Password (Leave blank to keep unchanged)</label>
                    <div className="relative flex items-center">
                      <Lock className="absolute left-3.5 w-4 h-4 text-slate-500" />
                      <input
                        type={showNewPass ? "text" : "password"}
                        placeholder="Enter new password (min. 6 chars)"
                        value={settingsNewPass}
                        onChange={(e) => setSettingsNewPass(e.target.value)}
                        className="w-full h-11 bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-10 text-xs text-white outline-none focus:border-[#31A9F6]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPass(!showNewPass)}
                        className="absolute right-3 text-slate-500 hover:text-slate-300 p-1"
                      >
                        {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm New Password */}
                  {settingsNewPass && (
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">Confirm New Password</label>
                      <div className="relative flex items-center">
                        <Lock className="absolute left-3.5 w-4 h-4 text-slate-500" />
                        <input
                          type={showNewPass ? "text" : "password"}
                          required={!!settingsNewPass}
                          placeholder="Re-enter new password"
                          value={settingsConfirmPass}
                          onChange={(e) => setSettingsConfirmPass(e.target.value)}
                          className="w-full h-11 bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 text-xs text-white outline-none focus:border-[#31A9F6]"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {adminSettingsAlert && (
                  <div
                    className={`p-3.5 rounded-xl text-xs font-semibold text-center border animate-in fade-in duration-200 ${
                      adminSettingsAlert.type === "success"
                        ? "bg-emerald-950 border-emerald-800 text-emerald-300"
                        : "bg-rose-950 border-rose-800 text-rose-300"
                    }`}
                  >
                    {adminSettingsAlert.msg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingAdminSettings}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-[#3CB3FA] via-[#31A9F6] to-[#2099F3] text-white font-bold text-sm shadow-md hover:opacity-95 cursor-pointer"
                >
                  {savingAdminSettings ? "Updating Credentials in MongoDB..." : "Save Admin Credentials & Password"}
                </button>
              </form>
            </div>
          )}

          {/* USERS MANAGEMENT TAB */}
          {activeTab === "users" && (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* Header & Quick Action */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-white flex items-center space-x-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#31A9F6]/10 border border-[#31A9F6]/30 flex items-center justify-center text-[#31A9F6]">
                      <Users className="w-5 h-5" />
                    </div>
                    <span>Users Management</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Manage registered users, inspect wallets, adjust balances, and enforce account access controls (block & delete).
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedUserForBalance(users[0] || null);
                      setBalanceModalOpen(true);
                    }}
                    className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#31A9F6]/10 hover:bg-[#31A9F6]/20 border border-[#31A9F6]/40 text-[#31A9F6] font-semibold text-xs transition-all cursor-pointer shadow-sm"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Adjust Balance</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fetchData(true)}
                    disabled={refreshing}
                    className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
                    title="Refresh users"
                  >
                    <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin text-[#31A9F6]" : ""}`} />
                  </button>
                </div>
              </div>

              {/* 5 KPI SUMMARY STAT CARDS */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                {/* Total Users */}
                <div className="bg-slate-900/90 border border-slate-800/90 rounded-2xl p-4 shadow-md hover:border-[#31A9F6]/40 transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Users</span>
                    <div className="w-7 h-7 rounded-lg bg-[#31A9F6]/10 text-[#31A9F6] flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between">
                    <span className="text-2xl font-black text-white">{totalUsersCount}</span>
                    <span className="text-[10px] font-bold text-slate-500">Registered</span>
                  </div>
                </div>

                {/* Active Users */}
                <div
                  onClick={() => setUserStatusFilter(userStatusFilter === "active" ? "all" : "active")}
                  className={`bg-slate-900/90 border rounded-2xl p-4 shadow-md transition-all cursor-pointer ${
                    userStatusFilter === "active" ? "border-emerald-500 bg-emerald-950/20" : "border-slate-800/90 hover:border-emerald-500/40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Active</span>
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between">
                    <span className="text-2xl font-black text-emerald-400">{activeUsersCount}</span>
                    <span className="text-[10px] font-bold text-emerald-500/80">Operational</span>
                  </div>
                </div>

                {/* Blocked Users */}
                <div
                  onClick={() => setUserStatusFilter(userStatusFilter === "blocked" ? "all" : "blocked")}
                  className={`bg-slate-900/90 border rounded-2xl p-4 shadow-md transition-all cursor-pointer ${
                    userStatusFilter === "blocked" ? "border-rose-500 bg-rose-950/20" : "border-slate-800/90 hover:border-rose-500/40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Blocked</span>
                    <div className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center">
                      <Ban className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between">
                    <span className="text-2xl font-black text-rose-400">{blockedUsersCount}</span>
                    <span className="text-[10px] font-bold text-rose-400/80">Restricted</span>
                  </div>
                </div>

                {/* User INR Holdings */}
                <div className="bg-slate-900/90 border border-slate-800/90 rounded-2xl p-4 shadow-md hover:border-[#31A9F6]/40 transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">INR Holding</span>
                    <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold text-xs">
                      ₹
                    </div>
                  </div>
                  <div className="mt-2.5">
                    <span className="text-lg sm:text-xl font-extrabold text-white truncate block">
                      ₹{totalUserInr.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* User USDT Holdings */}
                <div className="bg-slate-900/90 border border-slate-800/90 rounded-2xl p-4 shadow-md hover:border-amber-500/40 transition-all col-span-2 sm:col-span-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">USDT Holding</span>
                    <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold text-xs">
                      ₮
                    </div>
                  </div>
                  <div className="mt-2.5">
                    <span className="text-lg sm:text-xl font-extrabold text-amber-400 truncate block">
                      ${totalUserUsdt.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* SEARCH & STATUS FILTER TOOLBAR */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-3">
                {/* Status Tabs */}
                <div className="flex items-center space-x-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800/80 w-fit">
                  <button
                    type="button"
                    onClick={() => setUserStatusFilter("all")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      userStatusFilter === "all"
                        ? "bg-[#31A9F6] text-white shadow-sm"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    All Users ({totalUsersCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setUserStatusFilter("active")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      userStatusFilter === "active"
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "text-slate-400 hover:text-emerald-400"
                    }`}
                  >
                    Active ({activeUsersCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setUserStatusFilter("blocked")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      userStatusFilter === "blocked"
                        ? "bg-rose-600 text-white shadow-sm"
                        : "text-slate-400 hover:text-rose-400"
                    }`}
                  >
                    Blocked ({blockedUsersCount})
                  </button>
                </div>

                {/* Search query box */}
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    placeholder="Search by Name, User ID, Phone, or Email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full h-10 bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-9 text-xs text-white placeholder-slate-500 outline-none focus:border-[#31A9F6] transition-all"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm("")}
                      className="absolute right-3 top-3 text-slate-500 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="text-xs text-slate-400 font-medium whitespace-nowrap">
                  Showing <span className="font-bold text-white">{filteredUsers.length}</span> of {users.length} accounts
                </div>
              </div>

              {/* DESKTOP USERS TABLE */}
              <div className="hidden md:block bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-300">
                    <thead className="bg-slate-950/80 text-[11px] uppercase font-bold text-slate-400 border-b border-slate-800 tracking-wider">
                      <tr>
                        <th className="px-4 py-3.5">User Identity</th>
                        <th className="px-4 py-3.5">Contact</th>
                        <th className="px-4 py-3.5">Balances (INR / USDT)</th>
                        <th className="px-4 py-3.5">Account Status</th>
                        <th className="px-4 py-3.5">Registered</th>
                        <th className="px-4 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-12 text-center text-slate-500 text-xs">
                            <Users className="w-8 h-8 mx-auto mb-2 text-slate-600 opacity-50" />
                            No matching users found for this filter.
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((u) => (
                          <tr key={u._id} className="hover:bg-slate-800/30 transition-colors">
                            {/* User Identity */}
                            <td className="px-4 py-3.5">
                              <div className="flex items-center space-x-3">
                                <div
                                  className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shadow-sm shrink-0 ${
                                    u.isBlocked
                                      ? "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                                      : "bg-[#31A9F6]/10 text-[#31A9F6] border border-[#31A9F6]/30"
                                  }`}
                                >
                                  {u.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                  <div className="font-bold text-white text-xs flex items-center space-x-1.5">
                                    <span className="truncate max-w-[140px]">{u.name}</span>
                                    {u.referralId && (
                                      <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-mono">
                                        Ref: {u.referralId}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center space-x-1 mt-0.5">
                                    <span className="text-[11px] font-mono text-[#31A9F6] font-bold">{u.userId}</span>
                                    <button
                                      type="button"
                                      onClick={() => handleCopy(u.userId, `id-${u.userId}`)}
                                      className="text-slate-500 hover:text-white transition-colors cursor-pointer"
                                      title="Copy User ID"
                                    >
                                      {copiedId === `id-${u.userId}` ? (
                                        <Check className="w-3 h-3 text-emerald-400" />
                                      ) : (
                                        <Copy className="w-3 h-3" />
                                      )}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Contact */}
                            <td className="px-4 py-3.5 text-xs">
                              <div className="flex flex-col">
                                <div className="flex items-center space-x-1 text-slate-200 font-mono">
                                  <span>{u.mobileNumber}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleCopy(u.mobileNumber, `phone-${u.userId}`)}
                                    className="text-slate-500 hover:text-white cursor-pointer"
                                    title="Copy Phone"
                                  >
                                    {copiedId === `phone-${u.userId}` ? (
                                      <Check className="w-3 h-3 text-emerald-400" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                  </button>
                                </div>
                                <span className="text-[11px] text-slate-400 truncate max-w-[150px]">
                                  {u.email || "No email"}
                                </span>
                              </div>
                            </td>

                            {/* Balances */}
                            <td className="px-4 py-3.5 text-xs">
                              <div className="flex flex-col">
                                <span className="font-extrabold text-white text-xs">
                                  ₹{(u.wallet?.inrBalance || 0).toLocaleString()}
                                </span>
                                <div className="flex items-center space-x-2 text-[10px] font-mono mt-0.5">
                                  <span className="text-emerald-400">TRC: ${(u.wallet?.usdtTrc20Balance || 0).toLocaleString()}</span>
                                  <span className="text-slate-500">•</span>
                                  <span className="text-amber-400">BEP: ${(u.wallet?.usdtBep20Balance || 0).toLocaleString()}</span>
                                </div>
                              </div>
                            </td>

                            {/* Status */}
                            <td className="px-4 py-3.5">
                              {u.isBlocked ? (
                                <div className="flex flex-col items-start space-y-0.5">
                                  <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-rose-950/80 border border-rose-800 text-rose-300 text-[10px] font-extrabold uppercase tracking-wide">
                                    <Ban className="w-3 h-3 text-rose-400" />
                                    <span>Blocked</span>
                                  </span>
                                  {u.blockReason && (
                                    <span className="text-[10px] text-rose-400/70 truncate max-w-[130px]" title={u.blockReason}>
                                      {u.blockReason}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wide">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                                  <span>Active</span>
                                </span>
                              )}
                            </td>

                            {/* Joined */}
                            <td className="px-4 py-3.5 text-xs text-slate-400">
                              {new Date(u.createdAt).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </td>

                            {/* Actions */}
                            <td className="px-4 py-3.5 text-right">
                              <div className="flex items-center justify-end space-x-2">
                                {/* View User Details */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedUserDetails(u);
                                    setActiveTab("userDetails" as any);
                                  }}
                                  className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-[#31A9F6]/10 text-[#31A9F6] hover:bg-[#31A9F6]/20 border border-[#31A9F6]/30 text-xs font-semibold transition-all cursor-pointer shadow-sm"
                                  title="View Profile & Transactions"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Details</span>
                                </button>

                                {/* Block or Unblock */}
                                {u.isBlocked ? (
                                  <button
                                    type="button"
                                    onClick={() => openUserActionModal(u, "unblock")}
                                    className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30 text-xs font-semibold transition-all cursor-pointer"
                                    title="Unblock User"
                                  >
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                    <span>Unblock</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => openUserActionModal(u, "block")}
                                    className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 border border-amber-500/30 text-xs font-semibold transition-all cursor-pointer"
                                    title="Block User"
                                  >
                                    <Ban className="w-3.5 h-3.5" />
                                    <span>Block</span>
                                  </button>
                                )}

                                {/* Delete User */}
                                <button
                                  type="button"
                                  onClick={() => openUserActionModal(u, "delete")}
                                  className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-semibold transition-all cursor-pointer"
                                  title="Delete User Permanently"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* MOBILE RESPONSIVE USERS CARD VIEW */}
              <div className="md:hidden space-y-3">
                {filteredUsers.length === 0 ? (
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-500 text-xs">
                    No matching users found.
                  </div>
                ) : (
                  filteredUsers.map((u) => (
                    <div
                      key={u._id}
                      className={`bg-slate-900/90 border rounded-2xl p-4 shadow-md space-y-3 transition-all ${
                        u.isBlocked ? "border-rose-800/80 bg-rose-950/10" : "border-slate-800"
                      }`}
                    >
                      {/* Top Row: User Avatar, Name, Status */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                              u.isBlocked
                                ? "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                                : "bg-[#31A9F6]/10 text-[#31A9F6] border border-[#31A9F6]/30"
                            }`}
                          >
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-white text-sm">{u.name}</div>
                            <div className="flex items-center space-x-1">
                              <span className="text-xs font-mono text-[#31A9F6] font-bold">{u.userId}</span>
                              <button
                                type="button"
                                onClick={() => handleCopy(u.userId, `mid-${u.userId}`)}
                                className="text-slate-500 hover:text-white"
                              >
                                {copiedId === `mid-${u.userId}` ? (
                                  <Check className="w-3 h-3 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>

                        {u.isBlocked ? (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-rose-950 border border-rose-800 text-rose-300 text-[10px] font-extrabold uppercase">
                            <Ban className="w-3 h-3 text-rose-400" />
                            <span>Blocked</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-emerald-950 border border-emerald-800 text-emerald-300 text-[10px] font-extrabold uppercase">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            <span>Active</span>
                          </span>
                        )}
                      </div>

                      {/* Balances summary */}
                      <div className="grid grid-cols-2 gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800/80 text-xs">
                        <div>
                          <span className="text-[10px] text-slate-500 uppercase font-bold block">INR Balance</span>
                          <span className="font-extrabold text-white text-sm">₹{(u.wallet?.inrBalance || 0).toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 uppercase font-bold block">USDT Holdings</span>
                          <span className="font-extrabold text-emerald-400 text-sm">
                            ${((u.wallet?.usdtTrc20Balance || 0) + (u.wallet?.usdtBep20Balance || 0)).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Contact & Meta */}
                      <div className="flex justify-between text-xs text-slate-400 pt-1">
                        <span>Phone: <span className="font-mono text-slate-200">{u.mobileNumber}</span></span>
                        <span>Joined: {new Date(u.createdAt).toLocaleDateString()}</span>
                      </div>

                      {/* Action buttons on Mobile */}
                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedUserDetails(u);
                            setActiveTab("userDetails" as any);
                          }}
                          className="flex items-center justify-center space-x-1 py-2 rounded-xl bg-[#31A9F6]/10 text-[#31A9F6] border border-[#31A9F6]/30 text-xs font-bold"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>

                        {u.isBlocked ? (
                          <button
                            type="button"
                            onClick={() => openUserActionModal(u, "unblock")}
                            className="flex items-center justify-center space-x-1 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Unblock</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openUserActionModal(u, "block")}
                            className="flex items-center justify-center space-x-1 py-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-bold"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            <span>Block</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => openUserActionModal(u, "delete")}
                          className="flex items-center justify-center space-x-1 py-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/30 text-xs font-bold"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* DEPOSITS & APPROVALS TAB */}
          {activeTab === "deposits" && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-white flex items-center space-x-2">
                    <ArrowDownCircle className="w-5 h-5 text-emerald-400" />
                    <span>Deposits & Approvals</span>
                  </h2>
                  <p className="text-xs text-slate-400">Review and approve user deposit requests.</p>
                </div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-300">
                    <thead className="bg-slate-950/50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-800">
                      <tr>
                        <th className="px-4 py-3">User & Ref</th>
                        <th className="px-4 py-3">Asset</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {filteredTransactions.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-8 text-center text-slate-500 text-xs">No deposits found.</td>
                        </tr>
                      ) : (
                        filteredTransactions.map((t) => (
                          <tr key={t._id} className="hover:bg-slate-800/40 transition-colors">
                            <td className="px-4 py-3">
                              <div className="font-bold text-[#31A9F6] text-xs">{t.userId}</div>
                              <div className="text-[10px] text-slate-500 font-mono truncate max-w-[120px]">{t.referenceId}</div>
                            </td>
                            <td className="px-4 py-3 text-xs font-bold">{t.asset}</td>
                            <td className="px-4 py-3 text-xs font-bold text-white">{t.amount}</td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                t.status === "pending" ? "bg-amber-500/10 text-amber-400 border border-amber-500/30" :
                                t.status === "completed" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" :
                                "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                              }`}>
                                {t.status.toUpperCase()}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center space-x-2">
                                <button onClick={() => { setSelectedTxn(t); setViewModalOpen(true); }} className="p-1.5 rounded-lg bg-[#31A9F6]/10 text-[#31A9F6] hover:bg-[#31A9F6]/20 border border-[#31A9F6]/30 transition-colors" title="View Details">
                                  <Eye className="w-4 h-4" />
                                </button>
                                {t.status === "pending" && (
                                  <>
                                    <button onClick={() => { setSelectedTxn(t); setTxnActionType("approve"); setActionModalOpen(true); }} className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30 transition-colors" title="Approve">
                                      <CheckCircle2 className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => { setSelectedTxn(t); setTxnActionType("reject"); setActionModalOpen(true); }} className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/30 transition-colors" title="Reject">
                                      <XCircle className="w-4 h-4" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* WITHDRAWALS & APPROVALS TAB */}
          {activeTab === "withdrawals" && (
             <div className="space-y-6 animate-in fade-in duration-300">
               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                 <div>
                   <h2 className="text-base sm:text-lg font-bold text-white flex items-center space-x-2">
                     <ArrowUpCircle className="w-5 h-5 text-purple-400" />
                     <span>Withdrawals & Approvals</span>
                   </h2>
                   <p className="text-xs text-slate-400">Review and approve user withdrawal requests.</p>
                 </div>
               </div>
               <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md">
                 <div className="overflow-x-auto">
                   <table className="w-full text-left text-sm text-slate-300">
                     <thead className="bg-slate-950/50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-800">
                       <tr>
                         <th className="px-4 py-3">User & Ref</th>
                         <th className="px-4 py-3">Asset</th>
                         <th className="px-4 py-3">Amount</th>
                         <th className="px-4 py-3">Address</th>
                         <th className="px-4 py-3">Status</th>
                         <th className="px-4 py-3">Action</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-800">
                       {filteredTransactions.length === 0 ? (
                         <tr>
                           <td colSpan={6} className="px-4 py-8 text-center text-slate-500 text-xs">No withdrawals found.</td>
                         </tr>
                       ) : (
                         filteredTransactions.map((t) => (
                           <tr key={t._id} className="hover:bg-slate-800/40 transition-colors">
                             <td className="px-4 py-3">
                               <div className="font-bold text-[#31A9F6] text-xs">{t.userId}</div>
                               <div className="text-[10px] text-slate-500 font-mono truncate max-w-[120px]">{t.referenceId}</div>
                             </td>
                             <td className="px-4 py-3 text-xs font-bold">{t.asset}</td>
                             <td className="px-4 py-3 text-xs font-bold text-white">{t.amount}</td>
                             <td className="px-4 py-3 text-[10px] font-mono text-slate-400 truncate max-w-[120px]" title={t.address}>{t.address || "-"}</td>
                             <td className="px-4 py-3">
                               <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                 t.status === "pending" ? "bg-amber-500/10 text-amber-400 border border-amber-500/30" :
                                 t.status === "completed" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" :
                                 "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                               }`}>
                                 {t.status.toUpperCase()}
                               </span>
                             </td>
                             <td className="px-4 py-3">
                               <div className="flex items-center space-x-2">
                                 <button onClick={() => { setSelectedTxn(t); setViewModalOpen(true); }} className="p-1.5 rounded-lg bg-[#31A9F6]/10 text-[#31A9F6] hover:bg-[#31A9F6]/20 border border-[#31A9F6]/30 transition-colors" title="View Details">
                                   <Eye className="w-4 h-4" />
                                 </button>
                                 {t.status === "pending" && (
                                   <>
                                      <button onClick={() => { setSelectedTxn(t); setTxnActionType("approve"); setActionModalOpen(true); }} className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30 transition-colors" title="Approve">
                                       <CheckCircle2 className="w-4 h-4" />
                                      </button>
                                      <button onClick={() => { setSelectedTxn(t); setTxnActionType("reject"); setActionModalOpen(true); }} className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/30 transition-colors" title="Reject">
                                       <XCircle className="w-4 h-4" />
                                      </button>
                                   </>
                                 )}
                               </div>
                             </td>
                           </tr>
                         ))
                       )}
                     </tbody>
                   </table>
                 </div>
               </div>
             </div>
          )}

          {/* TRANSFERS TAB */}
          {activeTab === "transfers" && (
             <div className="space-y-6 animate-in fade-in duration-300">
               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                 <div>
                   <h2 className="text-base sm:text-lg font-bold text-white flex items-center space-x-2">
                     <ArrowUpCircle className="w-5 h-5 text-blue-400" />
                     <span>USDT Transfers & Approvals</span>
                   </h2>
                   <p className="text-xs text-slate-400">Review and approve user USDT transfer requests.</p>
                 </div>
               </div>
               <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md">
                 <div className="overflow-x-auto">
                   <table className="w-full text-left text-sm text-slate-300">
                     <thead className="bg-slate-950/50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-800">
                       <tr>
                         <th className="px-4 py-3">User & Ref</th>
                         <th className="px-4 py-3">Asset</th>
                         <th className="px-4 py-3">Amount</th>
                         <th className="px-4 py-3">Address</th>
                         <th className="px-4 py-3">Status</th>
                         <th className="px-4 py-3">Action</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-800">
                       {filteredTransactions.length === 0 ? (
                         <tr>
                           <td colSpan={6} className="px-4 py-8 text-center text-slate-500 text-xs">No transfers found.</td>
                         </tr>
                       ) : (
                         filteredTransactions.map((t) => (
                           <tr key={t._id} className="hover:bg-slate-800/40 transition-colors">
                             <td className="px-4 py-3">
                               <div className="font-bold text-[#31A9F6] text-xs">{t.userId}</div>
                               <div className="font-mono text-[10px] text-slate-500">{t.referenceId}</div>
                             </td>
                             <td className="px-4 py-3 font-bold uppercase text-xs">{t.asset}</td>
                             <td className="px-4 py-3 font-extrabold text-emerald-400 text-xs">{t.amount}</td>
                             <td className="px-4 py-3">
                               <div className="font-mono text-[10px] bg-slate-950/50 p-1.5 rounded border border-slate-800 text-slate-400 break-all max-w-[150px]">
                                 {t.address || "N/A"}
                               </div>
                             </td>
                             <td className="px-4 py-3">
                               <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                 t.status === "pending" ? "bg-amber-500/10 text-amber-400 border border-amber-500/30" :
                                 t.status === "completed" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" :
                                 "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                               }`}>
                                 {t.status.toUpperCase()}
                               </span>
                             </td>
                             <td className="px-4 py-3">
                               <div className="flex items-center space-x-2">
                                 <button onClick={() => { setSelectedTxn(t); setViewModalOpen(true); }} className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors" title="View Details">
                                   <Eye className="w-4 h-4" />
                                 </button>
                                 {t.status === "pending" && (
                                   <>
                                      <button onClick={() => { setSelectedTxn(t); setTxnActionType("approve"); setActionModalOpen(true); }} className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30 transition-colors" title="Approve">
                                       <CheckCircle2 className="w-4 h-4" />
                                      </button>
                                      <button onClick={() => { setSelectedTxn(t); setTxnActionType("reject"); setActionModalOpen(true); }} className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/30 transition-colors" title="Reject">
                                       <XCircle className="w-4 h-4" />
                                      </button>
                                   </>
                                 )}
                               </div>
                             </td>
                           </tr>
                         ))
                       )}
                     </tbody>
                   </table>
                 </div>
               </div>
             </div>
          )}

{/* USER FULL DETAILS PAGE */}
          {activeTab === "userDetails" && selectedUserDetails && (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* Top Navigation & Action Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab("users")}
                    className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shadow-sm"
                    title="Back to Users"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                  </button>
                  <div>
                    <div className="flex items-center space-x-2 text-xs text-slate-400 mb-0.5">
                      <button type="button" onClick={() => setActiveTab("users")} className="hover:text-[#31A9F6] cursor-pointer">Users Directory</button>
                      <span>/</span>
                      <span className="text-slate-300 font-mono">{selectedUserDetails.userId}</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black text-white flex items-center flex-wrap gap-2.5">
                      <span>{selectedUserDetails.name}</span>
                      {selectedUserDetails.isBlocked ? (
                        <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-rose-950/90 border border-rose-800 text-rose-300 text-[11px] font-black uppercase tracking-wider">
                          <Ban className="w-3.5 h-3.5 text-rose-400" />
                          <span>Blocked</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-950/90 border border-emerald-800 text-emerald-300 text-[11px] font-black uppercase tracking-wider">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                          <span>Active</span>
                        </span>
                      )}
                    </h2>
                  </div>
                </div>

                {/* Top Quick Actions */}
                <div className="flex items-center flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedUserForBalance(selectedUserDetails);
                      setBalanceModalOpen(true);
                    }}
                    className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-[#31A9F6]/10 text-[#31A9F6] hover:bg-[#31A9F6]/20 border border-[#31A9F6]/30 text-xs font-bold transition-all cursor-pointer shadow-sm"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Adjust Balance</span>
                  </button>

                  {selectedUserDetails.isBlocked ? (
                    <button
                      type="button"
                      onClick={() => openUserActionModal(selectedUserDetails, "unblock")}
                      className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer shadow-md"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Unblock User</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openUserActionModal(selectedUserDetails, "block")}
                      className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 border border-amber-500/30 text-xs font-bold transition-all cursor-pointer"
                    >
                      <Ban className="w-4 h-4" />
                      <span>Block User</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openUserActionModal(selectedUserDetails, "delete")}
                    className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-bold transition-all cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              {/* BLOCKED STATUS BANNER IF RESTRICTED */}
              {selectedUserDetails.isBlocked && (
                <div className="bg-rose-950/40 border border-rose-800/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl animate-in fade-in">
                  <div className="flex items-start sm:items-center space-x-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0">
                      <Ban className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-sm sm:text-base font-black text-rose-200">
                        Account Access is Currently Suspended
                      </div>
                      <div className="text-xs text-rose-300/80 mt-0.5">
                        {selectedUserDetails.blockReason ? (
                          <span>Reason: <strong className="text-white font-semibold">"{selectedUserDetails.blockReason}"</strong> • </span>
                        ) : null}
                        Blocked on {selectedUserDetails.blockedAt ? new Date(selectedUserDetails.blockedAt).toLocaleString() : "record"}.
                        All logins, sales, deposits, and withdrawals are blocked.
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openUserActionModal(selectedUserDetails, "unblock")}
                    className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer shrink-0"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Restore & Unblock User</span>
                  </button>
                </div>
              )}

              {/* 3-GRID OVERVIEW OF PROFILE, BALANCES & GOVERNANCE */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 1. Profile Information Card */}
                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center space-x-2">
                      <Users className="w-4 h-4 text-[#31A9F6]" />
                      <span>Profile Information</span>
                    </h4>
                    <span className="text-[10px] font-mono text-slate-500">ID: {selectedUserDetails.userId}</span>
                  </div>

                  <div className="space-y-3.5 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Full Legal Name</span>
                      <span className="font-bold text-white text-sm">{selectedUserDetails.name}</span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">User Identifier</span>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-[#31A9F6] bg-[#31A9F6]/10 px-2.5 py-1 rounded-lg font-bold">
                          {selectedUserDetails.userId}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(selectedUserDetails.userId, `det-id-${selectedUserDetails.userId}`)}
                          className="p-1 rounded-md text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer"
                          title="Copy User ID"
                        >
                          {copiedId === `det-id-${selectedUserDetails.userId}` ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Mobile Contact</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-slate-200 font-mono">{selectedUserDetails.mobileNumber}</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(selectedUserDetails.mobileNumber, `det-phone-${selectedUserDetails.userId}`)}
                          className="p-1 rounded-md text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer"
                          title="Copy Phone"
                        >
                          {copiedId === `det-phone-${selectedUserDetails.userId}` ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Email Address</span>
                      <span className="text-slate-300">{selectedUserDetails.email || "No email registered"}</span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Invited By (Referral ID)</span>
                      <span className="text-slate-300 font-mono bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                        {selectedUserDetails.referralId || "Direct Registration (None)"}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Account Registered</span>
                      <span className="text-slate-300">
                        {new Date(selectedUserDetails.createdAt).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. Wallets & Balances Card */}
                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center space-x-2">
                      <Wallet className="w-4 h-4 text-emerald-400" />
                      <span>Wallet Balances</span>
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedUserForBalance(selectedUserDetails);
                        setBalanceModalOpen(true);
                      }}
                      className="text-[11px] font-bold text-[#31A9F6] hover:underline cursor-pointer flex items-center space-x-1"
                    >
                      <PlusCircle className="w-3 h-3" />
                      <span>Adjust</span>
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {/* INR */}
                    <div className="flex justify-between items-center bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">INR Balance</span>
                        <span className="text-xs text-slate-500">Fiat Account</span>
                      </div>
                      <span className="font-black text-white text-lg sm:text-xl">
                        ₹{(selectedUserDetails.wallet?.inrBalance || 0).toLocaleString()}
                      </span>
                    </div>

                    {/* USDT-TRC20 */}
                    <div className="flex justify-between items-center bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                      <div>
                        <span className="text-[10px] text-emerald-400 font-bold uppercase block">USDT (TRC20)</span>
                        <span className="text-xs text-slate-500">Tron Network</span>
                      </div>
                      <span className="font-black text-emerald-400 text-lg sm:text-xl">
                        ${(selectedUserDetails.wallet?.usdtTrc20Balance || 0).toLocaleString()}
                      </span>
                    </div>

                    {/* USDT-BEP20 */}
                    <div className="flex justify-between items-center bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                      <div>
                        <span className="text-[10px] text-amber-400 font-bold uppercase block">USDT (BEP20)</span>
                        <span className="text-xs text-slate-500">BNB Chain</span>
                      </div>
                      <span className="font-black text-amber-400 text-lg sm:text-xl">
                        ${(selectedUserDetails.wallet?.usdtBep20Balance || 0).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Referral Income breakdown */}
                  <div className="pt-2 border-t border-slate-800">
                    <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Referral & Commission Earnings</h5>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="bg-slate-950 p-2 rounded-xl text-center border border-slate-800/80">
                        <span className="block text-[9px] text-slate-500 uppercase font-bold">Level</span>
                        <span className="block text-slate-200 font-extrabold text-xs mt-0.5">
                          ₹{(selectedUserDetails.wallet?.levelIncome || 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="bg-slate-950 p-2 rounded-xl text-center border border-slate-800/80">
                        <span className="block text-[9px] text-slate-500 uppercase font-bold">LTD</span>
                        <span className="block text-slate-200 font-extrabold text-xs mt-0.5">
                          ₹{(selectedUserDetails.wallet?.ltdIncome || 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="bg-purple-500/10 p-2 rounded-xl text-center border border-purple-500/30">
                        <span className="block text-[9px] text-purple-400 uppercase font-bold">Total</span>
                        <span className="block text-purple-300 font-black text-xs mt-0.5">
                          ₹{(selectedUserDetails.wallet?.totalIncome || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. DEDICATED ACCOUNT GOVERNANCE & ACCESS CONTROL CARD */}
                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md flex flex-col justify-between space-y-5">
                  <div>
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                      <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center space-x-2">
                        <Shield className="w-4 h-4 text-[#31A9F6]" />
                        <span>Account Governance</span>
                      </h4>
                      <span className="text-[10px] font-bold text-slate-400">Security Actions</span>
                    </div>

                    <div className="space-y-4">
                      {/* Status Control Action */}
                      <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/90 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white flex items-center space-x-1.5">
                            {selectedUserDetails.isBlocked ? (
                              <Ban className="w-4 h-4 text-rose-400" />
                            ) : (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            )}
                            <span>{selectedUserDetails.isBlocked ? "Account Restricted" : "Account Operational"}</span>
                          </span>
                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded uppercase ${
                            selectedUserDetails.isBlocked ? "bg-rose-950 text-rose-300 border border-rose-800" : "bg-emerald-950 text-emerald-300 border border-emerald-800"
                          }`}>
                            {selectedUserDetails.isBlocked ? "Blocked" : "Active"}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          {selectedUserDetails.isBlocked
                            ? "This user is restricted from signing in, trading, and making withdrawals."
                            : "User has standard access to deposits, transfers, withdrawals, and selling."}
                        </p>

                        {selectedUserDetails.isBlocked ? (
                          <button
                            type="button"
                            onClick={() => openUserActionModal(selectedUserDetails, "unblock")}
                            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center space-x-1.5"
                          >
                            <ShieldCheck className="w-4 h-4" />
                            <span>Unblock & Restore Access</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openUserActionModal(selectedUserDetails, "block")}
                            className="w-full py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-bold text-xs transition-all cursor-pointer flex items-center justify-center space-x-1.5"
                          >
                            <Ban className="w-4 h-4" />
                            <span>Block User Access</span>
                          </button>
                        )}
                      </div>

                      {/* Adjust Balance Action */}
                      <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/90 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white flex items-center space-x-1.5">
                            <PlusCircle className="w-4 h-4 text-[#31A9F6]" />
                            <span>Manual Balance Adjustment</span>
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          Directly credit or debit INR, USDT-TRC20, or USDT-BEP20 balances for this user.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedUserForBalance(selectedUserDetails);
                            setBalanceModalOpen(true);
                          }}
                          className="w-full py-2.5 rounded-xl bg-[#31A9F6]/10 hover:bg-[#31A9F6]/20 border border-[#31A9F6]/30 text-[#31A9F6] font-bold text-xs transition-all cursor-pointer flex items-center justify-center space-x-1.5"
                        >
                          <PlusCircle className="w-4 h-4" />
                          <span>Adjust Wallet Balance</span>
                        </button>
                      </div>

                      {/* Danger Zone: Permanent Delete */}
                      <div className="p-3.5 rounded-xl bg-rose-950/20 border border-rose-900/60 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-rose-300 flex items-center space-x-1.5">
                            <Trash2 className="w-4 h-4 text-rose-400" />
                            <span>Danger Zone: Permanent Delete</span>
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          Irreversibly erase this user along with their wallets, transaction logs, and bank accounts.
                        </p>
                        <button
                          type="button"
                          onClick={() => openUserActionModal(selectedUserDetails, "delete")}
                          className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center space-x-1.5"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Delete User Account</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* USER TRANSACTION HISTORY TABLE */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-md overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-slate-200 text-sm font-black uppercase tracking-wider flex items-center space-x-2">
                      <History className="w-4 h-4 text-[#31A9F6]" />
                      <span>Transaction History for {selectedUserDetails.name}</span>
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Filter and review deposits, withdrawals, transfers, and sales for this user.
                    </p>
                  </div>

                  {/* Transaction Type Filters */}
                  <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800/80 text-xs font-bold overflow-x-auto">
                    {["all", "deposit", "withdrawal", "transfer", "sell"].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setUserTxnFilter(type)}
                        className={`px-3 py-1 rounded-lg capitalize transition-all cursor-pointer whitespace-nowrap ${
                          userTxnFilter === type
                            ? "bg-[#31A9F6] text-white shadow-sm"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {type === "all" ? "All Types" : type}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-300">
                    <thead className="bg-slate-950/80 text-[11px] uppercase font-bold text-slate-400 border-b border-slate-800 tracking-wider">
                      <tr>
                        <th className="px-4 py-3.5">Type</th>
                        <th className="px-4 py-3.5">Amount & Asset</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-4 py-3.5">Reference ID</th>
                        <th className="px-4 py-3.5">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {transactions
                        .filter((t) => t.userId === selectedUserDetails.userId)
                        .filter((t) => (userTxnFilter === "all" ? true : t.type === userTxnFilter))
                        .length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-12 text-center text-slate-500 text-xs">
                            <History className="w-8 h-8 mx-auto mb-2 text-slate-600 opacity-50" />
                            No transactions found for this user with the selected filter.
                          </td>
                        </tr>
                      ) : (
                        transactions
                          .filter((t) => t.userId === selectedUserDetails.userId)
                          .filter((t) => (userTxnFilter === "all" ? true : t.type === userTxnFilter))
                          .map((t) => (
                            <tr key={t._id} className="hover:bg-slate-800/30 transition-colors">
                              <td className="px-4 py-3.5 font-bold uppercase text-xs">
                                <div className="flex items-center space-x-2">
                                  {t.type === "deposit" ? (
                                    <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                                      <ArrowDownCircle className="w-4 h-4" />
                                    </div>
                                  ) : t.type === "withdrawal" ? (
                                    <div className="w-7 h-7 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                                      <ArrowUpCircle className="w-4 h-4" />
                                    </div>
                                  ) : (
                                    <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                                      <Activity className="w-4 h-4" />
                                    </div>
                                  )}
                                  <span className="text-white">{t.type}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3.5 font-bold text-white text-xs">
                                {t.amount} {t.asset}
                              </td>
                              <td className="px-4 py-3.5">
                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide border ${
                                  t.status === "pending"
                                    ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                                    : t.status === "completed"
                                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                                    : "bg-rose-500/10 text-rose-400 border-rose-500/30"
                                }`}>
                                  {t.status}
                                </span>
                              </td>
                              <td className="px-4 py-3.5 text-xs font-mono text-slate-300">
                                <div className="flex items-center space-x-1.5">
                                  <span>{t.referenceId}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleCopy(t.referenceId, `tx-${t.referenceId}`)}
                                    className="text-slate-500 hover:text-white cursor-pointer"
                                    title="Copy Ref ID"
                                  >
                                    {copiedId === `tx-${t.referenceId}` ? (
                                      <Check className="w-3 h-3 text-emerald-400" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                  </button>
                                </div>
                              </td>
                              <td className="px-4 py-3.5 text-xs text-slate-400">
                                {new Date(t.createdAt).toLocaleString()}
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}


          {/* ALL TRANSACTIONS TAB */}
          {activeTab === "transactions" && (
             <div className="space-y-6 animate-in fade-in duration-300">
               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                 <div>
                   <h2 className="text-base sm:text-lg font-bold text-white flex items-center space-x-2">
                     <History className="w-5 h-5 text-slate-300" />
                     <span>All Transactions</span>
                   </h2>
                   <p className="text-xs text-slate-400">A complete log of all transactions on the platform.</p>
                 </div>
                 
                 {/* Filters */}
                 <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 p-1 rounded-xl">
                   {["all", "pending", "completed", "rejected"].map((opt) => (
                     <button
                       key={opt}
                       onClick={() => setTxnFilter(opt as any)}
                       className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide transition-all ${
                         txnFilter === opt ? "bg-[#31A9F6] text-white shadow-md" : "text-slate-400 hover:text-white"
                       }`}
                     >
                       {opt}
                     </button>
                   ))}
                 </div>
               </div>
               <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md">
                 <div className="overflow-x-auto">
                   <table className="w-full text-left text-sm text-slate-300">
                     <thead className="bg-slate-950/50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-800">
                       <tr>
                         <th className="px-4 py-3">Type</th>
                         <th className="px-4 py-3">User & Ref</th>
                         <th className="px-4 py-3">Amount</th>
                         <th className="px-4 py-3">Status</th>
                         <th className="px-4 py-3">Date</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-800">
                       {filteredTransactions.length === 0 ? (
                         <tr>
                           <td colSpan={5} className="px-4 py-8 text-center text-slate-500 text-xs">No transactions found.</td>
                         </tr>
                       ) : (
                         filteredTransactions.map((t) => (
                           <tr key={t._id} className="hover:bg-slate-800/40 transition-colors">
                             <td className="px-4 py-3">
                               <div className="flex items-center space-x-2">
                                 {t.type === "deposit" ? <ArrowDownCircle className="w-4 h-4 text-emerald-400"/> : t.type === "withdrawal" ? <ArrowUpCircle className="w-4 h-4 text-purple-400"/> : <Activity className="w-4 h-4 text-[#31A9F6]" />}
                                 <span className="text-xs font-bold uppercase">{t.type}</span>
                               </div>
                             </td>
                             <td className="px-4 py-3">
                               <div className="font-bold text-[#31A9F6] text-xs">{t.userId}</div>
                               <div className="text-[10px] text-slate-500 font-mono truncate max-w-[120px]">{t.referenceId}</div>
                             </td>
                             <td className="px-4 py-3 text-xs font-bold text-white">{t.amount} {t.asset}</td>
                             <td className="px-4 py-3">
                               <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                 t.status === "pending" ? "bg-amber-500/10 text-amber-400 border border-amber-500/30" :
                                 t.status === "completed" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" :
                                 "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                               }`}>
                                 {t.status.toUpperCase()}
                               </span>
                             </td>
                             <td className="px-4 py-3 text-xs text-slate-400">{new Date(t.createdAt).toLocaleDateString()}</td>
                           </tr>
                         ))
                       )}
                     </tbody>
                   </table>
                 </div>
               </div>
             </div>
          )}

          {/* SYSTEM WALLETS TAB */}
          {activeTab === "wallets" && (
             <div className="space-y-6 animate-in fade-in duration-300">
               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                 <div>
                   <h2 className="text-base sm:text-lg font-bold text-white flex items-center space-x-2">
                     <Wallet className="w-5 h-5 text-amber-400" />
                     <span>System Wallets Overview</span>
                   </h2>
                   <p className="text-xs text-slate-400">View aggregate system liquidity across all user accounts.</p>
                 </div>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md hover:border-[#31A9F6]/40 transition-all flex flex-col items-center justify-center space-y-4">
                   <div className="w-16 h-16 rounded-full bg-[#31A9F6]/10 border border-[#31A9F6]/30 flex items-center justify-center text-[#31A9F6]">
                     <span className="text-2xl font-bold">₹</span>
                   </div>
                   <div className="text-center">
                     <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total INR Liability</div>
                     <div className="text-3xl font-extrabold text-white">₹{(stats?.systemBalances?.inr || 0).toLocaleString()}</div>
                   </div>
                 </div>
                 
                 <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md hover:border-emerald-500/40 transition-all flex flex-col items-center justify-center space-y-4">
                   <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                     <span className="text-2xl font-bold">$</span>
                   </div>
                   <div className="text-center">
                     <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total USDT Liability</div>
                     <div className="text-3xl font-extrabold text-white">{(stats?.systemBalances?.usdt || 0).toLocaleString()} USDT</div>
                   </div>
                 </div>
               </div>
             </div>
          )}
        </main>
      </div>

      {/* BALANCE ADJUSTMENT MODAL */}
      {balanceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setBalanceModalOpen(false)}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                <CreditCard className="w-5 h-5 text-[#31A9F6]" />
                <span>Adjust User Wallet Balance</span>
              </h3>
              <button
                type="button"
                onClick={() => setBalanceModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBalanceSubmit} className="space-y-4">
              {/* Select User */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Target User</label>
                <select
                  value={selectedUserForBalance?.userId || ""}
                  onChange={(e) => {
                    const u = users.find((x) => x.userId === e.target.value);
                    setSelectedUserForBalance(u || null);
                  }}
                  className="w-full h-11 bg-slate-950 border border-slate-800 rounded-xl px-3 text-xs text-white outline-none focus:border-[#31A9F6]"
                >
                  {users.map((u) => (
                    <option key={u._id} value={u.userId}>
                      {u.userId} - {u.name} ({u.mobileNumber})
                    </option>
                  ))}
                </select>
              </div>

              {/* Credit or Debit */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setBalanceAction("credit")}
                  className={`py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                    balanceAction === "credit"
                      ? "bg-emerald-600 text-white shadow-md"
                      : "bg-slate-950 text-slate-400 hover:text-white border border-slate-800"
                  }`}
                >
                  + Credit (Add)
                </button>
                <button
                  type="button"
                  onClick={() => setBalanceAction("debit")}
                  className={`py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                    balanceAction === "debit"
                      ? "bg-rose-600 text-white shadow-md"
                      : "bg-slate-950 text-slate-400 hover:text-white border border-slate-800"
                  }`}
                >
                  - Debit (Deduct)
                </button>
              </div>

              {/* Select Asset */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Asset</label>
                <select
                  value={balanceAsset}
                  onChange={(e) => setBalanceAsset(e.target.value as any)}
                  className="w-full h-11 bg-slate-950 border border-slate-800 rounded-xl px-3 text-xs text-white outline-none focus:border-[#31A9F6]"
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USDT-TRC20">USDT-TRC20 ($)</option>
                  <option value="USDT-BEP20">USDT-BEP20 ($)</option>
                  
                  
                </select>
              </div>

              {/* Amount */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Amount</label>
                <input
                  type="number"
                  step="any"
                  placeholder="Enter amount"
                  value={balanceAmount}
                  onChange={(e) => setBalanceAmount(e.target.value)}
                  className="w-full h-11 bg-slate-950 border border-slate-800 rounded-xl px-3 text-sm text-white placeholder-slate-500 outline-none focus:border-[#31A9F6]"
                />
              </div>

              {/* Alert */}
              {balanceAlert && (
                <div
                  className={`p-3 rounded-xl text-xs font-medium text-center ${
                    balanceAlert.type === "success"
                      ? "bg-emerald-950 border border-emerald-800 text-emerald-300"
                      : "bg-rose-950 border border-rose-800 text-rose-300"
                  }`}
                >
                  {balanceAlert.msg}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={balanceSubmitting}
                className="w-full h-11 rounded-xl bg-gradient-to-r from-[#3CB3FA] via-[#31A9F6] to-[#2099F3] text-white font-bold text-sm shadow-md transition-all cursor-pointer"
              >
                {balanceSubmitting ? "Updating Wallet..." : "Confirm Balance Adjustment"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* BLOCK / UNBLOCK / DELETE USER CONFIRMATION MODAL */}
      {userActionModalOpen && selectedUserForAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setUserActionModalOpen(false)}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          <div className="relative w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl z-10 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                {userActionType === "delete" ? (
                  <Trash2 className="w-5 h-5 text-rose-400" />
                ) : userActionType === "block" ? (
                  <Ban className="w-5 h-5 text-amber-400" />
                ) : (
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                )}
                <span>
                  {userActionType === "delete"
                    ? "Delete User"
                    : userActionType === "block"
                    ? "Block User"
                    : "Unblock User"}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setUserActionModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Name:</span>
                <span className="font-bold text-white">{selectedUserForAction.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">User ID:</span>
                <span className="font-bold text-[#31A9F6] font-mono">{selectedUserForAction.userId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Mobile:</span>
                <span className="font-bold text-slate-200">{selectedUserForAction.mobileNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">INR Balance:</span>
                <span className="font-extrabold text-emerald-400">
                  ₹{(selectedUserForAction.wallet?.inrBalance || 0).toLocaleString()}
                </span>
              </div>
            </div>

            {userActionType === "block" && (
              <>
                <div className="p-3 rounded-xl bg-amber-950/50 border border-amber-800 text-amber-300 text-[11px] leading-relaxed">
                  <AlertTriangle className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
                  A blocked user cannot log in, and every deposit, sell, withdrawal, and transfer request is rejected. Their balances and history stay intact.
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Reason (optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Suspicious activity"
                    value={blockReason}
                    onChange={(e) => setBlockReason(e.target.value)}
                    className="w-full h-11 bg-slate-950 border border-slate-800 rounded-xl px-3 text-sm text-white placeholder-slate-500 outline-none focus:border-[#31A9F6]"
                  />
                </div>
              </>
            )}

            {userActionType === "unblock" && (
              <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-800 text-emerald-300 text-[11px] leading-relaxed">
                This user will be able to log in and trade again immediately.
                {selectedUserForAction.blockReason ? (
                  <span className="block mt-1 text-emerald-400/80">
                    Blocked for: {selectedUserForAction.blockReason}
                  </span>
                ) : null}
              </div>
            )}

            {userActionType === "delete" && (
              <>
                <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-800 text-rose-300 text-[11px] leading-relaxed">
                  <AlertTriangle className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
                  This permanently deletes the user along with their wallet, bank accounts, transactions, and income logs. This cannot be undone — block the user instead if you only want to suspend access.
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">
                    Type <span className="font-mono text-rose-400">{selectedUserForAction.userId}</span> to confirm
                  </label>
                  <input
                    type="text"
                    placeholder={selectedUserForAction.userId}
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    className="w-full h-11 bg-slate-950 border border-slate-800 rounded-xl px-3 text-sm text-white placeholder-slate-600 font-mono outline-none focus:border-rose-500"
                  />
                </div>
              </>
            )}

            {userActionAlert && (
              <div
                className={`p-3 rounded-xl text-xs font-medium text-center ${
                  userActionAlert.type === "success"
                    ? "bg-emerald-950 border border-emerald-800 text-emerald-300"
                    : "bg-rose-950 border border-rose-800 text-rose-300"
                }`}
              >
                {userActionAlert.msg}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setUserActionModalOpen(false)}
                disabled={userActionSubmitting}
                className="py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm transition-all cursor-pointer disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleUserActionSubmit}
                disabled={
                  userActionSubmitting ||
                  (userActionType === "delete" && deleteConfirmText.trim() !== selectedUserForAction.userId)
                }
                className={`py-3 rounded-xl text-white font-bold text-sm shadow-md transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  userActionType === "delete"
                    ? "bg-rose-600 hover:bg-rose-500"
                    : userActionType === "block"
                    ? "bg-amber-600 hover:bg-amber-500"
                    : "bg-emerald-600 hover:bg-emerald-500"
                }`}
              >
                {userActionSubmitting
                  ? "Processing..."
                  : userActionType === "delete"
                  ? "Delete Permanently"
                  : userActionType === "block"
                  ? "Block User"
                  : "Unblock User"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TRANSACTION APPROVAL / REJECT CONFIRMATION MODAL */}
      {actionModalOpen && selectedTxn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setActionModalOpen(false)}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          <div className="relative w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl z-10 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                Confirm {txnActionType === "approve" ? "Approval" : "Rejection"}
              </h3>
              <button
                type="button"
                onClick={() => setActionModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">User ID:</span>
                <span className="font-bold text-[#31A9F6]">{selectedTxn.userId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Type & Asset:</span>
                <span className="font-bold text-white uppercase">{selectedTxn.type} ({selectedTxn.asset})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Amount:</span>
                <span className="font-extrabold text-emerald-400">{selectedTxn.amount} {selectedTxn.asset}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Reference:</span>
                <span className="font-mono text-slate-300 truncate max-w-[150px]">{selectedTxn.referenceId}</span>
              </div>
              {(selectedTxn.type === "withdrawal" || selectedTxn.type === "transfer") && selectedTxn.address && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Destination:</span>
                  <span className="font-mono text-slate-300 truncate max-w-[150px]">{selectedTxn.address}</span>
                </div>
              )}
            </div>

            {actionAlert && (
              <div
                className={`p-3 rounded-xl text-xs font-medium text-center ${
                  actionAlert.type === "success"
                    ? "bg-emerald-950 border border-emerald-800 text-emerald-300"
                    : "bg-rose-950 border border-rose-800 text-rose-300"
                }`}
              >
                {actionAlert.msg}
              </div>
            )}

            <div className="flex items-center space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setActionModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleTxnActionSubmit}
                disabled={txnSubmitting}
                className={`flex-1 py-2.5 rounded-xl font-bold text-xs text-white shadow-md cursor-pointer ${
                  txnActionType === "approve"
                    ? "bg-emerald-600 hover:bg-emerald-500"
                    : "bg-rose-600 hover:bg-rose-500"
                }`}
              >
                {txnSubmitting ? "Processing..." : `Confirm ${txnActionType === "approve" ? "Approve" : "Reject"}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TRANSACTION VIEW MODAL */}
      {viewModalOpen && selectedTxn && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div
            onClick={() => setViewModalOpen(false)}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl z-10 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <Eye className="w-5 h-5 text-[#31A9F6]" />
                <span>Transaction Details</span>
              </h3>
              <button
                type="button"
                onClick={() => setViewModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 text-sm">
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">User ID</span>
                <span className="font-bold text-white">{selectedTxn.userId}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Reference ID</span>
                <span className="font-mono text-[#31A9F6] break-all">{selectedTxn.referenceId}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Type & Asset</span>
                <span className="font-bold text-white uppercase">{selectedTxn.type} ({selectedTxn.asset})</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Amount</span>
                <span className="font-extrabold text-emerald-400 text-base">{selectedTxn.amount} {selectedTxn.asset}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Date & Time</span>
                <span className="text-slate-300">{new Date(selectedTxn.createdAt).toLocaleString()}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Status</span>
                <span className="mt-1">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    selectedTxn.status === "pending" ? "bg-amber-500/10 text-amber-400 border border-amber-500/30" :
                    selectedTxn.status === "completed" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" :
                    "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                  }`}>
                    {selectedTxn.status.toUpperCase()}
                  </span>
                </span>
              </div>
              {(selectedTxn.type === "withdrawal" || selectedTxn.type === "deposit" || selectedTxn.type === "transfer") && selectedTxn.address && (
                <div className="flex flex-col pt-2 border-t border-slate-800">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                    {(selectedTxn.type === "withdrawal" || selectedTxn.type === "transfer") ? "Destination Address / Bank Details" : "User Submitted TxID / UTR Ref."}
                  </span>
                  <div className="mt-1 p-3 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 font-mono text-xs break-all relative group">
                    {selectedTxn.address}
                    <button
                      onClick={() => navigator.clipboard.writeText(selectedTxn.address)}
                      className="absolute top-2 right-2 px-2 py-1 rounded-md bg-slate-800 text-slate-300 text-[10px] font-bold hover:text-white hover:bg-slate-700 opacity-0 group-hover:opacity-100 transition-all shadow-sm"
                      title="Copy"
                    >
                      COPY
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setViewModalOpen(false)}
                className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

          </div>
  );
}
