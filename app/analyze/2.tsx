"use client"
import React, { useState, useEffect, useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { 
  TrendingUp, 
  Package, 
  ShoppingCart, 
  DollarSign, 
  RefreshCcw, 
  AlertCircle,
  Search,
  Filter
} from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard-layout';

// --- Types based on your API response ---

interface Product {
  id: string;
  created_at: string | null;
  updated_at: string;
  name: string;
  title: string;
  category_id: string;
  brand_id: string;
  is_drop: boolean;
  is_sale: boolean;
}

interface Order {
  id: string;
  created_at: string;
  full_name: string;
  email: string;
  phone_number: string;
  address: string;
  status: string; // e.g., 'cancelled', 'pending', 'completed'
  total: number;
  payment_result: {
    status: string;
  };
}

// --- Components ---

const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 p-6 ${className}`}>
    {children}
  </div>
);

const StatCard = ({ title, value, subtext, icon: Icon, color }: any) => (
  <Card>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
        {subtext && <p className="text-xs text-slate-400 mt-1">{subtext}</p>}
      </div>
      <div className={`p-3 rounded-full ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
    </div>
  </Card>
);

const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    cancelled: 'bg-red-100 text-red-700 border-red-200',
    pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    completed: 'bg-green-100 text-green-700 border-green-200',
    paid: 'bg-blue-100 text-blue-700 border-blue-200',
  };

  const defaultStyle = 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status.toLowerCase()] || defaultStyle}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

export default function AnalyticsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [productsRes, ordersRes] = await Promise.all([
        fetch('https://api.thehuns.gg/product'),
        fetch('https://api.thehuns.gg/orders')
      ]);

      if (!productsRes.ok || !ordersRes.ok) {
        throw new Error('Failed to fetch data from API');
      }

      const productsData = await productsRes.json();
      const ordersData = await ordersRes.json();

      setProducts(productsData);
      setOrders(ordersData);
      setLastUpdated(new Date());
    } catch (err) {
      setError('Error loading dashboard data. Please check your connection.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- Analytics Calculations ---

  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((acc, order) => acc + (Number(order.total) || 0), 0);
    const validOrders = orders.filter(o => o.status !== 'cancelled').length; // Assuming we care about valid ones for some metrics
    const totalOrders = orders.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    return {
      revenue: totalRevenue,
      orders: totalOrders,
      products: products.length,
      avgOrderValue: avgOrderValue
    };
  }, [orders, products]);

  // Chart Data: Revenue by Date
  const revenueChartData = useMemo(() => {
    const grouped = orders.reduce((acc: any, order) => {
      const date = new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (!acc[date]) acc[date] = 0;
      acc[date] += Number(order.total);
      return acc;
    }, {});

    return Object.keys(grouped).map(date => ({
      name: date,
      revenue: grouped[date]
    })).sort((a, b) => new Date(a.name).getTime() - new Date(b.name).getTime()); // Basic sort, might need refinement for short dates
  }, [orders]);

  // Chart Data: Order Status Distribution
  const statusChartData = useMemo(() => {
    const counts = orders.reduce((acc: any, order) => {
      const status = order.status || 'Unknown';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    return Object.keys(counts).map(key => ({
      name: key.charAt(0).toUpperCase() + key.slice(1),
      value: counts[key]
    }));
  }, [orders]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#EF4444'];

  // Currency formatter
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('mn-MN', { style: 'currency', currency: 'MNT' }).format(val);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="text-slate-500 font-medium">Analyzing Huns data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 p-8 flex justify-center">
        <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-200 flex items-center gap-3 max-w-md w-full h-fit">
          <AlertCircle size={24} />
          <div>
            <h3 className="font-bold">Connection Error</h3>
            <p>{error}</p>
            <button 
              onClick={fetchData} 
              className="mt-2 text-sm underline hover:text-red-800 font-medium"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
        <DashboardLayout>
    
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-6 md:p-10">
      
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard Analysis</h1>
          <p className="text-slate-500 mt-1">Overview of products and order performance.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400">
            Last updated: {lastUpdated?.toLocaleTimeString()}
          </span>
          <button 
            onClick={fetchData}
            className="flex items-center gap-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
          >
            <RefreshCcw size={16} />
            Refresh Data
          </button>
        </div>
      </header>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Total Revenue" 
          value={formatCurrency(stats.revenue)}
          subtext="Gross volume from all orders"
          icon={DollarSign}
          color="bg-emerald-500"
        />
        <StatCard 
          title="Total Orders" 
          value={stats.orders}
          subtext="Orders processed"
          icon={ShoppingCart}
          color="bg-indigo-500"
        />
        <StatCard 
          title="Avg. Order Value" 
          value={formatCurrency(stats.avgOrderValue)}
          subtext="Per transaction average"
          icon={TrendingUp}
          color="bg-blue-500"
        />
        <StatCard 
          title="Active Products" 
          value={stats.products}
          subtext="Items in catalog"
          icon={Package}
          color="bg-orange-500"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Revenue Chart */}
        <Card className="lg:col-span-2 min-h-[400px]">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Revenue Trend</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{fill: '#64748B'}} axisLine={false} tickLine={false} />
                <YAxis tick={{fill: '#64748B'}} axisLine={false} tickLine={false} tickFormatter={(value) => `₮${value/1000}k`} />
                <Tooltip 
                  cursor={{fill: '#F1F5F9'}}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="revenue" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Status Pie Chart */}
        <Card className="min-h-[400px] flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 mb-2">Order Status</h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Tables Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        
        {/* Recent Orders */}
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-800">Recent Orders</h3>
            <button className="text-sm text-indigo-600 font-medium hover:text-indigo-800">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="pb-3 pl-2 pt-3 font-medium">Customer</th>
                  <th className="pb-3 pt-3 font-medium">Status</th>
                  <th className="pb-3 pt-3 font-medium">Date</th>
                  <th className="pb-3 pr-2 pt-3 font-medium text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.slice(0, 5).map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 pl-2">
                      <div className="font-medium text-slate-900">{order.full_name}</div>
                      <div className="text-xs text-slate-400">{order.email}</div>
                    </td>
                    <td className="py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="py-3 text-slate-500">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 pr-2 text-right font-medium text-slate-900">
                      {formatCurrency(order.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Product List */}
        <Card className="overflow-hidden">
           <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-800">Product Inventory</h3>
            <div className="relative">
              <Search className="absolute left-2.5 top-2 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Search..." 
                className="pl-9 pr-4 py-1.5 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-40"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="pb-3 pl-2 pt-3 font-medium">Product Name</th>
                  <th className="pb-3 pt-3 font-medium">Last Updated</th>
                  <th className="pb-3 pr-2 pt-3 font-medium text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.slice(0, 5).map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 pl-2">
                      <div className="font-medium text-slate-900">{product.title || product.name}</div>
                      <div className="flex gap-2 mt-1">
                        {product.is_sale && <span className="text-[10px] px-1.5 py-0.5 bg-red-50 text-red-600 rounded">SALE</span>}
                        {product.is_drop && <span className="text-[10px] px-1.5 py-0.5 bg-purple-50 text-purple-600 rounded">DROP</span>}
                      </div>
                    </td>
                    <td className="py-3 text-slate-500">
                      {new Date(product.updated_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 pr-2 text-right">
                      <button className="text-xs font-medium text-slate-500 hover:text-indigo-600 border border-slate-200 hover:border-indigo-300 px-3 py-1 rounded transition-colors">
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

      </div>
    </div>

        </DashboardLayout >
  );
}