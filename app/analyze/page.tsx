"use client"
import React, { useState, useEffect, useMemo, useRef } from 'react';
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

// -------------------- Types --------------------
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

// -------------------- UI helper components --------------------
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

// -------------------- Lightweight JS SOM --------------------
/**
 * Simple Self-Organizing Map (SOM) implementation.
 * - width, height: grid size
 * - dim: dimensionality of input vectors
 *
 * Methods:
 * - initRandomWeights(seedless randomness)
 * - train(dataVectors, {epochs, initialLR, initialRadius, onEpoch})
 * - mapVector(vec) -> {x,y,index,dist}
 */
class SOM {
  width: number;
  height: number;
  dim: number;
  weights: number[][][]; // [x][y][dim]
  constructor(width: number, height: number, dim: number) {
    this.width = width;
    this.height = height;
    this.dim = dim;
    this.weights = [];
    this.initRandomWeights();
  }

  initRandomWeights() {
    this.weights = new Array(this.width).fill(0).map(() =>
      new Array(this.height).fill(0).map(() =>
        new Array(this.dim).fill(0).map(() => Math.random())
      )
    );
  }

  // Euclidean distance between vectors
  static dist(a: number[], b: number[]) {
    let s = 0;
    for (let i = 0; i < a.length; i++) {
      const d = a[i] - b[i];
      s += d * d;
    }
    return Math.sqrt(s);
  }

  // Find Best Matching Unit (BMU) for a vector
  findBMU(vec: number[]) {
    let best = { x: 0, y: 0, dist: Infinity, index: 0 };
    let idx = 0;
    for (let x = 0; x < this.width; x++) {
      for (let y = 0; y < this.height; y++) {
        const w = this.weights[x][y];
        const d = SOM.dist(vec, w);
        if (d < best.dist) {
          best = { x, y, dist: d, index: idx };
        }
        idx++;
      }
    }
    return best;
  }

  // Neighborhood function (Gaussian)
  static neighborhood(distSq: number, radius: number) {
    return Math.exp(-distSq / (2 * radius * radius));
  }

  // Train with batch/online updates
  train(data: number[][], options: {
    epochs?: number;
    initialLR?: number;
    initialRadius?: number;
    onEpoch?: (epoch: number, info?: any) => void;
  } = {}) {
    const epochs = options.epochs ?? 100;
    const initialLR = options.initialLR ?? 0.5;
    const initialRadius = options.initialRadius ?? Math.max(this.width, this.height) / 2;

    for (let epoch = 0; epoch < epochs; epoch++) {
      // decay functions
      const t = epoch / Math.max(1, epochs);
      const lr = initialLR * (1 - t); // linear decay
      const radius = initialRadius * (1 - t);
      const radiusSq = Math.max(0.0001, radius * radius);

      // shuffle data for online updates
      for (let i = data.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [data[i], data[j]] = [data[j], data[i]];
      }

      for (const vec of data) {
        const bmu = this.findBMU(vec);
        const bx = bmu.x;
        const by = bmu.y;

        // update neighbors
        for (let x = 0; x < this.width; x++) {
          for (let y = 0; y < this.height; y++) {
            const dx = x - bx;
            const dy = y - by;
            const distSq = dx * dx + dy * dy;
            const h = SOM.neighborhood(distSq, radius);
            if (h < 1e-6) continue;
            const w = this.weights[x][y];
            for (let d = 0; d < this.dim; d++) {
              w[d] += lr * h * (vec[d] - w[d]);
            }
          }
        }
      } // end data loop

      if (options.onEpoch) {
        options.onEpoch(epoch + 1, { lr, radius });
      }
    } // end epoch loop
  }

  // Map all nodes to a simple array index
  nodeIndex(x: number, y: number) {
    return x * this.height + y;
  }

  // Map vector to node info
  mapVector(vec: number[]) {
    const bmu = this.findBMU(vec);
    return bmu; // {x,y,dist,index}
  }
}

// -------------------- AnalyticsPage with SOM integration --------------------
export default function AnalyticsPage() {
  // API/data state
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // SOM state
  const [som, setSom] = useState<SOM | null>(null);
  const [gridW, setGridW] = useState(8);
  const [gridH, setGridH] = useState(6);
  const [epochs, setEpochs] = useState(30);
  const [learningRate, setLearningRate] = useState(0.5);
  const [training, setTraining] = useState(false);
  const [trainProgress, setTrainProgress] = useState<number>(0);
  const [mapping, setMapping] = useState<Record<string, { x: number; y: number; dist: number }>>({});
  const [nodeCounts, setNodeCounts] = useState<number[]>([]);
  const [hoverNode, setHoverNode] = useState<{ x: number; y: number } | null>(null);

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
    const validOrders = orders.filter(o => o.status !== 'cancelled').length;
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
    })).sort((a, b) => new Date(a.name).getTime() - new Date(b.name).getTime());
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

  // -------------------- Prepare numeric feature vectors from products --------------------
  // We'll convert categorical ids to indices, and produce normalized numeric vectors.
  const { vectors, productIndexToId } = useMemo(() => {
    // Choose features: is_sale, is_drop, category (id->index), brand (id->index),
    // title length normalized, recency (days since created)
    const catMap = new Map<string, number>();
    const brandMap = new Map<string, number>();
    let catCounter = 0;
    let brandCounter = 0;

    // Guard: if no created_at, use updated_at or 0
    const now = Date.now();

    const vs: number[][] = [];
    const idxToId: string[] = [];

    for (const p of products) {
      if (!p) continue;
      if (p.category_id && !catMap.has(p.category_id)) {
        catMap.set(p.category_id, catCounter++);
      }
      if (p.brand_id && !brandMap.has(p.brand_id)) {
        brandMap.set(p.brand_id, brandCounter++);
      }
    }

    // Determine maxs for normalization
    let maxTitleLen = 1;
    let maxRecencyDays = 1;
    const tempInfos: { titleLen: number; recencyDays: number; p: Product }[] = [];

    for (const p of products) {
      const titleLen = (p.title || p.name || "").length;
      const created = p.created_at ? new Date(p.created_at).getTime() : (p.updated_at ? new Date(p.updated_at).getTime() : now);
      const recencyDays = Math.max(0, Math.floor((now - created) / (1000 * 60 * 60 * 24)));
      tempInfos.push({ titleLen, recencyDays, p });
      if (titleLen > maxTitleLen) maxTitleLen = titleLen;
      if (recencyDays > maxRecencyDays) maxRecencyDays = recencyDays;
    }

    for (const info of tempInfos) {
      const p = info.p;
      const titleLen = info.titleLen;
      const recencyDays = info.recencyDays;

      const catIdx = p.category_id ? catMap.get(p.category_id) ?? 0 : 0;
      const brandIdx = p.brand_id ? brandMap.get(p.brand_id) ?? 0 : 0;

      // One-hot-ish for category/brand using normalized index (simple approach)
      // Note: For small soms this works OK. For many categories, consider embedding.
      const v: number[] = [
        p.is_sale ? 1 : 0,
        p.is_drop ? 1 : 0,
        catIdx / Math.max(1, catCounter - 1), // normalized
        brandIdx / Math.max(1, brandCounter - 1),
        titleLen / maxTitleLen,
        recencyDays / maxRecencyDays
      ];
      vs.push(v);
      idxToId.push(p.id);
    }

    return { vectors: vs, productIndexToId: idxToId };
  }, [products]);

  // -------------------- SOM: initialize and controls --------------------
  // create a fresh SOM when grid dims or vector dim changes
  useEffect(() => {
    if (vectors.length === 0) return;
    const dim = vectors[0].length;
    const s = new SOM(gridW, gridH, dim);
    setSom(s);
    // reset mapping counts
    setNodeCounts(new Array(gridW * gridH).fill(0));
    setMapping({});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gridW, gridH, vectors.length]);

  // Train SOM (runs on the main thread; good to keep epochs small for large datasets)
  const handleTrain = async () => {
    if (!som || vectors.length === 0) return;
    setTraining(true);
    setTrainProgress(0);

    // clone dataset to avoid in-place shuffling in useMemo arrays
    const dataCopy = vectors.map(v => v.slice());

    // Provide onEpoch update
    som.train(dataCopy, {
      epochs,
      initialLR: learningRate,
      initialRadius: Math.max(gridW, gridH) / 2,
      onEpoch: (epoch, info) => {
        setTrainProgress(Math.round((epoch / epochs) * 100));
      }
    });

    // After training, map every product to its BMU and compute counts
    const counts = new Array(gridW * gridH).fill(0);
    const mapRes: Record<string, { x: number; y: number; dist: number }> = {};
    for (let i = 0; i < vectors.length; i++) {
      const vec = vectors[i];
      const res = som.mapVector(vec);
      const idx = som.nodeIndex(res.x, res.y);
      counts[idx] = (counts[idx] || 0) + 1;
      mapRes[productIndexToId[i]] = { x: res.x, y: res.y, dist: res.dist };
    }
    setNodeCounts(counts);
    setMapping(mapRes);

    setTraining(false);
    setTrainProgress(100);
  };

  // Build per-node product lists (for hover / inspection)
  const nodeProducts = useMemo(() => {
    const nodes: Record<number, Product[]> = {};
    for (let i = 0; i < productIndexToId.length; i++) {
      const id = productIndexToId[i];
      const m = mapping[id];
      if (!m) continue;
      const idx = m.x * (som ? som.height : gridH) + m.y;
      nodes[idx] = nodes[idx] || [];
      const p = products.find(pp => pp.id === id);
      if (p) nodes[idx].push(p);
    }
    return nodes;
  }, [mapping, products, productIndexToId, som, gridH]);

  // Color helper: map node index to an HSL color
  const colorForIndex = (i: number, max: number) => {
    const hue = Math.round((i / Math.max(1, max)) * 260); // 0..260
    // if node empty, keep very light
    return `hsl(${hue}deg 85% 55%)`;
  };

  // -------------------- Loading / Error UI --------------------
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

  // -------------------- Render --------------------
  return (
    <DashboardLayout>
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-6 md:p-10">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Dashboard Analysis</h1>
            <p className="text-slate-500 mt-1">Overview of products and order performance. SOM clusters shown below.</p>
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
                  <XAxis dataKey="name" tick={{ fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(value) => `₮${value / 1000}k`} />
                  <Tooltip
                    cursor={{ fill: '#F1F5F9' }}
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
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* SOM Controls & Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800">Product SOM (lightweight)</h3>
              <div className="flex items-center gap-2">
                <label className="text-sm text-slate-500">Grid</label>
                <input type="number" value={gridW} onChange={(e) => setGridW(Math.max(2, Number(e.target.value) || 2))} className="w-14 px-2 py-1 border rounded" />
                <span className="text-sm text-slate-400">×</span>
                <input type="number" value={gridH} onChange={(e) => setGridH(Math.max(2, Number(e.target.value) || 2))} className="w-14 px-2 py-1 border rounded" />
              </div>
            </div>

            <div className="flex items-center gap-4 mb-4">
              <div>
                <label className="text-sm text-slate-500 block">Epochs</label>
                <input type="range" min={5} max={300} value={epochs} onChange={(e) => setEpochs(Number(e.target.value))} />
                <div className="text-xs text-slate-400">{epochs} epochs</div>
              </div>
              <div>
                <label className="text-sm text-slate-500 block">Initial LR</label>
                <input type="range" min={0.01} max={1} step={0.01} value={learningRate} onChange={(e) => setLearningRate(Number(e.target.value))} />
                <div className="text-xs text-slate-400">{learningRate.toFixed(2)}</div>
              </div>

              <div className="ml-auto flex items-center gap-2">
                <button
                  onClick={handleTrain}
                  disabled={training || vectors.length === 0}
                  className="bg-indigo-600 text-white px-4 py-2 rounded shadow-sm disabled:opacity-60"
                >
                  {training ? `Training (${trainProgress}%)` : 'Train SOM'}
                </button>
                <button
                  onClick={() => {
                    // reset weights
                    if (!som) return;
                    som.initRandomWeights();
                    setMapping({});
                    setNodeCounts(new Array(gridW * gridH).fill(0));
                    setTrainProgress(0);
                  }}
                  className="bg-white border px-3 py-2 rounded"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Grid visualization */}
            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${gridW * 100} ${gridH * 100}`}
                width="100%"
                height={gridH * 50}
                className="rounded"
              >
                {Array.from({ length: gridW }).map((_, gx) =>
                  Array.from({ length: gridH }).map((_, gy) => {
                    const idx = gx * gridH + gy;
                    const count = nodeCounts[idx] || 0;
                    // fill color
                    const fill = count === 0 ? '#F8FAFC' : colorForIndex(idx, Math.max(1, gridW * gridH));
                    return (
                      <g key={`${gx}-${gy}`}
                         transform={`translate(${gx * 100}, ${gy * 100})`}
                         onMouseEnter={() => setHoverNode({ x: gx, y: gy })}
                         onMouseLeave={() => setHoverNode(null)}
                      >
                        <rect x={0} y={0} width={96} height={96} rx={10} ry={10} fill={fill} stroke="#e6eef8" />
                        <text x={8} y={18} fontSize={11} fill="#0f172a" fontWeight={600}>
                          {count} item{count === 1 ? '' : 's'}
                        </text>
                        <text x={8} y={34} fontSize={10} fill="#475569">
                          ({gx},{gy})
                        </text>
                      </g>
                    );
                  })
                )}
              </svg>
            </div>

            {/* Hover panel */}
            <div className="mt-4 bg-slate-50 p-3 rounded">
              <div className="text-sm text-slate-600">
                {hoverNode ? (
                  <>
                    <div className="font-medium">Node ({hoverNode.x},{hoverNode.y})</div>
                    <div className="text-xs text-slate-500 mb-2">{(nodeProducts[hoverNode.x * gridH + hoverNode.y] || []).length} mapped products</div>
                    <div className="flex flex-wrap gap-2">
                      {(nodeProducts[hoverNode.x * gridH + hoverNode.y] || []).slice(0, 8).map((p) => (
                        <div key={p.id} className="px-2 py-1 bg-white border rounded text-xs">
                          {p.title || p.name}
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="text-slate-500">Hover a SOM node to inspect mapped products.</div>
                )}
              </div>
            </div>
          </Card>

          {/* Product list / SOM legend */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800">Product Inventory</h3>
              <div className="text-xs text-slate-500">SOM shows grouping by product features</div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="pb-3 pl-2 pt-3 font-medium">Product Name</th>
                    <th className="pb-3 pt-3 font-medium">SOM Node</th>
                    <th className="pb-3 pr-2 pt-3 font-medium text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.slice(0, 50).map((product) => {
                    const m = mapping[product.id];
                    const nodeText = m ? `(${m.x},${m.y})` : '—';
                    const fill = m ? colorForIndex((m.x * (som ? som.height : gridH) + m.y), Math.max(1, gridW * gridH)) : undefined;
                    return (
                      <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 pl-2">
                          <div className="font-medium text-slate-900">{product.title || product.name}</div>
                          <div className="flex gap-2 mt-1">
                            {product.is_sale && <span className="text-[10px] px-1.5 py-0.5 bg-red-50 text-red-600 rounded">SALE</span>}
                            {product.is_drop && <span className="text-[10px] px-1.5 py-0.5 bg-purple-50 text-purple-600 rounded">DROP</span>}
                          </div>
                        </td>
                        <td className="py-3">
                          <div className="inline-flex items-center gap-2">
                            <span style={{ background: fill }} className="w-3 h-3 rounded-full inline-block" />
                            <span className="text-slate-600 text-sm">{nodeText}</span>
                          </div>
                        </td>
                        <td className="py-3 pr-2 text-right">
                          <button className="text-xs font-medium text-slate-500 hover:text-indigo-600 border border-slate-200 hover:border-indigo-300 px-3 py-1 rounded transition-colors">
                            Edit
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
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

          {/* Product List (duplicate but retained for layout) */}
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
    </DashboardLayout>
  );
}
