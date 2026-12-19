import React, { useMemo, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Layers,
  ShoppingCart,
  Boxes,
  Tag,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  AlertTriangle,
  Search,
  Menu,
  X,
  Download,
  ExternalLink,
  IndianRupee,
  TrendingUp,
  Database,
  RotateCcw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import type { Coupon, OrderStatus, Product } from '../types';
import { Logo } from '../components/ui/Logo';
import { ProductImage } from '../components/ui/ProductImage';
import { ProductFormModal } from '../components/admin/ProductFormModal';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  discountPercent,
  exportToCsv,
  formatDateShort,
  formatDateTime,
  formatINR,
  getOrderStatusMeta,
  slugify,
} from '../lib/utils';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'inventory'
  | 'coupons'
  | 'customers'
  | 'reports'
  | 'settings';

const CHART_COLORS = ['#134E2E', '#84CC16', '#226E44', '#D97706', '#0D9488', '#65A30D'];

export const AdminDashboard: React.FC = () => {
  const { user, isAdmin, logout, allUsers } = useAuth();
  const {
    products,
    categories,
    orders,
    coupons,
    settings,
    lowStockProducts,
    saveProduct,
    deleteProduct,
    adjustStock,
    saveCategory,
    deleteCategory,
    saveCoupon,
    deleteCoupon,
    updateOrderStatus,
    updateSettings,
    resetDemoData,
  } = useStore();
  const navigate = useNavigate();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Product state
  const [prodSearch, setProdSearch] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodModalOpen, setProdModalOpen] = useState(false);

  // Order state
  const [orderFilter, setOrderFilter] = useState<string>('all');

  // Inventory filter
  const [invFilter, setInvFilter] = useState<'all' | 'low' | 'out'>('all');

  // Category quick add
  const [newCatName, setNewCatName] = useState('');
  const [newCatNameMr, setNewCatNameMr] = useState('');
  const [newCatImg, setNewCatImg] = useState('');

  // Coupon quick add
  const [couponCode, setCouponCode] = useState('');
  const [couponTitle, setCouponTitle] = useState('');
  const [couponType, setCouponType] = useState<'percentage' | 'flat'>('percentage');
  const [couponVal, setCouponVal] = useState('10');
  const [couponMin, setCouponMin] = useState('299');

  // Settings local draft
  const [settingsDraft, setSettingsDraft] = useState(settings);
  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  // Analytics calculations
  const totalRevenue = useMemo(
    () => orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0),
    [orders]
  );

  const revenueByDay = useMemo(() => {
    const map: Record<string, { day: string; revenue: number; orders: number }> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      map[key] = {
        day: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        revenue: 0,
        orders: 0,
      };
    }
    orders.forEach((o) => {
      if (o.status === 'cancelled') return;
      const key = o.createdAt.slice(0, 10);
      if (map[key]) {
        map[key].revenue += o.total;
        map[key].orders += 1;
      }
    });
    return Object.values(map);
  }, [orders]);

  const categorySales = useMemo(() => {
    const map: Record<string, number> = {};
    orders.forEach((o) => {
      if (o.status === 'cancelled') return;
      o.items.forEach((item) => {
        const prod = products.find((p) => p.id === item.productId);
        const catName =
          categories.find((c) => c.id === prod?.categoryId)?.name || 'Other';
        map[catName] = (map[catName] || 0) + item.lineTotal;
      });
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [orders, products, categories]);

  const topProducts = useMemo(() => {
    const map: Record<string, { name: string; sold: number; revenue: number }> = {};
    orders.forEach((o) => {
      if (o.status === 'cancelled') return;
      o.items.forEach((item) => {
        if (!map[item.productId]) {
          map[item.productId] = { name: item.productName, sold: 0, revenue: 0 };
        }
        map[item.productId].sold += item.quantity;
        map[item.productId].revenue += item.lineTotal;
      });
    });
    return Object.values(map)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);
  }, [orders]);

  const customersList = useMemo(() => {
    const map: Record<
      string,
      { name: string; email: string; phone: string; orders: number; spent: number; type: string }
    > = {};
    allUsers
      .filter((u) => u.role === 'customer')
      .forEach((u) => {
        map[u.email.toLowerCase()] = {
          name: u.fullName,
          email: u.email,
          phone: u.phone,
          orders: 0,
          spent: 0,
          type: 'Registered',
        };
      });
    orders.forEach((o) => {
      const key = (o.customerEmail || o.customerPhone).toLowerCase();
      if (!map[key]) {
        map[key] = {
          name: o.customerName,
          email: o.customerEmail || '—',
          phone: o.customerPhone,
          orders: 0,
          spent: 0,
          type: o.isGuest ? 'Guest' : 'Registered',
        };
      }
      map[key].orders += 1;
      if (o.status !== 'cancelled') map[key].spent += o.total;
    });
    return Object.values(map).sort((a, b) => b.spent - a.spent);
  }, [allUsers, orders]);

  if (!user || !isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-cream-100 p-6 text-center">
        <div className="max-w-md rounded-3xl border border-cream-300 bg-white p-8 shadow-card">
          <AlertTriangle className="mx-auto h-10 w-10 text-amber-600" />
          <h1 className="mt-4 text-xl font-extrabold text-forest-950">Admin Access Required</h1>
          <p className="mt-2 text-sm text-ink-muted">
            Please sign in with your store owner admin credentials to access this dashboard.
          </p>
          <Link
            to="/admin/login"
            className="mt-6 inline-flex h-11 items-center rounded-2xl bg-forest-700 px-6 text-sm font-bold text-cream-50"
          >
            Go to Admin Login
          </Link>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: ShoppingCart, badge: orders.filter((o) => o.status === 'placed' || o.status === 'packing').length },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'inventory', label: 'Inventory & Stock', icon: Boxes, badge: lowStockProducts.length },
    { id: 'categories', label: 'Categories', icon: Layers },
    { id: 'coupons', label: 'Offers & Coupons', icon: Tag },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'reports', label: 'Sales Reports', icon: BarChart3 },
    { id: 'settings', label: 'Store Settings', icon: Settings },
  ];

  const filteredProducts = products.filter((p) => {
    const matchCat = prodCatFilter === 'all' || p.categoryId === prodCatFilter;
    const q = prodSearch.trim().toLowerCase();
    const matchQ =
      !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const filteredOrders = orders.filter((o) => orderFilter === 'all' || o.status === orderFilter);
  const filteredInventory = products.filter((p) => {
    if (invFilter === 'out') return p.stock === 0;
    if (invFilter === 'low') return p.stock <= p.lowStockThreshold;
    return true;
  });

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const slug = slugify(newCatName);
    saveCategory({
      slug,
      name: newCatName.trim(),
      nameMr: newCatNameMr.trim() || newCatName.trim(),
      description: `Fresh ${newCatName.trim()} products`,
      descriptionMr: newCatNameMr.trim() || newCatName.trim(),
      imageUrl: newCatImg.trim(),
      accentColor: '#EEF6F1',
      sortOrder: categories.length + 1,
      isActive: true,
    });
    setNewCatName('');
    setNewCatNameMr('');
    setNewCatImg('');
  };

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    const next: Coupon = {
      code: couponCode.trim().toUpperCase(),
      title: couponTitle.trim() || 'Special Discount',
      description:
        couponType === 'flat'
          ? `Flat ₹${couponVal} off on orders above ₹${couponMin}`
          : `${couponVal}% off on orders above ₹${couponMin}`,
      discountType: couponType,
      discountValue: Number(couponVal) || 10,
      minOrderAmount: Number(couponMin) || 0,
      expiresAt: '2027-12-31',
      usageCount: 0,
      isActive: true,
    };
    saveCoupon(next);
    setCouponCode('');
    setCouponTitle('');
  };

  return (
    <div className="flex min-h-screen bg-cream-100">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-forest-950 text-cream-100 transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <Link to="/">
            <Logo dark />
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="rounded-lg p-1 lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? 'bg-limefresh-400 text-forest-950 shadow-sm'
                    : 'text-cream-200/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      active
                        ? 'bg-forest-950 text-limefresh-300'
                        : item.id === 'inventory'
                        ? 'bg-amber-500 text-forest-950'
                        : 'bg-limefresh-400/20 text-limefresh-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <Link
            to="/"
            className="mb-2 flex items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-cream-50 hover:bg-white/20"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Live Storefront
          </Link>
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-red-300 hover:bg-red-500/15"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-cream-300 bg-white/95 px-4 py-3.5 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-cream-300 p-2 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-extrabold text-forest-950 capitalize">{tab}</h1>
              <p className="hidden text-xs text-ink-muted sm:block">
                Signed in as {user.fullName} • {isSupabaseConfigured ? 'Supabase Connected' : 'Persistent Local Mode'}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setEditingProduct(null);
              setProdModalOpen(true);
            }}
            className="inline-flex h-10 items-center gap-1.5 rounded-2xl bg-forest-700 px-4 text-xs font-bold text-cream-50 shadow-sm hover:bg-forest-800"
          >
            <Plus className="h-4 w-4 text-limefresh-300" />
            Add Product
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              {/* KPI cards */}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: 'Total Revenue',
                    value: formatINR(totalRevenue),
                    sub: `${orders.filter((o) => o.status !== 'cancelled').length} valid orders`,
                    icon: IndianRupee,
                    tint: 'bg-forest-700 text-limefresh-300',
                  },
                  {
                    label: 'Active Products',
                    value: products.filter((p) => p.isActive).length,
                    sub: `Across ${categories.length} categories`,
                    icon: Package,
                    tint: 'bg-limefresh-100 text-forest-800',
                  },
                  {
                    label: 'Low-Stock Alerts',
                    value: lowStockProducts.length,
                    sub: `${products.filter((p) => p.stock === 0).length} out of stock`,
                    icon: AlertTriangle,
                    tint: 'bg-amber-100 text-amber-800',
                  },
                  {
                    label: 'Total Customers',
                    value: customersList.length,
                    sub: `${coupons.filter((c) => c.isActive).length} active coupons`,
                    icon: TrendingUp,
                    tint: 'bg-sky-100 text-sky-800',
                  },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div
                      key={kpi.label}
                      className="rounded-3xl border border-cream-300 bg-white p-5 shadow-card"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                            {kpi.label}
                          </p>
                          <p className="mt-1.5 text-2xl font-extrabold text-forest-950">
                            {kpi.value}
                          </p>
                          <p className="mt-0.5 text-xs text-ink-muted">{kpi.sub}</p>
                        </div>
                        <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${kpi.tint}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Charts */}
              <div className="grid gap-6 xl:grid-cols-12">
                <div className="rounded-3xl border border-cream-300 bg-white p-5 shadow-card xl:col-span-8">
                  <h2 className="mb-4 text-sm font-extrabold text-forest-900">
                    7-Day Sales Revenue (₹)
                  </h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={revenueByDay}>
                        <defs>
                          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#134E2E" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#84CC16" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#7B8A80" />
                        <YAxis tick={{ fontSize: 12 }} stroke="#7B8A80" />
                        <Tooltip formatter={(val: number) => formatINR(val)} />
                        <Area
                          type="monotone"
                          dataKey="revenue"
                          stroke="#134E2E"
                          strokeWidth={3}
                          fill="url(#revGrad)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-3xl border border-cream-300 bg-white p-5 shadow-card xl:col-span-4">
                  <h2 className="mb-4 text-sm font-extrabold text-forest-900">
                    Sales by Category
                  </h2>
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categorySales}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={48}
                          outerRadius={80}
                          paddingAngle={3}
                        >
                          {categorySales.map((_, idx) => (
                            <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(val: number) => formatINR(val)} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px]">
                    {categorySales.slice(0, 4).map((c, idx) => (
                      <div key={c.name} className="flex items-center gap-1.5 truncate">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                        />
                        <span className="truncate text-ink-muted">{c.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Orders + Low Stock */}
              <div className="grid gap-6 xl:grid-cols-12">
                <div className="rounded-3xl border border-cream-300 bg-white p-5 shadow-card xl:col-span-7">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-extrabold text-forest-900">Recent Orders</h2>
                    <button
                      onClick={() => setTab('orders')}
                      className="text-xs font-bold text-forest-700 hover:underline"
                    >
                      Manage All →
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-cream-200 text-ink-muted">
                          <th className="pb-2">Order</th>
                          <th className="pb-2">Customer</th>
                          <th className="pb-2">Total</th>
                          <th className="pb-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-cream-100">
                        {orders.slice(0, 5).map((o) => {
                          const m = getOrderStatusMeta(o.status);
                          return (
                            <tr key={o.id}>
                              <td className="py-3 font-extrabold text-forest-900">{o.id}</td>
                              <td className="py-3 text-ink">{o.customerName}</td>
                              <td className="py-3 font-bold">{formatINR(o.total)}</td>
                              <td className="py-3">
                                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${m.bg} ${m.text}`}>
                                  {m.label}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-3xl border border-amber-200 bg-amber-50/60 p-5 shadow-card xl:col-span-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-amber-900">
                      <AlertTriangle className="h-4 w-4" />
                      Low-Stock Alerts ({lowStockProducts.length})
                    </h2>
                    <button
                      onClick={() => setTab('inventory')}
                      className="text-xs font-bold text-amber-800 hover:underline"
                    >
                      Restock All
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {lowStockProducts.length === 0 ? (
                      <p className="text-xs text-forest-700">All products are well stocked!</p>
                    ) : (
                      lowStockProducts.slice(0, 5).map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-2 rounded-2xl bg-white p-3 shadow-sm"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-ink">{p.name}</p>
                            <p className="text-[11px] font-semibold text-red-600">
                              {p.stock === 0 ? 'Out of stock' : `Only ${p.stock} left`} (min {p.lowStockThreshold})
                            </p>
                          </div>
                          <button
                            onClick={() => adjustStock(p.id, 20)}
                            className="shrink-0 rounded-xl bg-forest-700 px-3 py-1.5 text-[11px] font-bold text-cream-50 hover:bg-forest-800"
                          >
                            +20 Stock
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS */}
          {tab === 'products' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-1 flex-wrap gap-2">
                  <div className="relative flex-1 min-w-[200px] max-w-sm">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                    <input
                      value={prodSearch}
                      onChange={(e) => setProdSearch(e.target.value)}
                      placeholder="Search by name, SKU or brand..."
                      className="h-10 w-full rounded-xl border border-cream-300 bg-white pl-9 pr-3 text-xs font-medium outline-none focus:border-forest-600"
                    />
                  </div>
                  <select
                    value={prodCatFilter}
                    onChange={(e) => setProdCatFilter(e.target.value)}
                    className="h-10 rounded-xl border border-cream-300 bg-white px-3 text-xs font-bold"
                  >
                    <option value="all">All Categories</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={() =>
                    exportToCsv(
                      'vaibhav-products.csv',
                      products.map((p) => ({
                        sku: p.sku,
                        name: p.name,
                        brand: p.brand,
                        category: p.categoryId,
                        price: p.price,
                        mrp: p.mrp,
                        stock: p.stock,
                      }))
                    )
                  }
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-cream-300 bg-white px-3.5 text-xs font-bold text-ink"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export CSV
                </button>
              </div>

              <div className="overflow-hidden rounded-3xl border border-cream-300 bg-white shadow-card">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-cream-100 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                      <tr>
                        <th className="px-4 py-3">Product</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Price / MRP</th>
                        <th className="px-4 py-3">Stock</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-cream-200">
                      {filteredProducts.map((p) => {
                        const cat = categories.find((c) => c.id === p.categoryId);
                        const off = discountPercent(p.price, p.mrp);
                        return (
                          <tr key={p.id} className="hover:bg-cream-50">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <ProductImage
                                  src={p.imageUrl}
                                  alt={p.name}
                                  className="h-10 w-10 shrink-0 rounded-xl bg-cream-100"
                                />
                                <div className="min-w-0">
                                  <p className="truncate font-bold text-ink">{p.name}</p>
                                  <p className="text-[10px] text-ink-muted">
                                    {p.brand} • {p.unit} • {p.sku}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-ink-muted">{cat?.name || p.categoryId}</td>
                            <td className="px-4 py-3">
                              <span className="font-extrabold text-forest-900">{formatINR(p.price)}</span>
                              {off > 0 && (
                                <span className="ml-1.5 text-[10px] font-bold text-forest-600">
                                  ({off}% off)
                                </span>
                              )}
                              <div className="text-[10px] text-ink-subtle line-through">{formatINR(p.mrp)}</div>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`font-bold ${
                                  p.stock === 0
                                    ? 'text-red-600'
                                    : p.stock <= p.lowStockThreshold
                                    ? 'text-amber-600'
                                    : 'text-forest-700'
                                }`}
                              >
                                {p.stock}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                  p.isActive ? 'bg-limefresh-100 text-forest-800' : 'bg-cream-200 text-ink-muted'
                                }`}
                              >
                                {p.isActive ? 'Active' : 'Hidden'}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex gap-1.5">
                                <button
                                  onClick={() => {
                                    setEditingProduct(p);
                                    setProdModalOpen(true);
                                  }}
                                  className="rounded-lg bg-forest-50 p-2 text-forest-700 hover:bg-forest-100"
                                  title="Edit"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => deleteProduct(p.id)}
                                  className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                                  title="Delete"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ORDERS */}
          {tab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {['all', 'placed', 'confirmed', 'packing', 'out_for_delivery', 'delivered', 'cancelled'].map((s) => (
                    <button
                      key={s}
                      onClick={() => setOrderFilter(s)}
                      className={`rounded-full px-3 py-1.5 text-[11px] font-bold capitalize transition ${
                        orderFilter === s
                          ? 'bg-forest-700 text-cream-50'
                          : 'border border-cream-300 bg-white text-ink-muted'
                      }`}
                    >
                      {s.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() =>
                    exportToCsv(
                      'vaibhav-orders.csv',
                      orders.map((o) => ({
                        orderId: o.id,
                        customer: o.customerName,
                        phone: o.customerPhone,
                        status: o.status,
                        payment: o.paymentMethod,
                        total: o.total,
                        date: o.createdAt,
                      }))
                    )
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-cream-300 bg-white px-3 text-xs font-bold"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Orders CSV
                </button>
              </div>

              <div className="space-y-3">
                {filteredOrders.map((order) => {
                  const m = getOrderStatusMeta(order.status);
                  return (
                    <div
                      key={order.id}
                      className="rounded-3xl border border-cream-300 bg-white p-5 shadow-card"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-base font-extrabold text-forest-950">{order.id}</span>
                            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${m.bg} ${m.text}`}>
                              {m.label}
                            </span>
                            <span className="rounded-full bg-cream-100 px-2 py-0.5 text-[10px] font-bold uppercase text-ink-muted">
                              {order.paymentMethod}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-semibold text-ink">
                            {order.customerName} • {order.customerPhone}
                          </p>
                          <p className="text-[11px] text-ink-muted">
                            {order.shippingAddress.line1}, {order.shippingAddress.area} – {order.shippingAddress.pincode}
                          </p>
                          <p className="mt-1 text-[11px] text-ink-muted">
                            {formatDateTime(order.createdAt)} • {order.deliverySlot}
                          </p>
                        </div>

                        <div className="flex flex-col items-end gap-2">
                          <span className="text-xl font-extrabold text-forest-900">
                            {formatINR(order.total)}
                          </span>
                          <select
                            value={order.status}
                            onChange={(e) =>
                              updateOrderStatus(order.id, e.target.value as OrderStatus)
                            }
                            className="h-9 rounded-xl border border-forest-300 bg-forest-50 px-3 text-xs font-bold text-forest-900 outline-none"
                          >
                            <option value="placed">Placed</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="packing">Packing</option>
                            <option value="out_for_delivery">Out for Delivery</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                      </div>
                      <div className="mt-3 border-t border-cream-200 pt-2.5 text-xs text-ink-muted">
                        <strong>Items:</strong>{' '}
                        {order.items.map((i) => `${i.quantity}× ${i.productName}`).join(', ')}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* INVENTORY */}
          {tab === 'inventory' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                {[
                  { id: 'all', label: `All (${products.length})` },
                  { id: 'low', label: `Low Stock (${lowStockProducts.length})` },
                  { id: 'out', label: `Out of Stock (${products.filter((p) => p.stock === 0).length})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setInvFilter(f.id as typeof invFilter)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                      invFilter === f.id
                        ? 'bg-forest-700 text-cream-50'
                        : 'border border-cream-300 bg-white text-ink-muted'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredInventory.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-cream-300 bg-white p-4 shadow-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink">{p.name}</p>
                      <p className="text-[11px] text-ink-muted">
                        Alert threshold: {p.lowStockThreshold} • {p.unit}
                      </p>
                      <p
                        className={`mt-1 text-xs font-extrabold ${
                          p.stock === 0
                            ? 'text-red-600'
                            : p.stock <= p.lowStockThreshold
                            ? 'text-amber-600'
                            : 'text-forest-700'
                        }`}
                      >
                        In stock: {p.stock} units
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col gap-1.5">
                      <button
                        onClick={() => adjustStock(p.id, 10)}
                        className="rounded-xl bg-forest-700 px-3 py-1 text-[11px] font-bold text-cream-50 hover:bg-forest-800"
                      >
                        +10
                      </button>
                      <button
                        onClick={() => adjustStock(p.id, -1)}
                        className="rounded-xl border border-cream-300 px-3 py-1 text-[11px] font-bold text-ink hover:bg-cream-100"
                      >
                        −1
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CATEGORIES */}
          {tab === 'categories' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleAddCategory}
                className="h-fit space-y-3 rounded-3xl border border-cream-300 bg-white p-5 shadow-card lg:col-span-4"
              >
                <h2 className="text-sm font-extrabold text-forest-900">Add New Category</h2>
                <input
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Category Name (English)"
                  className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm"
                />
                <input
                  value={newCatNameMr}
                  onChange={(e) => setNewCatNameMr(e.target.value)}
                  placeholder="Category Name (Marathi)"
                  className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm"
                />
                <input
                  value={newCatImg}
                  onChange={(e) => setNewCatImg(e.target.value)}
                  placeholder="Image URL (optional)"
                  className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-xs"
                />
                <button
                  type="submit"
                  className="h-10 w-full rounded-xl bg-forest-700 text-xs font-bold text-cream-50 hover:bg-forest-800"
                >
                  Create Category
                </button>
              </form>

              <div className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex items-center gap-3 rounded-2xl border border-cream-300 bg-white p-3.5 shadow-sm"
                  >
                    <ProductImage
                      src={cat.imageUrl}
                      alt={cat.name}
                      className="h-14 w-14 shrink-0 rounded-xl"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-ink">{cat.name}</p>
                      <p className="truncate text-xs text-ink-muted">{cat.nameMr}</p>
                      <p className="text-[10px] font-semibold text-forest-700">
                        {products.filter((p) => p.categoryId === cat.id).length} products
                      </p>
                    </div>
                    <button
                      onClick={() => deleteCategory(cat.id)}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                      title="Delete category"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* COUPONS */}
          {tab === 'coupons' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleAddCoupon}
                className="h-fit space-y-3 rounded-3xl border border-cream-300 bg-white p-5 shadow-card lg:col-span-4"
              >
                <h2 className="text-sm font-extrabold text-forest-900">Create Coupon</h2>
                <input
                  required
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Code (e.g. GUDIPADWA20)"
                  className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm font-bold uppercase"
                />
                <input
                  value={couponTitle}
                  onChange={(e) => setCouponTitle(e.target.value)}
                  placeholder="Offer Title"
                  className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={couponType}
                    onChange={(e) => setCouponType(e.target.value as 'percentage' | 'flat')}
                    className="h-10 rounded-xl border border-cream-300 bg-cream-50 px-2 text-xs font-bold"
                  >
                    <option value="percentage">Percent (%)</option>
                    <option value="flat">Flat (₹)</option>
                  </select>
                  <input
                    type="number"
                    required
                    value={couponVal}
                    onChange={(e) => setCouponVal(e.target.value)}
                    placeholder="Value"
                    className="h-10 rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm"
                  />
                </div>
                <input
                  type="number"
                  value={couponMin}
                  onChange={(e) => setCouponMin(e.target.value)}
                  placeholder="Min order ₹"
                  className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm"
                />
                <button
                  type="submit"
                  className="h-10 w-full rounded-xl bg-forest-700 text-xs font-bold text-cream-50"
                >
                  Save Coupon
                </button>
              </form>

              <div className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
                {coupons.map((c) => (
                  <div
                    key={c.code}
                    className="flex flex-col justify-between rounded-3xl border border-dashed border-forest-300 bg-white p-5 shadow-sm"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="rounded-lg bg-limefresh-100 px-2.5 py-1 text-xs font-extrabold text-forest-900">
                          {c.code}
                        </span>
                        <span className="text-[11px] font-semibold text-ink-muted">
                          Used {c.usageCount}×
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-bold text-ink">{c.title}</p>
                      <p className="text-xs text-ink-muted">{c.description}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-cream-200 pt-3 text-xs">
                      <span className="text-ink-muted">Expires {formatDateShort(c.expiresAt)}</span>
                      <button
                        onClick={() => deleteCoupon(c.code)}
                        className="font-bold text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CUSTOMERS */}
          {tab === 'customers' && (
            <div className="overflow-hidden rounded-3xl border border-cream-300 bg-white shadow-card">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-cream-100 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                    <tr>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3">Orders</th>
                      <th className="px-4 py-3 text-right">Total Spent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-200">
                    {customersList.map((c, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-3">
                          <p className="font-bold text-ink">{c.name}</p>
                          <p className="text-[11px] text-ink-muted">{c.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              c.type === 'Registered'
                                ? 'bg-forest-50 text-forest-700'
                                : 'bg-cream-200 text-ink-muted'
                            }`}
                          >
                            {c.type}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-ink-muted">{c.phone}</td>
                        <td className="px-4 py-3 font-bold">{c.orders}</td>
                        <td className="px-4 py-3 text-right font-extrabold text-forest-900">
                          {formatINR(c.spent)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REPORTS */}
          {tab === 'reports' && (
            <div className="space-y-6">
              <div className="rounded-3xl border border-cream-300 bg-white p-6 shadow-card">
                <h2 className="mb-4 text-sm font-extrabold text-forest-900">
                  Top-Selling Products by Revenue
                </h2>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topProducts} layout="vertical" margin={{ left: 30 }}>
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={150}
                        tick={{ fontSize: 11 }}
                      />
                      <Tooltip formatter={(val: number) => formatINR(val)} />
                      <Bar dataKey="revenue" fill="#134E2E" radius={[0, 10, 10, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* SETTINGS */}
          {tab === 'settings' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateSettings(settingsDraft);
                }}
                className="space-y-4 rounded-3xl border border-cream-300 bg-white p-6 shadow-card lg:col-span-8"
              >
                <h2 className="text-base font-extrabold text-forest-900">
                  Neighbourhood Store Settings
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-ink">Store Name</label>
                    <input
                      value={settingsDraft.storeName}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, storeName: e.target.value })
                      }
                      className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-ink">Phone Number</label>
                    <input
                      value={settingsDraft.phone}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, phone: e.target.value })
                      }
                      className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-bold text-ink">Store Address</label>
                    <input
                      value={settingsDraft.address}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, address: e.target.value })
                      }
                      className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-ink">Opening Time</label>
                    <input
                      type="time"
                      value={settingsDraft.openingHour}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, openingHour: e.target.value })
                      }
                      className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-ink">Closing Time</label>
                    <input
                      type="time"
                      value={settingsDraft.closingHour}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, closingHour: e.target.value })
                      }
                      className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-ink">Delivery Radius (km)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={settingsDraft.deliveryRadiusKm}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          deliveryRadiusKm: Number(e.target.value),
                        })
                      }
                      className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-ink">Min Order Amount (₹)</label>
                    <input
                      type="number"
                      value={settingsDraft.minOrderAmount}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          minOrderAmount: Number(e.target.value),
                        })
                      }
                      className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-ink">Free Delivery Above (₹)</label>
                    <input
                      type="number"
                      value={settingsDraft.freeDeliveryThreshold}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          freeDeliveryThreshold: Number(e.target.value),
                        })
                      }
                      className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-ink">Delivery Fee (₹)</label>
                    <input
                      type="number"
                      value={settingsDraft.deliveryFee}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          deliveryFee: Number(e.target.value),
                        })
                      }
                      className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs font-bold text-ink">
                  <input
                    type="checkbox"
                    checked={settingsDraft.festivalBannerEnabled}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        festivalBannerEnabled: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded accent-forest-700"
                  />
                  Show Local Festival Offer Banner on Homepage
                </label>
                <button
                  type="submit"
                  className="h-11 rounded-2xl bg-forest-700 px-6 text-sm font-bold text-cream-50 hover:bg-forest-800"
                >
                  Save Store Settings
                </button>
              </form>

              <div className="space-y-4 lg:col-span-4">
                <div className="rounded-3xl border border-cream-300 bg-white p-5 shadow-card">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-forest-900">
                    <Database className="h-4 w-4 text-forest-700" />
                    Backend Connection
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                    {isSupabaseConfigured ? (
                      <span className="font-semibold text-forest-700">
                        Live Supabase database & authentication connected.
                      </span>
                    ) : (
                      <>
                        Currently running in <strong>Persistent Local Mode</strong> (zero setup needed). To connect cloud Postgres & Auth, add your credentials in <code>.env</code> and run <code>supabase/schema.sql</code>.
                      </>
                    )}
                  </p>
                </div>

                <div className="rounded-3xl border border-cream-300 bg-white p-5 shadow-card">
                  <p className="text-sm font-extrabold text-forest-900">Demo Data Utilities</p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Restore sample products, categories, coupons & historical orders.
                  </p>
                  <button
                    type="button"
                    onClick={resetDemoData}
                    className="mt-3 inline-flex h-10 items-center gap-2 rounded-xl border border-cream-300 px-4 text-xs font-bold text-ink hover:bg-cream-100"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Demo Data
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add / Edit Product Modal */}
      <ProductFormModal
        open={prodModalOpen}
        onClose={() => setProdModalOpen(false)}
        product={editingProduct}
        categories={categories}
        onSave={saveProduct}
      />
    </div>
  );
};
