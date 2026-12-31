
import { useEffect, useState } from "react";
import Auth from "./Auth";
import { getTransactions, createTransaction, updateTransaction, removeTransaction } from "./api/transactionApi";
import { getProfile, updateProfile } from "./api/profileApi";
import { changePassword } from "./api/passwordApi";
import { getAccounts, createAccount, deleteAccount } from "./api/accountApi";
import {
  LayoutDashboard,
  Wallet,
  ArrowLeftRight,
  CreditCard,
  ChartNoAxesCombined,
  Settings,
  Headphones,
  Search,
  Bell,
  Sun,
  Moon,
  Menu,
  X,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Clock,
  MoreHorizontal,
  ShoppingBag,
  BriefcaseBusiness,
  Coffee,
  Zap,
  Plus,
  Trash2,
  CalendarDays,
  ArrowUpRight,
  ArrowDownRight,
  ChevronDown,
  FileText,
  CircleDollarSign,
  Eye,
  EyeOff,
  Pencil,
  Landmark,
  CircleHelp,
  BookOpen,
  Mail,
  MessageCircle,
  Send,
  ShieldCheck,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

const initialTransactions = [];

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Transactions", icon: ArrowLeftRight },
  { name: "My Cards", icon: CreditCard },
  { name: "Analytics", icon: ChartNoAxesCombined },
  { name: "Budgets", icon: Wallet },
];

const categories = [
  "Salary",
  "Freelance",
  "Food",
  "Shopping",
  "Transport",
  "Utilities",
  "Entertainment",
  "Housing",
  "Health",
  "Education",
  "Other",
];

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("fintrack_user");
      const savedToken = localStorage.getItem("fintrack_token");
      return savedUser && savedToken ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  // Restore the user's saved theme preference when the app loads.
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem("fintrack_theme") === "dark";
    } catch {
      return false;
    }
  });

  // Save the selected theme so it remains active after a page refresh.
  useEffect(() => {
    try {
      localStorage.setItem("fintrack_theme", darkMode ? "dark" : "light");
    } catch {
      // The app can still work if browser storage is unavailable.
    }
  }, [darkMode]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activePage, setActivePage] = useState("Dashboard");
  const [profileName, setProfileName] = useState(currentUser?.name || "User Account");
  const [profileEmail, setProfileEmail] = useState(currentUser?.email || "user@example.com");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [showPasswords, setShowPasswords] = useState({ current: false, next: false, confirm: false });
  const [transactionAlerts, setTransactionAlerts] = useState(true);
  const [budgetAlerts, setBudgetAlerts] = useState(true);
  const [weeklySummary, setWeeklySummary] = useState(false);
  const [transactions, setTransactions] = useState(initialTransactions);
  const [transactionsLoading, setTransactionsLoading] = useState(true);
  const [transactionSaving, setTransactionSaving] = useState(false);
  const [transactionError, setTransactionError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTransactionId, setEditingTransactionId] = useState(null);
  const [toast, setToast] = useState("");
  const [expandedFaq, setExpandedFaq] = useState(0);
  const [supportForm, setSupportForm] = useState({ name: currentUser?.name || "", email: currentUser?.email || "", topic: "Transactions", message: "" });
  const [errors, setErrors] = useState({});
  const [sortOrder, setSortOrder] = useState("newest");
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [budgets, setBudgets] = useState([
    { id: 1, category: "Housing", limit: 15000 },
    { id: 2, category: "Shopping", limit: 5000 },
    { id: 3, category: "Utilities", limit: 3000 },
    { id: 4, category: "Entertainment", limit: 2000 },
    { id: 5, category: "Food", limit: 4000 },
  ]);
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [budgetForm, setBudgetForm] = useState({ category: "", limit: "" });
  const [budgetError, setBudgetError] = useState("");
  const [accounts, setAccounts] = useState([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [accountSaving, setAccountSaving] = useState(false);
  const [accountDeletingId, setAccountDeletingId] = useState(null);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [accountForm, setAccountForm] = useState({ name: "", holder: "", last4: "", type: "Bank Account", balance: "" });
  const [accountError, setAccountError] = useState("");

  // Transaction filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    amount: "",
    type: "Expense",
    category: "",
    date: new Date().toISOString().slice(0, 10),
    notes: "",
  });

  // Load the authenticated user's profile from the backend.
  useEffect(() => {
    if (!currentUser) return undefined;

    let isMounted = true;
    const loadProfile = async () => {
      try {
        const profile = await getProfile();
        if (!isMounted) return;
        setProfileName(profile.name || "");
        setProfileEmail(profile.email || "");
        const updatedUser = { id: profile.id, name: profile.name, email: profile.email };
        setCurrentUser(updatedUser);
        localStorage.setItem("fintrack_user", JSON.stringify(updatedUser));
      } catch (error) {
        if (isMounted) setProfileError(error.message || "Could not load your profile.");
      }
    };

    loadProfile();
    return () => { isMounted = false; };
  }, [currentUser?.id]);

  const handleSaveProfile = async () => {
    setProfileError("");
    if (!profileName.trim() || !profileEmail.trim()) {
      setProfileError("Name and email are required.");
      return;
    }

    try {
      setProfileSaving(true);
      const updatedProfile = await updateProfile({
        name: profileName.trim(),
        email: profileEmail.trim(),
      });
      if (updatedProfile.token) {
        localStorage.setItem("fintrack_token", updatedProfile.token);
      }
      const updatedUser = {
        id: updatedProfile.id,
        name: updatedProfile.name,
        email: updatedProfile.email,
      };
      setCurrentUser(updatedUser);
      setProfileName(updatedProfile.name);
      setProfileEmail(updatedProfile.email);
      localStorage.setItem("fintrack_user", JSON.stringify(updatedUser));
      showToast("Profile updated successfully!");
    } catch (error) {
      setProfileError(error.message || "Could not update your profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();
    setPasswordError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please complete all password fields.");
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 72) {
      setPasswordError("New password must contain between 8 and 72 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }
    if (currentPassword === newPassword) {
      setPasswordError("New password must be different from your current password.");
      return;
    }

    try {
      setPasswordSaving(true);
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast("Password changed successfully!");
    } catch (error) {
      setPasswordError(error.message || "Could not change your password.");
    } finally {
      setPasswordSaving(false);
    }
  };

  // Load the signed-in user's transactions from MongoDB.
  useEffect(() => {
    if (!currentUser) {
      setTransactions([]);
      setTransactionsLoading(false);
      return undefined;
    }

    let isMounted = true;

    const loadTransactions = async () => {
      try {
        setTransactionsLoading(true);
        setTransactionError("");
        const data = await getTransactions();
        if (isMounted) {
          setTransactions(data.map((item) => ({
            id: item.id,
            name: item.title,
            amount: Number(item.amount),
            type: String(item.type).toLowerCase() === "income" ? "Income" : "Expense",
            category: item.category,
            date: item.date,
            notes: item.notes || "",
            status: "Completed",
          })));
        }
      } catch (error) {
        if (isMounted) {
          setTransactionError(error.message || "Could not load transactions from the backend.");
        }
      } finally {
        if (isMounted) setTransactionsLoading(false);
      }
    };

    loadTransactions();
    return () => {
      isMounted = false;
    };
  }, [currentUser]);

  // Load only the signed-in user's accounts from the backend.
  useEffect(() => {
    if (!currentUser) {
      setAccounts([]);
      setAccountsLoading(false);
      return undefined;
    }

    let isMounted = true;
    const loadAccounts = async () => {
      try {
        setAccountsLoading(true);
        setAccountError("");
        const data = await getAccounts();
        if (isMounted) {
          setAccounts((Array.isArray(data) ? data : []).map((item) => ({
            id: item.id,
            name: item.name,
            holder: item.holder,
            last4: item.last4,
            type: item.type,
            balance: Number(item.balance || 0),
          })));
        }
      } catch (error) {
        if (isMounted) {
          setAccountError(error.message || "Could not load accounts from the backend.");
        }
      } finally {
        if (isMounted) setAccountsLoading(false);
      }
    };

    loadAccounts();
    return () => { isMounted = false; };
  }, [currentUser?.id]);

  const handleAddAccount = async (event) => {
    event.preventDefault();
    const last4 = accountForm.last4.trim();
    const amount = Number(accountForm.balance);

    if (!accountForm.name.trim() || !accountForm.holder.trim() ||
        !accountForm.type || accountForm.balance === "" ||
        !Number.isFinite(amount) || amount < 0 || !/^[0-9]{4}$/.test(last4)) {
      setAccountError("Enter all details, a non-negative balance, and exactly 4 digits for the account suffix.");
      return;
    }

    try {
      setAccountSaving(true);
      setAccountError("");
      const saved = await createAccount({
        name: accountForm.name.trim(),
        holder: accountForm.holder.trim().toUpperCase(),
        last4,
        type: accountForm.type,
        balance: amount,
      });
      setAccounts((previous) => [...previous, {
        id: saved.id,
        name: saved.name,
        holder: saved.holder,
        last4: saved.last4,
        type: saved.type,
        balance: Number(saved.balance || 0),
      }]);
      setAccountModalOpen(false);
      setAccountForm({ name: "", holder: "", last4: "", type: "Bank Account", balance: "" });
      showToast("Card or account saved to MongoDB successfully!");
    } catch (error) {
      setAccountError(error.message || "Could not save the account.");
    } finally {
      setAccountSaving(false);
    }
  };

  const handleDeleteAccount = async (id) => {
    try {
      setAccountDeletingId(id);
      setAccountError("");
      await deleteAccount(id);
      setAccounts((previous) => previous.filter((item) => item.id !== id));
      showToast("Account deleted from MongoDB.");
    } catch (error) {
      setAccountError(error.message || "Could not delete the account.");
      showToast("Could not delete account. Please try again.");
    } finally {
      setAccountDeletingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("fintrack_token");
    localStorage.removeItem("fintrack_user");
    setCurrentUser(null);
    setTransactions([]);
    setAccounts([]);
    setActivePage("Dashboard");
  };

  // Calculate dashboard figures from transactions.
  const income = transactions
    .filter((item) => item.type === "Income")
    .reduce((total, item) => total + item.amount, 0);

  const expenses = transactions
    .filter((item) => item.type === "Expense")
    .reduce((total, item) => total + item.amount, 0);

  // Demo opening balance. This will later come from the backend.
  const openingBalance = 252320.75;
  const balance = openingBalance + income - expenses;
  const savings = income - expenses;

  // Build chart data directly from the current transaction list.
  // These charts therefore update whenever a transaction is added or deleted.
  const chartYear = new Date().getFullYear();
  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];

  const monthlyChartData = monthNames.map((month, monthIndex) => {
    const monthTransactions = transactions.filter((transaction) => {
      const transactionDate = new Date(`${transaction.date}T00:00:00`);
      return (
        transactionDate.getFullYear() === chartYear &&
        transactionDate.getMonth() === monthIndex
      );
    });

    return {
      month,
      income: monthTransactions
        .filter((transaction) => transaction.type === "Income")
        .reduce((total, transaction) => total + transaction.amount, 0),
      expenses: monthTransactions
        .filter((transaction) => transaction.type === "Expense")
        .reduce((total, transaction) => total + transaction.amount, 0),
    };
  });

  const expenseCategoryData = Object.values(
    transactions
      .filter((transaction) => transaction.type === "Expense")
      .reduce((groups, transaction) => {
        const category = transaction.category || "Other";
        if (!groups[category]) {
          groups[category] = { name: category, value: 0 };
        }
        groups[category].value += transaction.amount;
        return groups;
      }, {})
  );

  const spendingTrendData = monthlyChartData.map((item) => ({
    month: item.month,
    spending: item.expenses,
  }));

  const chartColors = [
    "#7566D9",
    "#0D9488",
    "#F59E0B",
    "#E879A5",
    "#64748B",
    "#38BDF8",
    "#A78BFA",
    "#FB7185",
  ];

  const pageBackground = darkMode ? "bg-slate-950" : "bg-[#F5F6FA]";
  const cardBackground = darkMode
    ? "bg-slate-900 border-slate-800"
    : "bg-white border-slate-100";
  const mainText = darkMode ? "text-white" : "text-slate-800";
  const mutedText = darkMode ? "text-slate-400" : "text-slate-500";
  const inputBackground = darkMode
    ? "bg-slate-800 border-slate-700 text-white"
    : "bg-white border-slate-200 text-slate-800";

  const showToast = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3000);
  };

  const openAddModal = () => {
    setEditingTransactionId(null);
    setErrors({});
    setFormData({
      name: "",
      amount: "",
      type: "Expense",
      category: "",
      date: new Date().toISOString().slice(0, 10),
      notes: "",
    });
    setModalOpen(true);
  };

  const openEditModal = (transaction) => {
    setSelectedTransaction(null);
    setEditingTransactionId(transaction.id);
    setErrors({});
    setFormData({
      name: transaction.name,
      amount: String(transaction.amount),
      type: transaction.type,
      category: transaction.category,
      date: transaction.date,
      notes: transaction.notes || "",
    });
    setModalOpen(true);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((previous) => ({
        ...previous,
        [name]: "",
      }));
    }
  };

  const handleAddTransaction = async (event) => {
    event.preventDefault();

    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Please enter a transaction name.";
    }

    if (!formData.amount || Number(formData.amount) <= 0) {
      newErrors.amount = "Enter an amount greater than zero.";
    }

    if (!formData.category) {
      newErrors.category = "Please select a category.";
    }

    if (!formData.date) {
      newErrors.date = "Please select a date.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setTransactionSaving(true);
      setTransactionError("");
      const transactionPayload = {
        title: formData.name.trim(),
        amount: Number(formData.amount),
        type: formData.type,
        category: formData.category,
        date: formData.date,
        notes: formData.notes.trim(),
      };

      const saved = editingTransactionId
        ? await updateTransaction(editingTransactionId, transactionPayload)
        : await createTransaction(transactionPayload);

      const updatedTransaction = {
        id: saved.id,
        name: saved.title,
        amount: Number(saved.amount),
        type: String(saved.type).toLowerCase() === "income" ? "Income" : "Expense",
        category: saved.category,
        date: saved.date,
        notes: saved.notes || "",
        status: "Completed",
      };

      setTransactions((previous) => editingTransactionId
        ? previous.map((item) => item.id === editingTransactionId ? updatedTransaction : item)
        : [updatedTransaction, ...previous]
      );
      setModalOpen(false);
      setEditingTransactionId(null);
      setErrors({});
      showToast(editingTransactionId ? "Transaction updated in MongoDB successfully!" : "Transaction saved to MongoDB successfully!");
    } catch (error) {
      setTransactionError(error.message || "Could not save the transaction.");
      showToast(editingTransactionId ? "Could not update transaction. Please try again." : "Could not save transaction. Please try again.");
    } finally {
      setTransactionSaving(false);
    }
  };

  const handleDeleteTransaction = async (id) => {
    try {
      setTransactionError("");
      await removeTransaction(id);
      setTransactions((previous) =>
        previous.filter((item) => item.id !== id)
      );
      if (selectedTransaction?.id === id) setSelectedTransaction(null);
      showToast("Transaction deleted from MongoDB.");
    } catch (error) {
      setTransactionError(error.message || "Could not delete the transaction.");
      showToast("Could not delete transaction. Please try again.");
    }
  };

  const summaryCards = [
    {
      title: "Total Balance",
      amount: balance,
      icon: Wallet,
      change: "Available balance",
      color: "bg-indigo-50 text-indigo-600",
      trend: "up",
    },
    {
      title: "Total Income",
      amount: income,
      icon: TrendingUp,
      change: "Money received",
      color: "bg-emerald-50 text-emerald-600",
      trend: "up",
    },
    {
      title: "Total Expenses",
      amount: expenses,
      icon: TrendingDown,
      change: "Money spent",
      color: "bg-rose-50 text-rose-600",
      trend: "down",
    },
    {
      title: "Total Savings",
      amount: savings,
      icon: PiggyBank,
      change: "Income minus expenses",
      color: "bg-purple-50 text-purple-600",
      trend: "up",
    },
  ];

  // Sort the complete transaction list using the selected order.
  const sortedTransactions = [...transactions].sort((a, b) => {
    if (sortOrder === "oldest") {
      return new Date(a.date) - new Date(b.date);
    }
    if (sortOrder === "highest") {
      return b.amount - a.amount;
    }
    if (sortOrder === "lowest") {
      return a.amount - b.amount;
    }
    return new Date(b.date) - new Date(a.date);
  });

  // Apply search, type, category and date filters.
  const filteredTransactions = sortedTransactions.filter((transaction) => {
    const matchesSearch = `${transaction.name} ${transaction.notes || ""}`
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase());
    const matchesType =
      typeFilter === "All" || transaction.type === typeFilter;
    const matchesCategory =
      categoryFilter === "All" || transaction.category === categoryFilter;
    const matchesStartDate = !startDate || transaction.date >= startDate;
    const matchesEndDate = !endDate || transaction.date <= endDate;

    return (
      matchesSearch &&
      matchesType &&
      matchesCategory &&
      matchesStartDate &&
      matchesEndDate
    );
  });

  const clearTransactionFilters = () => {
    setSearchTerm("");
    setTypeFilter("All");
    setCategoryFilter("All");
    setStartDate("");
    setEndDate("");
  };

  // Calculate spending for each budget category in the current month.
  const currentMonthKey = new Date().toISOString().slice(0, 7);
  const budgetRows = budgets.map((budget) => {
    const spent = transactions
      .filter((transaction) => transaction.type === "Expense" && transaction.category === budget.category && transaction.date.startsWith(currentMonthKey))
      .reduce((total, transaction) => total + transaction.amount, 0);
    const remaining = budget.limit - spent;
    const percentage = budget.limit > 0 ? (spent / budget.limit) * 100 : 0;
    return { ...budget, spent, remaining, percentage };
  });
  const totalBudgetLimit = budgetRows.reduce((total, item) => total + item.limit, 0);
  const totalBudgetSpent = budgetRows.reduce((total, item) => total + item.spent, 0);
  const totalBudgetRemaining = totalBudgetLimit - totalBudgetSpent;

  const handleSaveBudget = (event) => {
    event.preventDefault();
    const limit = Number(budgetForm.limit);
    if (!budgetForm.category || !budgetForm.limit || limit <= 0) {
      setBudgetError("Choose a category and enter a limit greater than zero.");
      return;
    }
    setBudgets((previous) => {
      const exists = previous.some((item) => item.category === budgetForm.category);
      return exists
        ? previous.map((item) => item.category === budgetForm.category ? { ...item, limit } : item)
        : [...previous, { id: Date.now(), category: budgetForm.category, limit }];
    });
    setBudgetModalOpen(false);
    setBudgetForm({ category: "", limit: "" });
    setBudgetError("");
    showToast("Budget saved successfully!");
  };

  const handleDeleteBudget = (id) => {
    setBudgets((previous) => previous.filter((budget) => budget.id !== id));
    showToast("Budget removed.");
  };

  if (!currentUser) {
    return <Auth onLogin={setCurrentUser} />;
  }

  return (
    <div
      className={`min-h-screen ${pageBackground} ${mainText} transition-colors duration-300`}
    >
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#172554] text-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-6 py-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7566D9]">
              <Wallet size={22} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-wide">FinTrack</h1>
              <p className="text-xs text-indigo-200">Personal Finance</p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-5 pb-3 pt-2 text-xs font-semibold uppercase tracking-widest text-indigo-300">
          Main Menu
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto px-4 pb-6">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.name;

            return (
              <button
                key={item.name}
                onClick={() => {
                  setActivePage(item.name);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                  active
                    ? "bg-[#7566D9] text-white shadow-lg shadow-indigo-950/20"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}

          <div className="pb-2 pt-8 text-xs font-semibold uppercase tracking-widest text-indigo-300">
            Preferences
          </div>

          <button
            onClick={() => setActivePage("Settings")}
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
              activePage === "Settings"
                ? "bg-[#7566D9] text-white"
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Settings size={19} />
            Settings
          </button>

          <button
            onClick={() => setActivePage("Help & Support")}
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
              activePage === "Help & Support"
                ? "bg-[#7566D9] text-white"
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Headphones size={19} />
            Help & Support
          </button>
        </nav>

        <div className="m-4 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <CircleDollarSign size={18} className="text-purple-300" />
            Smart Finance
          </div>
          <p className="text-xs leading-5 text-indigo-200">
            Stay on top of your money and build better financial habits.
          </p>
        </div>

        <div className="border-t border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-400 font-bold">
              U
            </div>
            <div>
              <p className="text-sm font-semibold">{currentUser.name}</p>
              <p className="text-xs text-indigo-200">{currentUser.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-4 w-full rounded-lg border border-white/15 px-3 py-2 text-left text-xs font-semibold text-indigo-100 transition hover:bg-white/10"
          >
            Log out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-h-screen lg:ml-64">
        {/* Header */}
        <header
          className={`sticky top-0 z-30 flex items-center justify-between border-b px-5 py-4 backdrop-blur-xl md:px-8 ${
            darkMode
              ? "border-slate-800 bg-slate-950/90"
              : "border-slate-200 bg-white/90"
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className={`rounded-xl p-2 hover:bg-slate-100 lg:hidden ${
                darkMode ? "hover:bg-slate-800" : ""
              }`}
              aria-label="Open sidebar"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="text-lg font-bold md:text-xl">
                {activePage}
              </h2>
              <p className={`hidden text-xs sm:block ${mutedText}`}>
                Welcome back! Here's your financial overview.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            {/* Header search uses the existing transaction search and filters. */}
            <div
              className={`hidden items-center gap-2 rounded-xl border px-3 py-2 md:flex ${
                darkMode
                  ? "border-slate-700 bg-slate-900"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <Search size={17} className={mutedText} />
              <input
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  if (event.target.value.trim()) setActivePage("Transactions");
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") setActivePage("Transactions");
                }}
                placeholder="Search transactions..."
                aria-label="Search transactions"
                className="w-32 bg-transparent text-sm outline-none lg:w-44"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className={`text-xs ${mutedText} hover:text-[#7566D9]`}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`rounded-xl p-2.5 transition ${
                darkMode
                  ? "bg-slate-800 text-yellow-300"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            {/* Notifications dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((open) => !open);
                  setProfileMenuOpen(false);
                }}
                className={`relative rounded-xl p-2.5 transition ${
                  darkMode
                    ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
                aria-label="Toggle notifications"
                aria-expanded={notificationsOpen}
              >
                <Bell size={19} />
                {transactions.length > 0 && (
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500" />
                )}
              </button>
              {notificationsOpen && (
                <div className={`absolute right-0 top-12 z-50 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border shadow-2xl ${darkMode ? "border-slate-700 bg-slate-900" : "border-slate-200 bg-white"}`}>
                  <div className={`flex items-center justify-between border-b px-4 py-3 ${darkMode ? "border-slate-700" : "border-slate-100"}`}>
                    <div>
                      <h3 className="text-sm font-bold">Notifications</h3>
                      <p className={`mt-0.5 text-xs ${mutedText}`}>Recent account activity</p>
                    </div>
                    <button type="button" onClick={() => setNotificationsOpen(false)} className={`rounded-lg p-1.5 ${mutedText} hover:bg-slate-100 ${darkMode ? "hover:bg-slate-800" : ""}`} aria-label="Close notifications">
                      <X size={16} />
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto p-2">
                    {transactions.length === 0 ? (
                      <p className={`px-3 py-7 text-center text-sm ${mutedText}`}>No recent activity yet. Add a transaction to see it here.</p>
                    ) : (
                      [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5).map((transaction) => (
                        <button
                          type="button"
                          key={transaction.id}
                          onClick={() => {
                            setActivePage("Transactions");
                            setSearchTerm(transaction.name || "");
                            setNotificationsOpen(false);
                          }}
                          className={`flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition ${darkMode ? "hover:bg-slate-800" : "hover:bg-slate-50"}`}
                        >
                          <span className={`mt-0.5 rounded-lg p-2 ${transaction.type === "Income" ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"}`}>
                            {transaction.type === "Income" ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold">{transaction.name}</span>
                            <span className={`mt-0.5 block text-xs ${mutedText}`}>{transaction.type} · {formatDate(transaction.date)}</span>
                          </span>
                          <span className={`whitespace-nowrap text-xs font-bold ${transaction.type === "Income" ? "text-emerald-500" : "text-rose-500"}`}>{transaction.type === "Income" ? "+" : "−"}{formatCurrency(transaction.amount)}</span>
                        </button>
                      ))
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActivePage("Transactions");
                      setNotificationsOpen(false);
                    }}
                    className="w-full border-t border-slate-200 px-4 py-3 text-center text-xs font-semibold text-[#7566D9] hover:bg-indigo-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    View transaction history
                  </button>
                </div>
              )}
            </div>

            {/* Profile menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((open) => !open);
                  setNotificationsOpen(false);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#7566D9] text-sm font-bold uppercase text-white shadow-sm transition hover:ring-4 hover:ring-violet-500/20"
                aria-label="Open profile menu"
                aria-expanded={profileMenuOpen}
                title={profileName || currentUser.name}
              >
                {(profileName || currentUser.name || "U").trim().charAt(0).toUpperCase()}
              </button>
              {profileMenuOpen && (
                <div className={`absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-2xl border shadow-2xl ${darkMode ? "border-slate-700 bg-slate-900" : "border-slate-200 bg-white"}`}>
                  <div className={`border-b px-4 py-4 ${darkMode ? "border-slate-700" : "border-slate-100"}`}>
                    <p className="truncate text-sm font-bold">{profileName || currentUser.name}</p>
                    <p className={`mt-1 truncate text-xs ${mutedText}`}>{profileEmail || currentUser.email}</p>
                  </div>
                  <button type="button" onClick={() => { setActivePage("Settings"); setProfileMenuOpen(false); }} className={`w-full px-4 py-3 text-left text-sm font-medium transition ${darkMode ? "hover:bg-slate-800" : "hover:bg-slate-50"}`}>
                    My Profile & Settings
                  </button>
                  <button type="button" onClick={() => { setProfileMenuOpen(false); handleLogout(); }} className="w-full border-t border-slate-200 px-4 py-3 text-left text-sm font-semibold text-rose-500 transition hover:bg-rose-50 dark:border-slate-700 dark:hover:bg-rose-950/30">
                    Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {activePage === "My Cards" ? (
          <div className="px-5 pb-8 pt-8 md:px-8 md:pb-10 md:pt-10">
            <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-2xl font-bold md:text-3xl">My Cards & Accounts</h1>
                <p className={`mt-1 text-sm ${mutedText}`}>
                  Manage your saved bank accounts, cards and displayed balances.
                </p>
              </div>
              <button
                onClick={() => {
                  setAccountForm({ name: "", holder: "", last4: "", type: "Bank Account", balance: "" });
                  setAccountError("");
                  setAccountModalOpen(true);
                }}
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#172554] to-[#7566D9] px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-90"
              >
                <Plus size={18} /> Add Card or Account
              </button>
            </div>

            <div className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              <div className={`rounded-2xl border p-5 shadow-sm ${cardBackground}`}>
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-indigo-50 p-3 text-[#7566D9]"><CreditCard size={21} /></div>
                  <div>
                    <p className={`text-sm ${mutedText}`}>Saved cards & accounts</p>
                    <p className="mt-1 text-2xl font-bold">{accounts.length}</p>
                  </div>
                </div>
              </div>
              <div className={`rounded-2xl border p-5 shadow-sm ${cardBackground}`}>
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600"><Wallet size={21} /></div>
                  <div>
                    <p className={`text-sm ${mutedText}`}>Combined displayed balance</p>
                    <p className="mt-1 text-2xl font-bold">
                      {formatCurrency(accounts.reduce((total, account) => total + Number(account.balance || 0), 0))}
                    </p>
                  </div>
                </div>
              </div>
              <div className={`rounded-2xl border p-5 shadow-sm ${cardBackground}`}>
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-purple-50 p-3 text-purple-600"><Landmark size={21} /></div>
                  <div>
                    <p className={`text-sm ${mutedText}`}>Dashboard balance</p>
                    <p className="mt-1 text-2xl font-bold">{formatCurrency(balance)}</p>
                  </div>
                </div>
              </div>
            </div>

            <section className={`rounded-2xl border p-5 shadow-sm md:p-6 ${cardBackground}`}>
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-bold">Your saved cards and accounts</h2>
                  <p className={`mt-1 text-xs ${mutedText}`}>
                    Only demo details are displayed. Never enter or store a full card number here.
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${darkMode ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-600"}`}>
                  {accounts.length} saved
                </span>
              </div>

              {accountsLoading ? (
                <div className={`rounded-2xl border border-dashed p-10 text-center text-sm ${mutedText}`}>Loading your saved accounts...</div>
              ) : accounts.length === 0 ? (
                <div className={`rounded-2xl border border-dashed p-10 text-center ${darkMode ? "border-slate-700" : "border-slate-200"}`}>
                  <CreditCard size={34} className={`mx-auto ${mutedText}`} />
                  <h3 className="mt-3 font-semibold">No cards or accounts yet</h3>
                  <p className={`mt-1 text-sm ${mutedText}`}>Add your first demo account to see it here.</p>
                  <button
                    onClick={() => {
                      setAccountForm({ name: "", holder: "", last4: "", type: "Bank Account", balance: "" });
                      setAccountError("");
                      setAccountModalOpen(true);
                    }}
                    className="mt-5 rounded-xl bg-gradient-to-r from-[#172554] to-[#7566D9] px-5 py-3 text-sm font-semibold text-white"
                  >
                    Add Card or Account
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  {accounts.map((account) => (
                    <div key={account.id} className="rounded-2xl bg-gradient-to-br from-[#172554] to-[#7566D9] p-5 text-white shadow-lg">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Landmark size={21} />
                          <span className="font-semibold">{account.name}</span>
                        </div>
                        <button
                          onClick={() => {
                            handleDeleteAccount(account.id);
                          }}
                          className="rounded-lg p-2 text-white/80 transition hover:bg-white/15 hover:text-white"
                          aria-label={`Remove ${account.name}`}
                          title="Remove account"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                      <p className="mt-8 text-xl tracking-[0.2em]">•••• •••• •••• {account.last4 || "0000"}</p>
                      <div className="mt-6 flex items-end justify-between gap-3">
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-indigo-200">Account holder</p>
                          <p className="mt-1 text-sm font-semibold">{account.holder || "Not provided"}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-indigo-200">{account.type}</p>
                          <p className="mt-1 text-lg font-bold">{formatCurrency(account.balance)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : activePage === "Budgets" ? (
          <div className="px-5 pb-8 pt-8 md:px-8 md:pb-10 md:pt-10">
            <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-2xl font-bold md:text-3xl">Budget Management</h1>
                <p className={`mt-1 text-sm ${mutedText}`}>Set monthly spending limits and stay in control of your expenses.</p>
              </div>
              <button
                onClick={() => { setBudgetForm({ category: "", limit: "" }); setBudgetError(""); setBudgetModalOpen(true); }}
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#172554] to-[#7566D9] px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-90"
              >
                <Plus size={18} /> Add Budget
              </button>
            </div>

            <div className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div className={`rounded-2xl border p-5 shadow-sm ${cardBackground}`}>
                <p className={`text-sm ${mutedText}`}>Total budget</p>
                <p className="mt-2 text-2xl font-bold">{formatCurrency(totalBudgetLimit)}</p>
                <p className={`mt-1 text-xs ${mutedText}`}>Across {budgets.length} categories</p>
              </div>
              <div className={`rounded-2xl border p-5 shadow-sm ${cardBackground}`}>
                <p className={`text-sm ${mutedText}`}>Total spent</p>
                <p className="mt-2 text-2xl font-bold text-rose-500">{formatCurrency(totalBudgetSpent)}</p>
                <p className={`mt-1 text-xs ${mutedText}`}>Current month expenses</p>
              </div>
              <div className={`rounded-2xl border p-5 shadow-sm ${cardBackground}`}>
                <p className={`text-sm ${mutedText}`}>Remaining budget</p>
                <p className={`mt-2 text-2xl font-bold ${totalBudgetRemaining < 0 ? "text-rose-500" : "text-emerald-500"}`}>{formatCurrency(totalBudgetRemaining)}</p>
                <p className={`mt-1 text-xs ${mutedText}`}>Available to spend</p>
              </div>
            </div>

            <section className={`rounded-2xl border p-5 shadow-sm md:p-6 ${cardBackground}`}>
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-bold">Your monthly budgets</h2>
                  <p className={`mt-1 text-xs ${mutedText}`}>Progress is calculated from this month's expense transactions.</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${darkMode ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-600"}`}>{budgets.length} budgets</span>
              </div>

              {budgetRows.length === 0 ? (
                <div className={`rounded-2xl border border-dashed p-10 text-center ${darkMode ? "border-slate-700" : "border-slate-200"}`}>
                  <Wallet size={34} className={`mx-auto ${mutedText}`} />
                  <h3 className="mt-3 font-semibold">No budgets created yet</h3>
                  <p className={`mt-1 text-sm ${mutedText}`}>Create a budget to start tracking your monthly spending.</p>
                  <button onClick={() => { setBudgetForm({ category: "", limit: "" }); setBudgetError(""); setBudgetModalOpen(true); }} className="mt-5 rounded-xl bg-gradient-to-r from-[#172554] to-[#7566D9] px-5 py-3 text-sm font-semibold text-white">Create your first budget</button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  {budgetRows.map((budget) => {
                    const overBudget = budget.spent > budget.limit;
                    const nearLimit = budget.percentage >= 80;
                    return (
                      <div key={budget.id} className={`rounded-2xl border p-5 ${darkMode ? "border-slate-700 bg-slate-800/50" : "border-slate-100 bg-slate-50/70"}`}>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-semibold">{budget.category}</h3>
                            <p className={`mt-1 text-sm ${mutedText}`}>{formatCurrency(budget.spent)} spent of {formatCurrency(budget.limit)}</p>
                          </div>
                          <button onClick={() => handleDeleteBudget(budget.id)} className={`rounded-lg p-2 transition ${darkMode ? "text-slate-400 hover:bg-slate-700" : "text-slate-400 hover:bg-white"}`} aria-label={`Delete ${budget.category} budget`} title="Delete budget"><Trash2 size={17} /></button>
                        </div>
                        <div className={`mt-5 h-3 overflow-hidden rounded-full ${darkMode ? "bg-slate-700" : "bg-slate-200"}`}>
                          <div className={`h-full rounded-full transition-all ${overBudget ? "bg-rose-500" : nearLimit ? "bg-amber-500" : "bg-[#7566D9]"}`} style={{ width: `${Math.min(budget.percentage, 100)}%` }} />
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-3 text-xs">
                          <span className={overBudget ? "font-semibold text-rose-500" : nearLimit ? "font-semibold text-amber-500" : mutedText}>{overBudget ? `${budget.percentage.toFixed(0)}% used — over limit` : `${budget.percentage.toFixed(0)}% used`}</span>
                          <span className={`font-semibold ${budget.remaining < 0 ? "text-rose-500" : mutedText}`}>{budget.remaining < 0 ? `${formatCurrency(Math.abs(budget.remaining))} over` : `${formatCurrency(budget.remaining)} left`}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
            <p className={`mt-4 text-xs ${mutedText}`}>Adding or deleting an expense automatically updates the matching category's budget progress. These budgets are currently demo data stored in React state.</p>
          </div>
        ) : activePage === "Analytics" ? (
          <div className="px-5 pb-8 pt-8 md:px-8 md:pb-10 md:pt-10">
            <div className="mb-7">
              <h1 className="text-2xl font-bold md:text-3xl">Financial Analytics</h1>
              <p className={`mt-1 text-sm ${mutedText}`}>Understand your income, expenses and spending habits.</p>
            </div>

            <div className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { title: "Total Income", amount: income, icon: TrendingUp, color: "bg-emerald-50 text-emerald-600" },
                { title: "Total Expenses", amount: expenses, icon: TrendingDown, color: "bg-rose-50 text-rose-600" },
                { title: "Net Savings", amount: savings, icon: PiggyBank, color: "bg-purple-50 text-purple-600" },
                { title: "Savings Rate", amount: income > 0 ? `${Math.max(0, (savings / income) * 100).toFixed(1)}%` : "0%", icon: ChartNoAxesCombined, color: "bg-indigo-50 text-indigo-600", isText: true },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className={`rounded-2xl border p-5 shadow-sm ${cardBackground}`}>
                    <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}><Icon size={21} /></div>
                    <p className={`text-sm ${mutedText}`}>{item.title}</p>
                    <p className="mt-1 text-2xl font-bold">{item.isText ? item.amount : formatCurrency(item.amount)}</p>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <section className={`rounded-2xl border p-5 shadow-sm md:p-6 ${cardBackground}`}>
                <div className="mb-5">
                  <h2 className="font-bold">Income vs Expenses</h2>
                  <p className={`mt-1 text-xs ${mutedText}`}>Monthly comparison for {chartYear}</p>
                </div>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyChartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? "#334155" : "#E2E8F0"} />
                      <XAxis dataKey="month" tick={{ fill: darkMode ? "#94A3B8" : "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tickFormatter={(value) => `₹${value / 1000}k`} tick={{ fill: darkMode ? "#94A3B8" : "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={{ background: darkMode ? "#0F172A" : "#FFFFFF", border: `1px solid ${darkMode ? "#334155" : "#E2E8F0"}`, borderRadius: 12, color: darkMode ? "#FFFFFF" : "#1E293B" }} />
                      <Legend />
                      <Bar dataKey="income" name="Income" fill="#10B981" radius={[5, 5, 0, 0]} />
                      <Bar dataKey="expenses" name="Expenses" fill="#7566D9" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className={`rounded-2xl border p-5 shadow-sm md:p-6 ${cardBackground}`}>
                <div className="mb-5">
                  <h2 className="font-bold">Expense Breakdown</h2>
                  <p className={`mt-1 text-xs ${mutedText}`}>Where your money is going by category</p>
                </div>
                {expenseCategoryData.length === 0 ? (
                  <div className={`flex h-72 items-center justify-center text-sm ${mutedText}`}>No expense data available yet.</div>
                ) : (
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={expenseCategoryData} dataKey="value" nameKey="name" cx="50%" cy="48%" innerRadius={65} outerRadius={105} paddingAngle={3}>
                          {expenseCategoryData.map((entry, index) => <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />)}
                        </Pie>
                        <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={{ background: darkMode ? "#0F172A" : "#FFFFFF", border: `1px solid ${darkMode ? "#334155" : "#E2E8F0"}`, borderRadius: 12, color: darkMode ? "#FFFFFF" : "#1E293B" }} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
                <p className={`mt-2 text-center text-xs ${mutedText}`}>Total expenses: {formatCurrency(expenses)}</p>
              </section>

              <section className={`rounded-2xl border p-5 shadow-sm md:p-6 xl:col-span-2 ${cardBackground}`}>
                <div className="mb-5">
                  <h2 className="font-bold">Spending Trends</h2>
                  <p className={`mt-1 text-xs ${mutedText}`}>Monthly expense movement during {chartYear}</p>
                </div>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={spendingTrendData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? "#334155" : "#E2E8F0"} />
                      <XAxis dataKey="month" tick={{ fill: darkMode ? "#94A3B8" : "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tickFormatter={(value) => `₹${value / 1000}k`} tick={{ fill: darkMode ? "#94A3B8" : "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={{ background: darkMode ? "#0F172A" : "#FFFFFF", border: `1px solid ${darkMode ? "#334155" : "#E2E8F0"}`, borderRadius: 12, color: darkMode ? "#FFFFFF" : "#1E293B" }} />
                      <Line type="monotone" dataKey="spending" name="Expenses" stroke="#7566D9" strokeWidth={3} dot={{ r: 4, fill: "#7566D9" }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </section>
            </div>

            <div className={`mt-6 rounded-2xl border p-5 shadow-sm ${cardBackground}`}>
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-indigo-50 p-3 text-[#7566D9]"><CircleDollarSign size={21} /></div>
                <div>
                  <h2 className="font-bold">Your financial insight</h2>
                  <p className={`mt-1 text-sm leading-6 ${mutedText}`}>
                    {income > 0
                      ? savings >= 0
                        ? `You have saved ${formatCurrency(savings)} from your recorded income. Your current savings rate is ${((savings / income) * 100).toFixed(1)}%. Keep reviewing your spending to maintain this progress.`
                        : `Your recorded expenses are ${formatCurrency(Math.abs(savings))} higher than your income. Review your category-wise spending to find areas where you can reduce costs.`
                      : "Add income and expense transactions to receive a useful summary of your financial activity."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : activePage === "Transactions" ? (
          <div className="px-5 pb-8 pt-8 md:px-8 md:pb-10 md:pt-10">
            <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-2xl font-bold md:text-3xl">Financial Overview</h1>
                <p className={`mt-1 text-sm ${mutedText}`}>
                  Track, manage and understand your money.
                </p>
              </div>
              <button
                onClick={openAddModal}
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#172554] to-[#7566D9] px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-90"
              >
                <Plus size={19} /> Add Transaction
              </button>
            </div>

            <div className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {summaryCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div key={card.title} className={`rounded-2xl border p-5 shadow-sm ${cardBackground}`}>
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}>
                      <Icon size={21} />
                    </div>
                    <p className={`mt-4 text-sm ${mutedText}`}>{card.title}</p>
                    <h3 className="mt-1 text-2xl font-bold">{formatCurrency(card.amount)}</h3>
                    <p className={`mt-2 text-xs ${mutedText}`}>{card.change}</p>
                  </div>
                );
              })}
            </div>

            {transactionError && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {transactionError}
              </div>
            )}
            {transactionsLoading && (
              <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${cardBackground} ${mutedText}`}>
                Loading transactions from your database...
              </div>
            )}
            <section className={`overflow-hidden rounded-2xl border shadow-sm ${cardBackground}`}>
              <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center md:px-6">
                <div>
                  <h2 className="font-bold">Transaction History</h2>
                  <p className={`mt-1 text-xs ${mutedText}`}>
                    View, search, filter and manage your income and expenses.
                  </p>
                </div>
                <span className={`self-start rounded-full px-3 py-1.5 text-xs font-semibold ${darkMode ? "bg-slate-800 text-slate-300" : "bg-indigo-50 text-[#7566D9]"}`}>
                  {filteredTransactions.length} of {transactions.length} transactions
                </span>
              </div>

              <div className={`grid grid-cols-1 gap-3 border-t px-5 py-4 sm:grid-cols-2 lg:grid-cols-6 md:px-6 ${darkMode ? "border-slate-800" : "border-slate-100"}`}>
                <div className="relative sm:col-span-2 lg:col-span-1">
                  <Search size={16} className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${mutedText}`} />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search transactions"
                    aria-label="Search transactions"
                    className={`w-full rounded-xl border py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`}
                  />
                </div>
                <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} aria-label="Filter by transaction type" className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`}>
                  <option value="All">All Types</option>
                  <option value="Income">Income</option>
                  <option value="Expense">Expense</option>
                </select>
                <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Filter by category" className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`}>
                  <option value="All">All Categories</option>
                  {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                </select>
                <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} aria-label="Filter from date" title="From date" className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`} />
                <input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} aria-label="Filter to date" title="To date" className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`} />
                <div className="flex gap-2">
                  <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} aria-label="Sort transactions" className={`min-w-0 flex-1 rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`}>
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                    <option value="highest">Highest amount</option>
                    <option value="lowest">Lowest amount</option>
                  </select>
                  <button type="button" onClick={clearTransactionFilters} className={`rounded-xl border px-3 py-2 text-xs font-semibold transition hover:border-[#7566D9] hover:text-[#7566D9] ${darkMode ? "border-slate-700 text-slate-300" : "border-slate-200 text-slate-600"}`}>
                    Clear
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left">
                  <thead className={darkMode ? "bg-slate-800/70 text-slate-400" : "bg-slate-50 text-slate-500"}>
                    <tr className="text-xs">
                      <th className="px-6 py-4 font-semibold">Transaction</th>
                      <th className="px-6 py-4 font-semibold">Date</th>
                      <th className="px-6 py-4 font-semibold">Category</th>
                      <th className="px-6 py-4 font-semibold">Type</th>
                      <th className="px-6 py-4 font-semibold">Amount</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.length === 0 ? (
                      <tr>
                        <td colSpan="7" className={`px-6 py-12 text-center text-sm ${mutedText}`}>
                          {transactions.length === 0 ? "No transactions yet. Click Add Transaction to get started." : "No transactions match your filters. Try clearing the filters."}
                        </td>
                      </tr>
                    ) : filteredTransactions.map((transaction) => {
                      const isIncome = transaction.type === "Income";
                      return (
                        <tr key={transaction.id} className={`border-t transition ${darkMode ? "border-slate-800 hover:bg-slate-800/50" : "border-slate-100 hover:bg-slate-50/70"}`}>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${isIncome ? "bg-emerald-50 text-emerald-600" : "bg-indigo-50 text-[#7566D9]"}`}>
                                {isIncome ? <BriefcaseBusiness size={18} /> : <ShoppingBag size={18} />}
                              </div>
                              <div>
                                <p className="text-sm font-semibold">{transaction.name}</p>
                                <p className={`mt-1 text-xs ${mutedText}`}>{transaction.notes || transaction.type}</p>
                              </div>
                            </div>
                          </td>
                          <td className={`px-6 py-4 text-sm ${mutedText}`}>{formatDate(transaction.date)}</td>
                          <td className="px-6 py-4"><span className={`rounded-lg px-3 py-1.5 text-xs font-medium ${darkMode ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-600"}`}>{transaction.category}</span></td>
                          <td className="px-6 py-4 text-sm">{transaction.type}</td>
                          <td className={`px-6 py-4 text-sm font-semibold ${isIncome ? "text-emerald-500" : "text-rose-500"}`}>{isIncome ? "+" : "-"}{formatCurrency(transaction.amount)}</td>
                          <td className="px-6 py-4"><span className={`rounded-full px-3 py-1 text-xs font-medium ${transaction.status === "Completed" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}>{transaction.status}</span></td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button onClick={() => setSelectedTransaction(transaction)} className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-[#7566D9] dark:hover:bg-slate-800" title="View transaction details" aria-label={`View details for ${transaction.name}`}><Eye size={17} /></button>
                              <button onClick={() => openEditModal(transaction)} className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-[#7566D9] dark:hover:bg-slate-800" title="Edit transaction" aria-label={`Edit ${transaction.name}`}><Pencil size={17} /></button>
                              <button onClick={() => handleDeleteTransaction(transaction.id)} className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-950/40" title="Delete transaction" aria-label={`Delete ${transaction.name}`}><Trash2 size={17} /></button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className={`border-t px-6 py-4 ${darkMode ? "border-slate-800" : "border-slate-100"}`}>
                <p className={`text-xs ${mutedText}`}>Showing {filteredTransactions.length} transaction(s). Use the filters above to narrow your results.</p>
              </div>
            </section>
          </div>
        ) : activePage === "Settings" ? (
          <div className="px-5 pb-8 pt-8 md:px-8 md:pb-10 md:pt-10">
            <div className="mb-8">
              <h1 className="text-2xl font-bold md:text-3xl">Settings</h1>
              <p className={`mt-2 text-sm ${mutedText}`}>Manage your profile, appearance and preferences.</p>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
              <section className={`rounded-2xl border p-6 shadow-sm xl:col-span-2 ${cardBackground}`}>
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-[#7566D9]"><Settings size={21} /></div>
                  <div><h2 className="font-bold">Profile information</h2><p className={`mt-1 text-xs ${mutedText}`}>Update the details shown in your account.</p></div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="text-sm font-medium">Full name
                    <input value={profileName} onChange={(event) => setProfileName(event.target.value)} className={`mt-2 w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`} placeholder="Enter your name" />
                  </label>
                  <label className="text-sm font-medium">Email address
                    <input type="email" value={profileEmail} onChange={(event) => setProfileEmail(event.target.value)} className={`mt-2 w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`} placeholder="name@example.com" />
                  </label>
                </div>
                {profileError && <p className="mt-3 text-sm text-rose-500">{profileError}</p>}
                <button onClick={handleSaveProfile} disabled={profileSaving} className="mt-5 rounded-xl bg-gradient-to-r from-[#172554] to-[#7566D9] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">{profileSaving ? "Saving..." : "Save Profile"}</button>
              </section>

              <section className={`rounded-2xl border p-6 shadow-sm ${cardBackground}`}>
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-violet-600"><Sun size={21} /></div>
                  <div><h2 className="font-bold">Appearance</h2><p className={`mt-1 text-xs ${mutedText}`}>Choose your preferred theme.</p></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => setDarkMode(false)} className={`rounded-xl border p-4 text-sm font-semibold transition ${!darkMode ? "border-[#7566D9] bg-indigo-50 text-[#5143B8]" : darkMode ? "border-slate-700 text-slate-300" : "border-slate-200"}`}><Sun size={20} className="mx-auto mb-2" />Light</button>
                  <button onClick={() => setDarkMode(true)} className={`rounded-xl border p-4 text-sm font-semibold transition ${darkMode ? "border-[#7566D9] bg-slate-800 text-white" : "border-slate-200 text-slate-600"}`}><Moon size={20} className="mx-auto mb-2" />Dark</button>
                </div>
                <p className={`mt-4 text-xs ${mutedText}`}>Your selection updates the app immediately.</p>
              </section>

              <section className={`rounded-2xl border p-6 shadow-sm xl:col-span-2 ${cardBackground}`}>
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-600"><Bell size={21} /></div>
                  <div><h2 className="font-bold">Notifications</h2><p className={`mt-1 text-xs ${mutedText}`}>Choose which demo notifications you want to see.</p></div>
                </div>
                {[
                  ["Transaction alerts", "Show a notification when a transaction is added.", transactionAlerts, setTransactionAlerts],
                  ["Budget reminders", "Show reminders about your monthly budgets.", budgetAlerts, setBudgetAlerts],
                  ["Weekly summary", "Enable a weekly financial summary preference.", weeklySummary, setWeeklySummary],
                ].map(([title, description, enabled, setter]) => (
                  <div key={title} className={`flex items-center justify-between gap-4 border-b py-4 last:border-0 ${darkMode ? "border-slate-700" : "border-slate-100"}`}>
                    <div><p className="text-sm font-semibold">{title}</p><p className={`mt-1 text-xs ${mutedText}`}>{description}</p></div>
                    <button type="button" role="switch" aria-checked={enabled} onClick={() => setter(!enabled)} className={`relative h-7 w-12 shrink-0 rounded-full transition ${enabled ? "bg-[#7566D9]" : "bg-slate-300"}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${enabled ? "left-6" : "left-1"}`} /></button>
                  </div>
                ))}
              </section>

              <section className={`rounded-2xl border p-6 shadow-sm ${cardBackground}`}>
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600"><Landmark size={21} /></div>
                  <div><h2 className="font-bold">Account & security</h2><p className={`mt-1 text-xs ${mutedText}`}>Your authenticated account information.</p></div>
                </div>
                <div className={`rounded-xl p-4 ${darkMode ? "bg-slate-800" : "bg-slate-50"}`}>
                  <p className={`text-xs ${mutedText}`}>Account status</p><p className="mt-1 text-sm font-semibold">Verified account</p>
                  <p className={`mt-3 text-xs ${mutedText}`}>Signed in as {currentUser?.email}. Your profile is managed securely through your account.</p>
                </div>
                <div className={`mt-5 border-t pt-5 ${darkMode ? "border-slate-700" : "border-slate-100"}`}>
                  <div className="mb-4">
                    <h3 className="font-semibold">Change password</h3>
                    <p className={`mt-1 text-xs ${mutedText}`}>Confirm your current password before choosing a new one.</p>
                  </div>
                  <form onSubmit={handleChangePassword} className="space-y-3">
                    {[
                      { key: "current", label: "Current password", value: currentPassword, setter: setCurrentPassword, visible: showPasswords.current },
                      { key: "next", label: "New password", value: newPassword, setter: setNewPassword, visible: showPasswords.next },
                      { key: "confirm", label: "Confirm new password", value: confirmPassword, setter: setConfirmPassword, visible: showPasswords.confirm },
                    ].map((field) => (
                      <label key={field.key} className="block text-xs font-medium">
                        {field.label}
                        <div className="relative mt-1.5">
                          <input
                            type={field.visible ? "text" : "password"}
                            value={field.value}
                            onChange={(event) => field.setter(event.target.value)}
                            autoComplete={field.key === "current" ? "current-password" : "new-password"}
                            minLength={field.key === "current" ? undefined : 8}
                            maxLength={72}
                            required
                            className={`w-full rounded-xl border py-2.5 pl-3 pr-11 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`}
                            placeholder={field.label}
                          />
                          <button type="button" onClick={() => setShowPasswords((previous) => ({ ...previous, [field.key]: !previous[field.key] }))} className={`absolute right-3 top-1/2 -translate-y-1/2 ${mutedText}`} aria-label={field.visible ? "Hide password" : "Show password"}>
                            {field.visible ? <EyeOff size={17} /> : <Eye size={17} />}
                          </button>
                        </div>
                      </label>
                    ))}
                    <p className={`text-xs ${mutedText}`}>Use a new password between 8 and 72 characters.</p>
                    {passwordError && <p role="alert" className="text-sm text-rose-500">{passwordError}</p>}
                    <button type="submit" disabled={passwordSaving} className="w-full rounded-xl bg-gradient-to-r from-[#172554] to-[#7566D9] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">
                      {passwordSaving ? "Updating password..." : "Update Password"}
                    </button>
                  </form>
                </div>
                <button onClick={handleLogout} className="mt-4 w-full rounded-xl border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-50">Log out</button>
              </section>
            </div>
          </div>
        ) : activePage === "Help & Support" ? (
          <div className="px-5 pb-8 pt-8 md:px-8 md:pb-10 md:pt-10">
            <div className="mb-8">
              <h1 className="text-2xl font-bold md:text-3xl">Help &amp; Support</h1>
              <p className={`mt-2 text-sm ${mutedText}`}>Find answers, learn how to use FinTrack, or prepare a support request.</p>
            </div>

            <section className={`mb-7 rounded-2xl bg-gradient-to-r from-[#172554] to-[#7566D9] p-6 text-white shadow-lg md:p-8`}>
              <div className="max-w-2xl">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white/15"><Headphones size={23} /></div>
                <h2 className="text-2xl font-bold md:text-3xl">How can we help you?</h2>
                <p className="mt-2 text-sm leading-6 text-indigo-100">Explore common questions and quick guides to get the most out of your personal finance dashboard.</p>
              </div>
            </section>

            <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { title: "Frequently Asked Questions", detail: "Quick answers to common questions.", icon: CircleHelp, target: "faq" },
                { title: "Help Guides", detail: "Learn the main FinTrack features.", icon: BookOpen, target: "guides" },
                { title: "Contact Support", detail: "Prepare a message for the support team.", icon: Mail, target: "contact" },
                { title: "Security & Account", detail: "Understand account and data safety.", icon: ShieldCheck, target: "security" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.target} type="button" onClick={() => document.getElementById(`support-${item.target}`)?.scrollIntoView({ behavior: "smooth", block: "start" })} className={`rounded-2xl border p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#7566D9] hover:shadow-md ${cardBackground}`}>
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-[#7566D9]"><Icon size={21} /></div>
                    <h3 className="text-sm font-bold">{item.title}</h3>
                    <p className={`mt-2 text-xs leading-5 ${mutedText}`}>{item.detail}</p>
                  </button>
                );
              })}
            </div>

            <section id="support-faq" className={`mb-7 scroll-mt-24 rounded-2xl border p-5 shadow-sm md:p-6 ${cardBackground}`}>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-[#7566D9]"><CircleHelp size={21} /></div>
                <div><h2 className="font-bold">Frequently Asked Questions</h2><p className={`mt-1 text-xs ${mutedText}`}>Answers to common questions about using FinTrack.</p></div>
              </div>
              {[
                ["How do I add a transaction?", "Open Dashboard or Transactions and select Add Transaction. Enter the title, amount, type, category and date, then save. The transaction is sent to your account through the backend."],
                ["Can I edit or delete a transaction?", "Yes. Open Transactions and use the pencil icon to edit or the bin icon to delete a transaction. Review the details before saving or deleting."],
                ["Why do my totals change?", "Your balance, income, expenses and savings summaries are calculated from the transactions currently loaded for your account."],
                ["Can another user see my transactions?", "FinTrack uses login authentication and account-specific transaction data. Backend ownership checks should be enforced for every transaction operation."],
                ["What happens if I refresh the page?", "Your saved transactions are loaded again from the backend after the page refreshes. Keep your login session active to access your account."],
              ].map(([question, answer], index) => (
                <div key={question} className={`border-t py-4 ${darkMode ? "border-slate-700" : "border-slate-100"}`}>
                  <button type="button" onClick={() => setExpandedFaq(expandedFaq === index ? -1 : index)} aria-expanded={expandedFaq === index} className="flex w-full items-center justify-between gap-4 text-left">
                    <span className="text-sm font-semibold">{question}</span>
                    <ChevronDown size={18} className={`shrink-0 text-[#7566D9] transition-transform ${expandedFaq === index ? "rotate-180" : ""}`} />
                  </button>
                  {expandedFaq === index && <p className={`mt-3 pr-7 text-sm leading-6 ${mutedText}`}>{answer}</p>}
                </div>
              ))}
            </section>

            <section id="support-guides" className={`mb-7 scroll-mt-24 rounded-2xl border p-5 shadow-sm md:p-6 ${cardBackground}`}>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><BookOpen size={21} /></div>
                <div><h2 className="font-bold">Quick Help Guides</h2><p className={`mt-1 text-xs ${mutedText}`}>Simple steps to use the main features.</p></div>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[
                  ["Manage transactions", "Add a transaction, choose Income or Expense, select a category and date, then save. Use the Transactions page to search, filter, edit or delete entries."],
                  ["Understand your dashboard", "Review Total Balance, Total Income, Total Expenses and Total Savings. Charts and summaries update when your transaction list changes."],
                  ["Use budgets", "Open Budgets to review category limits and spending progress. Budget entries are currently demo data stored in the frontend session."],
                  ["Change the appearance", "Use the moon or sun control in the top bar, or open Settings and choose Light or Dark mode."],
                ].map(([title, description], index) => (
                  <div key={title} className={`rounded-xl p-4 ${darkMode ? "bg-slate-800/70" : "bg-slate-50"}`}>
                    <div className="mb-2 flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#7566D9] text-xs font-bold text-white">{index + 1}</span><h3 className="text-sm font-semibold">{title}</h3></div>
                    <p className={`text-xs leading-6 ${mutedText}`}>{description}</p>
                  </div>
                ))}
              </div>
            </section>

            <div className="grid grid-cols-1 gap-7 xl:grid-cols-2">
              <section id="support-contact" className={`scroll-mt-24 rounded-2xl border p-5 shadow-sm md:p-6 ${cardBackground}`}>
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-[#7566D9]"><Mail size={21} /></div>
                  <div><h2 className="font-bold">Contact Support</h2><p className={`mt-1 text-xs ${mutedText}`}>Prepare a message about an issue or question.</p></div>
                </div>
                <form onSubmit={(event) => { event.preventDefault(); setToast("Your support request is validated. Connect an email or support API to send it."); }} className="space-y-4">
                  <label className="block text-sm font-medium">Your name<input required value={supportForm.name} onChange={(event) => setSupportForm({ ...supportForm, name: event.target.value })} className={`mt-2 w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`} placeholder="Enter your name" /></label>
                  <label className="block text-sm font-medium">Email address<input required type="email" value={supportForm.email} onChange={(event) => setSupportForm({ ...supportForm, email: event.target.value })} className={`mt-2 w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`} placeholder="name@example.com" /></label>
                  <label className="block text-sm font-medium">Topic<select value={supportForm.topic} onChange={(event) => setSupportForm({ ...supportForm, topic: event.target.value })} className={`mt-2 w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`}><option>Transactions</option><option>Login and account</option><option>Budgets and analytics</option><option>Technical issue</option><option>Other</option></select></label>
                  <label className="block text-sm font-medium">How can we help?<textarea required minLength={10} rows={4} value={supportForm.message} onChange={(event) => setSupportForm({ ...supportForm, message: event.target.value })} className={`mt-2 w-full resize-y rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`} placeholder="Describe your question or issue (at least 10 characters)." /></label>
                  <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#172554] to-[#7566D9] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"><Send size={17} /> Validate support request</button>
                  <p className={`text-xs leading-5 ${mutedText}`}>This is currently a frontend form demo. It validates your message but does not send or store it yet; email or backend support integration is a future step.</p>
                </form>
              </section>

              <section id="support-security" className={`scroll-mt-24 rounded-2xl border p-5 shadow-sm md:p-6 ${cardBackground}`}>
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><ShieldCheck size={21} /></div>
                  <div><h2 className="font-bold">Support Information &amp; Security</h2><p className={`mt-1 text-xs ${mutedText}`}>Important information about your account.</p></div>
                </div>
                <div className={`rounded-xl p-4 ${darkMode ? "bg-slate-800/70" : "bg-slate-50"}`}>
                  <div className="flex items-start gap-3"><ShieldCheck size={19} className="mt-0.5 shrink-0 text-emerald-500" /><div><h3 className="text-sm font-semibold">Keep your account secure</h3><p className={`mt-1 text-xs leading-6 ${mutedText}`}>Use a unique password, log out when using a shared computer, and never share your password or authentication token.</p></div></div>
                </div>
                <div className={`mt-4 rounded-xl border p-4 ${darkMode ? "border-slate-700" : "border-slate-100"}`}>
                  <div className="flex items-center gap-2"><MessageCircle size={18} className="text-[#7566D9]" /><h3 className="text-sm font-semibold">Need more help?</h3></div>
                  <p className={`mt-2 text-xs leading-6 ${mutedText}`}>Use the contact form to describe your issue. FinTrack's support email and live response service have not been configured yet.</p>
                </div>
                <div className={`mt-4 rounded-xl border p-4 ${darkMode ? "border-slate-700" : "border-slate-100"}`}>
                  <p className={`text-xs ${mutedText}`}>Signed in as</p><p className="mt-1 text-sm font-semibold">{currentUser.name}</p><p className={`text-xs ${mutedText}`}>{currentUser.email}</p>
                </div>
              </section>
            </div>
          </div>
        ) : (
        <div className="px-5 pb-8 pt-8 md:px-8 md:pb-10 md:pt-10">
          {/* Page heading */}
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold md:text-3xl">
                Financial Overview
              </h1>
              <p className={`mt-1 text-sm ${mutedText}`}>
                Track, manage and understand your money.
              </p>
            </div>

            <button
              onClick={openAddModal}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#172554] to-[#7566D9] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-900/15 transition hover:opacity-90"
            >
              <Plus size={19} />
              Add Transaction
            </button>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className={`rounded-2xl border p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md ${cardBackground}`}
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}
                    >
                      <Icon size={21} />
                    </div>
                    <MoreHorizontal size={20} className={mutedText} />
                  </div>

                  <p className={`mt-5 text-sm ${mutedText}`}>
                    {card.title}
                  </p>
                  <h3 className="mt-1 text-2xl font-bold tracking-tight">
                    {formatCurrency(card.amount)}
                  </h3>
                  <p className={`mt-2 text-xs ${mutedText}`}>
                    {card.change}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Analytics and accounts */}
          <div className="mt-7 grid grid-cols-1 gap-6 xl:grid-cols-3">
            <section
              className={`rounded-2xl border p-5 shadow-sm xl:col-span-2 md:p-6 ${cardBackground}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold">Income & Expenses</h3>
                  <p className={`mt-1 text-xs ${mutedText}`}>
                    Your financial activity overview
                  </p>
                </div>
                <button
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                    darkMode
                      ? "border-slate-700 text-slate-300"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  This month <ChevronDown size={15} />
                </button>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div>
                  <p className={`text-xs ${mutedText}`}>Income</p>
                  <p className="mt-1 text-lg font-bold text-emerald-500">
                    {formatCurrency(income)}
                  </p>
                </div>
                <div>
                  <p className={`text-xs ${mutedText}`}>Expenses</p>
                  <p className="mt-1 text-lg font-bold text-rose-500">
                    {formatCurrency(expenses)}
                  </p>
                </div>
              </div>

              <div className="mt-6 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={monthlyChartData}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke={darkMode ? "#334155" : "#E2E8F0"}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: darkMode ? "#94A3B8" : "#64748B", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(value) =>
                        value >= 1000 ? `₹${Math.round(value / 1000)}k` : `₹${value}`
                      }
                      tick={{ fill: darkMode ? "#94A3B8" : "#64748B", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      width={52}
                    />
                    <Tooltip
                      formatter={(value, name) => [formatCurrency(value), name]}
                      contentStyle={{
                        backgroundColor: darkMode ? "#0F172A" : "#FFFFFF",
                        border: `1px solid ${darkMode ? "#334155" : "#E2E8F0"}`,
                        borderRadius: "12px",
                        color: darkMode ? "#F8FAFC" : "#1E293B",
                      }}
                    />
                    <Legend />
                    <Bar
                      dataKey="income"
                      name="Income"
                      fill="#10B981"
                      radius={[5, 5, 0, 0]}
                    />
                    <Bar
                      dataKey="expenses"
                      name="Expenses"
                      fill="#7566D9"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className={`mt-2 text-xs ${mutedText}`}>
                Monthly totals for {chartYear}, calculated from your transactions.
              </p>
            </section>

            <section
              className={`rounded-2xl border p-5 shadow-sm md:p-6 ${cardBackground}`}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold">My Cards & Accounts</h3>
                  <p className={`mt-1 text-xs ${mutedText}`}>Manage your saved demo accounts</p>
                </div>
                <button onClick={() => { setAccountForm({ name: "", holder: "", last4: "", type: "Bank Account", balance: "" }); setAccountError(""); setAccountModalOpen(true); }} className="flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-[#7566D9] hover:bg-indigo-100 dark:bg-slate-800 dark:hover:bg-slate-700">
                  <Plus size={15} /> Add
                </button>
              </div>

              <div className="mt-5 space-y-3">
                {accountsLoading ? (
                  <div className={`rounded-xl border border-dashed p-6 text-center text-sm ${mutedText}`}>Loading accounts...</div>
                ) : accounts.length === 0 ? (
                  <div className={`rounded-xl border border-dashed p-6 text-center text-sm ${mutedText}`}>No cards or accounts added yet.</div>
                ) : accounts.map((account, index) => (
                  <div key={account.id} className="rounded-2xl bg-gradient-to-br from-[#172554] to-[#7566D9] p-4 text-white shadow-lg">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2"><Landmark size={20} /><span className="text-sm font-semibold">{account.name}</span></div>
                      <button onClick={() => { handleDeleteAccount(account.id); }} className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white" aria-label={`Remove ${account.name}`} title="Remove account"><Trash2 size={16} /></button>
                    </div>
                    <p className="mt-5 text-lg tracking-[0.18em]">•••• •••• •••• {account.last4 || "0000"}</p>
                    <div className="mt-4 flex items-end justify-between gap-3">
                      <div><p className="text-[10px] uppercase tracking-wider text-indigo-200">Account holder</p><p className="mt-1 text-xs font-semibold">{account.holder || "Not provided"}</p></div>
                      <div className="text-right"><p className="text-[10px] text-indigo-200">{account.type}</p><p className="mt-1 text-sm font-bold">{formatCurrency(account.balance)}</p></div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between">
                <p className={`text-xs ${mutedText}`}>Dashboard balance</p>
                <p className="font-bold">{formatCurrency(balance)}</p>
              </div>
            </section>
          </div>

          {/* Detailed analytics charts */}
          <div className="mt-7 grid grid-cols-1 gap-6 xl:grid-cols-2">
            <section
              className={`rounded-2xl border p-5 shadow-sm md:p-6 ${cardBackground}`}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold">Expense Breakdown</h3>
                  <p className={`mt-1 text-xs ${mutedText}`}>
                    Where your money is going by category
                  </p>
                </div>
                <div className="rounded-xl bg-purple-50 p-3 text-[#7566D9]">
                  <ChartNoAxesCombined size={20} />
                </div>
              </div>

              {expenseCategoryData.length === 0 ? (
                <div className={`flex h-64 items-center justify-center text-sm ${mutedText}`}>
                  Add an expense to see your category breakdown.
                </div>
              ) : (
                <>
                  <div className="mt-4 h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={expenseCategoryData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={88}
                          innerRadius={48}
                          paddingAngle={3}
                        >
                          {expenseCategoryData.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={chartColors[index % chartColors.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) => formatCurrency(value)}
                          contentStyle={{
                            backgroundColor: darkMode ? "#0F172A" : "#FFFFFF",
                            border: `1px solid ${darkMode ? "#334155" : "#E2E8F0"}`,
                            borderRadius: "12px",
                            color: darkMode ? "#F8FAFC" : "#1E293B",
                          }}
                        />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <p className={`text-center text-xs ${mutedText}`}>
                    Total expenses: {formatCurrency(expenses)}
                  </p>
                </>
              )}
            </section>

            <section
              className={`rounded-2xl border p-5 shadow-sm md:p-6 ${cardBackground}`}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold">Spending Trends</h3>
                  <p className={`mt-1 text-xs ${mutedText}`}>
                    Monthly expense movement during {chartYear}
                  </p>
                </div>
                <div className="rounded-xl bg-indigo-50 p-3 text-[#7566D9]">
                  <TrendingDown size={20} />
                </div>
              </div>

              <div className="mt-6 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={spendingTrendData}
                    margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke={darkMode ? "#334155" : "#E2E8F0"}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: darkMode ? "#94A3B8" : "#64748B", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(value) =>
                        value >= 1000 ? `₹${Math.round(value / 1000)}k` : `₹${value}`
                      }
                      tick={{ fill: darkMode ? "#94A3B8" : "#64748B", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      width={52}
                    />
                    <Tooltip
                      formatter={(value) => [formatCurrency(value), "Expenses"]}
                      contentStyle={{
                        backgroundColor: darkMode ? "#0F172A" : "#FFFFFF",
                        border: `1px solid ${darkMode ? "#334155" : "#E2E8F0"}`,
                        borderRadius: "12px",
                        color: darkMode ? "#F8FAFC" : "#1E293B",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="spending"
                      name="Expenses"
                      stroke="#7566D9"
                      strokeWidth={3}
                      dot={{ r: 3, fill: "#7566D9" }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <p className={`mt-2 text-xs ${mutedText}`}>
                The charts refresh automatically when transactions are added or deleted.
              </p>
            </section>
          </div>

          {/* Budget Management */}
          <section className={`mt-7 rounded-2xl border p-5 shadow-sm md:p-6 ${cardBackground}`}>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-bold">Budget Management</h3>
                <p className={`mt-1 text-xs ${mutedText}`}>Set monthly spending limits and keep track of your expenses.</p>
              </div>
              <button onClick={() => { setBudgetForm({ category: "", limit: "" }); setBudgetError(""); setBudgetModalOpen(true); }} className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#172554] to-[#7566D9] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90">
                <Plus size={17} /> Add Budget
              </button>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className={`rounded-xl p-4 ${darkMode ? "bg-slate-800" : "bg-slate-50"}`}><p className={`text-xs ${mutedText}`}>Total budget</p><p className="mt-1 text-lg font-bold">{formatCurrency(totalBudgetLimit)}</p></div>
              <div className={`rounded-xl p-4 ${darkMode ? "bg-slate-800" : "bg-slate-50"}`}><p className={`text-xs ${mutedText}`}>Total spent</p><p className="mt-1 text-lg font-bold text-rose-500">{formatCurrency(totalBudgetSpent)}</p></div>
              <div className={`rounded-xl p-4 ${darkMode ? "bg-slate-800" : "bg-slate-50"}`}><p className={`text-xs ${mutedText}`}>Remaining budget</p><p className={`mt-1 text-lg font-bold ${totalBudgetRemaining < 0 ? "text-rose-500" : "text-emerald-500"}`}>{formatCurrency(totalBudgetRemaining)}</p></div>
            </div>
            {budgetRows.length === 0 ? (
              <p className={`mt-6 rounded-xl border border-dashed p-8 text-center text-sm ${mutedText}`}>No budgets yet. Select Add Budget to create your first monthly spending limit.</p>
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
                {budgetRows.map((budget) => {
                  const overBudget = budget.spent > budget.limit;
                  const nearLimit = budget.percentage >= 80;
                  return (
                    <div key={budget.id} className={`rounded-xl border p-4 ${darkMode ? "border-slate-700 bg-slate-800/50" : "border-slate-100 bg-white"}`}>
                      <div className="flex items-start justify-between gap-3"><div><p className="font-semibold">{budget.category}</p><p className={`mt-1 text-xs ${mutedText}`}>{formatCurrency(budget.spent)} spent of {formatCurrency(budget.limit)}</p></div><button onClick={() => handleDeleteBudget(budget.id)} className={`rounded-lg p-2 ${darkMode ? "text-slate-400 hover:bg-slate-700" : "text-slate-400 hover:bg-slate-100"}`} aria-label={`Remove ${budget.category} budget`} title="Remove budget"><Trash2 size={16} /></button></div>
                      <div className={`mt-4 h-2.5 overflow-hidden rounded-full ${darkMode ? "bg-slate-700" : "bg-slate-100"}`}><div className={`h-full rounded-full transition-all ${overBudget ? "bg-rose-500" : nearLimit ? "bg-amber-500" : "bg-[#7566D9]"}`} style={{ width: `${Math.min(budget.percentage, 100)}%` }} /></div>
                      <div className="mt-2 flex items-center justify-between gap-3 text-xs"><span className={overBudget ? "font-semibold text-rose-500" : nearLimit ? "font-semibold text-amber-500" : mutedText}>{overBudget ? `Over budget by ${formatCurrency(Math.abs(budget.remaining))}` : nearLimit ? "Budget nearly reached" : `${Math.round(budget.percentage)}% used`}</span><span className={mutedText}>{overBudget ? "0% left" : `${formatCurrency(budget.remaining)} left`}</span></div>
                    </div>
                  );
                })}
              </div>
            )}
            <p className={`mt-4 text-xs ${mutedText}`}>Budget progress uses expense transactions dated in the current month and updates automatically when transactions are added or deleted.</p>
          </section>

          {/* Recent transactions */}
          <section
            className={`mt-7 overflow-hidden rounded-2xl border shadow-sm ${cardBackground}`}
          >
            <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center md:px-6">
              <div>
                <h3 className="font-bold">Transaction History</h3>
                <p className={`mt-1 text-xs ${mutedText}`}>
                  View and manage all your income and expenses
                </p>
              </div>

              <button
                onClick={openAddModal}
                className="flex items-center gap-2 self-start rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-[#7566D9] hover:bg-indigo-100 dark:bg-slate-800 dark:hover:bg-slate-700"
              >
                <Plus size={15} />
                Add New
              </button>
            </div>

            {/* Transaction filters */}
            <div
              className={`grid grid-cols-1 gap-3 border-t px-5 py-4 sm:grid-cols-2 lg:grid-cols-6 md:px-6 ${
                darkMode ? "border-slate-800" : "border-slate-100"
              }`}
            >
              <div className="relative sm:col-span-2 lg:col-span-1">
                <Search
                  size={16}
                  className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${mutedText}`}
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search transactions"
                  aria-label="Search transactions"
                  className={`w-full rounded-xl border py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`}
                />
              </div>

              <select
                value={typeFilter}
                onChange={(event) => setTypeFilter(event.target.value)}
                aria-label="Filter by transaction type"
                className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`}
              >
                <option value="All">All Types</option>
                <option value="Income">Income</option>
                <option value="Expense">Expense</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                aria-label="Filter by category"
                className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`}
              >
                <option value="All">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                aria-label="Filter from date"
                title="From date"
                className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`}
              />

              <div className="flex gap-2">
                <input
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                  aria-label="Filter to date"
                  title="To date"
                  className={`min-w-0 flex-1 rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`}
                />
                <button
                  type="button"
                  onClick={clearTransactionFilters}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition hover:border-[#7566D9] hover:text-[#7566D9] ${
                    darkMode
                      ? "border-slate-700 text-slate-300"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  Clear
                </button>
              </div>
              <select
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                aria-label="Sort transactions"
                title="Sort transactions"
                className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`}
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="highest">Highest amount</option>
                <option value="lowest">Lowest amount</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead
                  className={
                    darkMode
                      ? "bg-slate-800/70 text-slate-400"
                      : "bg-slate-50 text-slate-500"
                  }
                >
                  <tr className="text-xs">
                    <th className="px-6 py-4 font-semibold">Transaction</th>
                    <th className="px-6 py-4 font-semibold">Date</th>
                    <th className="px-6 py-4 font-semibold">Category</th>
                    <th className="px-6 py-4 font-semibold">Amount</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 text-right font-semibold">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td
                        colSpan="6"
                        className={`px-6 py-10 text-center text-sm ${mutedText}`}
                      >
                        {transactions.length === 0
                          ? "No transactions yet. Click Add Transaction to get started."
                          : "No transactions match your filters. Try changing or clearing the filters."}
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((transaction) => {
                      const isIncome = transaction.type === "Income";

                      return (
                        <tr
                          key={transaction.id}
                          className={`border-t transition ${
                            darkMode
                              ? "border-slate-800 hover:bg-slate-800/50"
                              : "border-slate-100 hover:bg-slate-50/70"
                          }`}
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div
                                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                                  isIncome
                                    ? "bg-emerald-50 text-emerald-600"
                                    : "bg-indigo-50 text-[#7566D9]"
                                }`}
                              >
                                {isIncome ? (
                                  <BriefcaseBusiness size={18} />
                                ) : (
                                  <ShoppingBag size={18} />
                                )}
                              </div>
                              <div>
                                <p className="text-sm font-semibold">
                                  {transaction.name}
                                </p>
                                <p className={`mt-1 text-xs ${mutedText}`}>
                                  {transaction.notes || transaction.type}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className={`px-6 py-4 text-sm ${mutedText}`}>
                            {formatDate(transaction.date)}
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                                darkMode
                                  ? "bg-slate-800 text-slate-300"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {transaction.category}
                            </span>
                          </td>

                          <td
                            className={`px-6 py-4 text-sm font-semibold ${
                              isIncome ? "text-emerald-500" : "text-rose-500"
                            }`}
                          >
                            {isIncome ? "+" : "-"}
                            {formatCurrency(transaction.amount)}
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-medium ${
                                transaction.status === "Completed"
                                  ? "bg-emerald-50 text-emerald-600"
                                  : "bg-amber-50 text-amber-600"
                              }`}
                            >
                              {transaction.status}
                            </span>
                          </td>

                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => setSelectedTransaction(transaction)}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-[#7566D9] dark:hover:bg-slate-800"
                                title="View transaction details"
                                aria-label={`View details for ${transaction.name}`}
                              >
                                <Eye size={17} />
                              </button>
                              <button
                                onClick={() => openEditModal(transaction)}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-[#7566D9] dark:hover:bg-slate-800"
                                title="Edit transaction"
                                aria-label={`Edit ${transaction.name}`}
                              >
                                <Pencil size={17} />
                              </button>
                              <button
                                onClick={() => handleDeleteTransaction(transaction.id)}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-950/40"
                                title="Delete transaction"
                                aria-label={`Delete ${transaction.name}`}
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div
              className={`border-t px-6 py-4 ${
                darkMode ? "border-slate-800" : "border-slate-100"
              }`}
            >
              <p className={`text-xs ${mutedText}`}>
                Showing {filteredTransactions.length} of{" "}
                {filteredTransactions.length} matching transactions
                {filteredTransactions.length !== transactions.length &&
                  ` (from ${transactions.length} total)`}
              </p>
            </div>
          </section>

          {/* Bottom cards */}
          <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2">
            <section
              className={`rounded-2xl border p-5 shadow-sm ${cardBackground}`}
            >
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-indigo-50 p-3 text-[#7566D9]">
                  <Zap size={21} />
                </div>
                <div>
                  <h3 className="font-bold">Quick Actions</h3>
                  <p className={`text-xs ${mutedText}`}>
                    Manage your finances quickly
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    setFormData((previous) => ({
                      ...previous,
                      type: "Income",
                    }));
                    openAddModal();
                    setFormData((previous) => ({
                      ...previous,
                      type: "Income",
                    }));
                  }}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-medium transition ${
                    darkMode
                      ? "border-slate-700 hover:bg-slate-800"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <ArrowDownRight size={17} className="text-emerald-500" />
                  Add Income
                </button>

                <button
                  onClick={openAddModal}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-medium transition ${
                    darkMode
                      ? "border-slate-700 hover:bg-slate-800"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <ArrowUpRight size={17} className="text-rose-500" />
                  Add Expense
                </button>
              </div>
            </section>

            <section
              className={`rounded-2xl border p-5 shadow-sm ${cardBackground}`}
            >
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                  <PiggyBank size={21} />
                </div>
                <div>
                  <h3 className="font-bold">Financial Tip</h3>
                  <p className={`text-xs ${mutedText}`}>
                    A small habit can make a big difference.
                  </p>
                </div>
              </div>

              <p className={`mt-5 text-sm leading-6 ${mutedText}`}>
                Try tracking every expense, even the small ones. Reviewing
                your spending regularly can help you understand where your
                money goes and plan your savings better.
              </p>
            </section>
          </div>
        </div>
        )}
      </main>

      {/* Add Transaction Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setModalOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="transaction-modal-title"
            className={`my-auto w-full max-w-lg rounded-2xl border p-6 shadow-2xl ${
              darkMode
                ? "border-slate-700 bg-slate-900 text-white"
                : "border-slate-100 bg-white text-slate-800"
            }`}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2
                  id="transaction-modal-title"
                  className="text-xl font-bold"
                >
                  {editingTransactionId ? "Edit Transaction" : "Add Transaction"}
                </h2>
                <p className={`mt-1 text-xs ${mutedText}`}>
                  Enter the details of your transaction.
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className={`rounded-xl p-2 ${
                  darkMode
                    ? "hover:bg-slate-800"
                    : "hover:bg-slate-100"
                }`}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddTransaction} className="space-y-4">
              {/* Transaction type */}
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Transaction Type
                </label>

                <div className="grid grid-cols-2 gap-3">
                  {["Income", "Expense"].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() =>
                        setFormData((previous) => ({
                          ...previous,
                          type,
                        }))
                      }
                      className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${
                        formData.type === type
                          ? type === "Income"
                            ? "border-emerald-500 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40"
                            : "border-rose-500 bg-rose-50 text-rose-600 dark:bg-rose-950/40"
                          : darkMode
                            ? "border-slate-700 text-slate-300"
                            : "border-slate-200 text-slate-500"
                      }`}
                    >
                      {type === "Income" ? (
                        <TrendingUp size={17} />
                      ) : (
                        <TrendingDown size={17} />
                      )}
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name */}
              <div>
                <label
                  htmlFor="transaction-name"
                  className="mb-2 block text-sm font-semibold"
                >
                  Transaction Name
                </label>
                <input
                  id="transaction-name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Grocery shopping"
                  className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-[#7566D9] focus:ring-2 focus:ring-[#7566D9]/20 ${inputBackground}`}
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-rose-500">{errors.name}</p>
                )}
              </div>

              {/* Amount and category */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="transaction-amount"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Amount (₹)
                  </label>
                  <input
                    id="transaction-amount"
                    name="amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={formData.amount}
                    onChange={handleInputChange}
                    placeholder="Enter amount"
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-[#7566D9] focus:ring-2 focus:ring-[#7566D9]/20 ${inputBackground}`}
                  />
                  {errors.amount && (
                    <p className="mt-1 text-xs text-rose-500">
                      {errors.amount}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="transaction-category"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Category
                  </label>
                  <select
                    id="transaction-category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className={`w-full rounded-xl border px-3 py-3 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`}
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                  {errors.category && (
                    <p className="mt-1 text-xs text-rose-500">
                      {errors.category}
                    </p>
                  )}
                </div>
              </div>

              {/* Date */}
              <div>
                <label
                  htmlFor="transaction-date"
                  className="mb-2 block text-sm font-semibold"
                >
                  Transaction Date
                </label>
                <div className="relative">
                  <CalendarDays
                    size={17}
                    className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 ${mutedText}`}
                  />
                  <input
                    id="transaction-date"
                    name="date"
                    type="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    className={`w-full rounded-xl border py-3 pl-11 pr-4 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`}
                  />
                </div>
                {errors.date && (
                  <p className="mt-1 text-xs text-rose-500">{errors.date}</p>
                )}
              </div>

              {/* Notes */}
              <div>
                <label
                  htmlFor="transaction-notes"
                  className="mb-2 block text-sm font-semibold"
                >
                  Notes <span className={`font-normal ${mutedText}`}>(Optional)</span>
                </label>
                <textarea
                  id="transaction-notes"
                  name="notes"
                  rows="2"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="Add a short description..."
                  className={`w-full resize-none rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`}
                />
              </div>

              {/* Form buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className={`flex-1 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                    darkMode
                      ? "border-slate-700 hover:bg-slate-800"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={transactionSaving}
                  className="flex-1 rounded-xl bg-gradient-to-r from-[#172554] to-[#7566D9] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {transactionSaving ? "Saving..." : editingTransactionId ? "Update Transaction" : "Save Transaction"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add card or account modal */}
      {accountModalOpen && (
        <div className="fixed inset-0 z-[66] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) setAccountModalOpen(false); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="account-modal-title" className={`my-auto w-full max-w-md rounded-2xl border p-6 shadow-2xl ${darkMode ? "border-slate-700 bg-slate-900 text-white" : "border-slate-100 bg-white text-slate-800"}`}>
            <div className="mb-5 flex items-center justify-between"><div><h2 id="account-modal-title" className="text-xl font-bold">Add Card or Account</h2><p className={`mt-1 text-xs ${mutedText}`}>Use demo details only. Do not enter a full card number.</p></div><button onClick={() => setAccountModalOpen(false)} className={`rounded-xl p-2 ${darkMode ? "hover:bg-slate-800" : "hover:bg-slate-100"}`} aria-label="Close account form"><X size={20} /></button></div>
            <form onSubmit={handleAddAccount} className="space-y-4">
              <div><label htmlFor="account-name" className="mb-2 block text-sm font-semibold">Bank / Account Name</label><input id="account-name" value={accountForm.name} onChange={event => setAccountForm(previous => ({ ...previous, name: event.target.value }))} placeholder="e.g. HDFC Savings" className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`} /></div>
              <div><label htmlFor="account-holder" className="mb-2 block text-sm font-semibold">Account Holder</label><input id="account-holder" value={accountForm.holder} onChange={event => setAccountForm(previous => ({ ...previous, holder: event.target.value }))} placeholder="Enter account holder name" className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`} /></div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><div><label htmlFor="account-type" className="mb-2 block text-sm font-semibold">Account Type</label><select id="account-type" value={accountForm.type} onChange={event => setAccountForm(previous => ({ ...previous, type: event.target.value }))} className={`w-full rounded-xl border px-3 py-3 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`}><option>Bank Account</option><option>Debit Card</option><option>Credit Card</option><option>Wallet</option></select></div><div><label htmlFor="account-last4" className="mb-2 block text-sm font-semibold">Last 4 digits</label><input id="account-last4" inputMode="numeric" maxLength="4" value={accountForm.last4} onChange={event => setAccountForm(previous => ({ ...previous, last4: event.target.value.replace(/\D/g, "").slice(0, 4) }))} placeholder="4829" className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`} /></div></div>
              <div><label htmlFor="account-balance" className="mb-2 block text-sm font-semibold">Displayed Balance (₹)</label><input id="account-balance" type="number" min="0" step="0.01" value={accountForm.balance} onChange={event => setAccountForm(previous => ({ ...previous, balance: event.target.value }))} placeholder="e.g. 25000" className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`} /></div>
              {accountError && <p className="text-xs text-rose-500">{accountError}</p>}
              <div className="flex gap-3 pt-2"><button type="button" onClick={() => setAccountModalOpen(false)} className={`flex-1 rounded-xl border px-4 py-3 text-sm font-semibold ${darkMode ? "border-slate-700 hover:bg-slate-800" : "border-slate-200 hover:bg-slate-50"}`}>Cancel</button><button type="submit" disabled={accountSaving} className="flex-1 rounded-xl bg-gradient-to-r from-[#172554] to-[#7566D9] px-4 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">{accountSaving ? "Saving..." : "Save Account"}</button></div>
            </form>
          </div>
        </div>
      )}

      {/* Add or update budget modal */}
      {budgetModalOpen && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) setBudgetModalOpen(false); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="budget-modal-title" className={`my-auto w-full max-w-md rounded-2xl border p-6 shadow-2xl ${darkMode ? "border-slate-700 bg-slate-900 text-white" : "border-slate-100 bg-white text-slate-800"}`}>
            <div className="mb-5 flex items-center justify-between"><div><h2 id="budget-modal-title" className="text-xl font-bold">Create Monthly Budget</h2><p className={`mt-1 text-xs ${mutedText}`}>Set a spending limit for a category.</p></div><button onClick={() => setBudgetModalOpen(false)} className={`rounded-xl p-2 ${darkMode ? "hover:bg-slate-800" : "hover:bg-slate-100"}`} aria-label="Close budget form"><X size={20} /></button></div>
            <form onSubmit={handleSaveBudget} className="space-y-4">
              <div><label htmlFor="budget-category" className="mb-2 block text-sm font-semibold">Expense category</label><select id="budget-category" value={budgetForm.category} onChange={(event) => setBudgetForm((previous) => ({ ...previous, category: event.target.value }))} className={`w-full rounded-xl border px-3 py-3 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`}><option value="">Select category</option>{categories.filter((category) => !["Salary", "Freelance"].includes(category)).map((category) => <option key={category} value={category}>{category}</option>)}</select></div>
              <div><label htmlFor="budget-limit" className="mb-2 block text-sm font-semibold">Monthly limit (₹)</label><input id="budget-limit" type="number" min="0.01" step="0.01" value={budgetForm.limit} onChange={(event) => setBudgetForm((previous) => ({ ...previous, limit: event.target.value }))} placeholder="e.g. 5000" className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#7566D9] ${inputBackground}`} /></div>
              {budgetError && <p className="text-xs text-rose-500">{budgetError}</p>}
              <p className={`text-xs ${mutedText}`}>If this category already has a budget, saving updates its monthly limit.</p>
              <div className="flex gap-3 pt-2"><button type="button" onClick={() => setBudgetModalOpen(false)} className={`flex-1 rounded-xl border px-4 py-3 text-sm font-semibold ${darkMode ? "border-slate-700 hover:bg-slate-800" : "border-slate-200 hover:bg-slate-50"}`}>Cancel</button><button type="submit" className="flex-1 rounded-xl bg-gradient-to-r from-[#172554] to-[#7566D9] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90">Save Budget</button></div>
            </form>
          </div>
        </div>
      )}

      {/* Transaction Details Modal */}
      {selectedTransaction && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedTransaction(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="transaction-details-title"
            className={`my-auto w-full max-w-md rounded-2xl border p-6 shadow-2xl ${
              darkMode
                ? "border-slate-700 bg-slate-900 text-white"
                : "border-slate-100 bg-white text-slate-800"
            }`}
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 id="transaction-details-title" className="text-xl font-bold">
                  Transaction Details
                </h2>
                <p className={`mt-1 text-xs ${mutedText}`}>
                  Complete information about this transaction.
                </p>
              </div>
              <button
                onClick={() => setSelectedTransaction(null)}
                className={`rounded-xl p-2 ${darkMode ? "hover:bg-slate-800" : "hover:bg-slate-100"}`}
                aria-label="Close transaction details"
              >
                <X size={20} />
              </button>
            </div>

            <div className={`rounded-xl p-4 ${darkMode ? "bg-slate-800" : "bg-slate-50"}`}>
              <p className={`text-xs ${mutedText}`}>Transaction amount</p>
              <p className={`mt-1 text-2xl font-bold ${selectedTransaction.type === "Income" ? "text-emerald-500" : "text-rose-500"}`}>
                {selectedTransaction.type === "Income" ? "+" : "-"}
                {formatCurrency(selectedTransaction.amount)}
              </p>
            </div>

            <div className="mt-5 space-y-4">
              {[
                ["Name", selectedTransaction.name],
                ["Type", selectedTransaction.type],
                ["Category", selectedTransaction.category],
                ["Date", formatDate(selectedTransaction.date)],
                ["Status", selectedTransaction.status],
                ["Notes", selectedTransaction.notes || "No notes added"],
              ].map(([label, value]) => (
                <div key={label} className="flex items-start justify-between gap-4 border-b border-slate-200/70 pb-3 dark:border-slate-700">
                  <span className={`text-sm ${mutedText}`}>{label}</span>
                  <span className="max-w-[65%] text-right text-sm font-semibold">{value}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => setSelectedTransaction(null)}
              className="mt-6 w-full rounded-xl bg-gradient-to-r from-[#172554] to-[#7566D9] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Success notification */}
      {toast && (
        <div className="fixed right-5 top-20 z-[80] flex items-center gap-3 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-xl">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20">
            ✓
          </span>
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
