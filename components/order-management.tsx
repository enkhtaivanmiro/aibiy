"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  DollarSign,
  Eye,
  MoreHorizontal,
} from "lucide-react";
import { OrderDetails } from "./order-details";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import { OrderStatusUpdate } from "./order-status-update";

interface Orders {
  id: string;
  created_at: string;
  updated_at: string;
  full_name: string;
  email: string;
  phone_number: string;
  address: string;
  status: string;
  promo_id?: string;
  total: number;
  subtotal: number;
}

export function OrderManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("orders"); // Tracks selected tab
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [orders, setOrders] = useState<Orders[]>([]);
  const [loading, setLoading] = useState(true);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);

  const authFetch = useAuthFetch();
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const response = await authFetch(`${baseUrl}/orders`);
        if (!response.ok) throw new Error("Failed to fetch orders");
        const data: Orders[] = await response.json();
        setOrders(data);
      } catch (error) {
        console.error("Failed to fetch orders:", error);
        alert("Failed to fetch orders. Check console for details.");
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  // Filtered orders for table and stats
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;

    const matchesTab = activeTab === "orders" || order.status === activeTab;

    return matchesSearch && matchesStatus && matchesTab;
  });

  // Compute summary stats
  const totalOrdersCount = filteredOrders.length;
  const cancelledOrdersCount = filteredOrders.filter(
    (o) => o.status === "cancelled"
  ).length;
  const paidOrdersCount = filteredOrders.filter(
    (o) => o.status === "paid"
  ).length;
  const totalRevenueAmount = filteredOrders
    .filter((o) => o.status === "paid")
    .reduce((sum, o) => sum + o.total, 0);

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: {
        variant: "secondary" as const,
        icon: Clock,
        color: "text-yellow-600",
      },
      processing: {
        variant: "default" as const,
        icon: Package,
        color: "text-blue-600",
      },
      shipped: {
        variant: "default" as const,
        icon: Truck,
        color: "text-purple-600",
      },
      delivered: {
        variant: "default" as const,
        icon: CheckCircle,
        color: "text-green-600",
      },
      cancelled: {
        variant: "destructive" as const,
        icon: XCircle,
        color: "text-red-600",
      },
      paid: {
        variant: "default" as const,
        icon: CheckCircle,
        color: "text-green-600",
      },
    };
    const config = statusConfig[status as keyof typeof statusConfig];
    const Icon = config?.icon || Clock;

    return (
      <Badge
        variant={config?.variant || "secondary"}
        className="flex items-center gap-1"
      >
        <Icon className="h-3 w-3" />
        <span className="capitalize">{status}</span>
      </Badge>
    );
  };

  const handleViewOrder = (orderId: string) => {
    setSelectedOrder(orderId);
    setShowOrderDetails(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Order Management
          </h1>
          <p className="text-muted-foreground">
            Track and manage customer orders and fulfillment
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Orders
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalOrdersCount}</div>
            <p className="text-xs text-muted-foreground">
              {activeTab === "orders" ? "All time" : `Filtered by ${activeTab}`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Cancelled Orders
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {cancelledOrdersCount}
            </div>
            <p className="text-xs text-muted-foreground">Cancelled orders</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Paid
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {paidOrdersCount}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Revenue
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₮{totalRevenueAmount.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Sum of paid orders</p>
          </CardContent>
        </Card>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="orders">All Orders</TabsTrigger>
          <TabsTrigger value="cancelled">
            Cancelled ({cancelledOrdersCount})
          </TabsTrigger>
          <TabsTrigger value="paid">Paid ({paidOrdersCount})</TabsTrigger>
        </TabsList>

        <TabsContent value="orders">
          {loading ? (
            <div>Loading orders...</div>
          ) : (
            <OrdersTable
              orders={filteredOrders}
              selectedOrders={selectedOrders}
              setSelectedOrders={setSelectedOrders}
              onViewDetails={handleViewOrder}
              onEditStatus={(id) => {
                setEditingOrderId(id);
                setShowStatusModal(true);
              }}
            />
          )}
        </TabsContent>

        <TabsContent value="cancelled">
          {loading ? (
            <div>Loading orders...</div>
          ) : (
            <OrdersTable
              orders={filteredOrders.filter((o) => o.status === "cancelled")}
              selectedOrders={selectedOrders}
              setSelectedOrders={setSelectedOrders}
              onViewDetails={handleViewOrder}
              onEditStatus={(id) => {
                setEditingOrderId(id);
                setShowStatusModal(true);
              }}
            />
          )}
        </TabsContent>

        <TabsContent value="paid">
          {loading ? (
            <div>Loading orders...</div>
          ) : (
            <OrdersTable
              orders={filteredOrders.filter((o) => o.status === "paid")}
              selectedOrders={selectedOrders}
              setSelectedOrders={setSelectedOrders}
              onViewDetails={handleViewOrder}
              onEditStatus={(id) => {
                setEditingOrderId(id);
                setShowStatusModal(true);
              }}
            />
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={showOrderDetails} onOpenChange={setShowOrderDetails}>
        <DialogContent className="sm:max-w-screen-xl max-w-screen-2xl w-full max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order Details - {selectedOrder}</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <OrderDetails
              orderId={selectedOrder}
              onClose={() => setShowOrderDetails(false)}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showStatusModal} onOpenChange={setShowStatusModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Update Order Status - {editingOrderId}</DialogTitle>
          </DialogHeader>
          {editingOrderId && (
            <OrderStatusUpdate
              orderId={editingOrderId}
              onClose={() => setShowStatusModal(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );

  function OrdersTable({
    orders,
    selectedOrders,
    setSelectedOrders,
    onViewDetails,
    onEditStatus,
  }: {
    orders: Orders[];
    selectedOrders: string[];
    setSelectedOrders: React.Dispatch<React.SetStateAction<string[]>>;
    onViewDetails: (id: string) => void;
    onEditStatus: (id: string) => void;
  }) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Orders Overview</CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search orders..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="complete">Complete</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <input type="checkbox" className="rounded" />
                </TableHead>
                <TableHead>Order ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <input
                      type="checkbox"
                      className="rounded"
                      checked={selectedOrders.includes(order.id)}
                      onChange={(e) => {
                        if (e.target.checked)
                          setSelectedOrders([...selectedOrders, order.id]);
                        else
                          setSelectedOrders(
                            selectedOrders.filter((id) => id !== order.id)
                          );
                      }}
                    />
                  </TableCell>
                  <TableCell className="font-mono text-sm font-medium">
                    {order.id}
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{order.full_name}</div>
                      <div className="text-sm text-muted-foreground">
                        {order.email}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(order.status)}</TableCell>
                  <TableCell className="font-medium">
                    ₮{order.total?.toFixed(2) ?? "0.00"}
                  </TableCell>
                  <TableCell>
                    {new Date(order.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => onViewDetails(order.id)}
                        >
                          <Eye className="h-4 w-4 mr-2" /> View Details
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    );
  }
}
