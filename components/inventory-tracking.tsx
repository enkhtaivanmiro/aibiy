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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  Filter,
  Download,
  Upload,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Package,
  Warehouse,
  Edit,
  Plus,
} from "lucide-react";
import { StockAdjustmentForm } from "./stock-adjustment-form";
import { BulkStockUpdate } from "./bulk-stock-update";
import { useAuthFetch } from "@/hooks/useAuthFetch";

interface Products {
  id: string;
  name: string;
  is_drop: boolean;
  is_hide: boolean;
  is_sale: boolean;
  min_price: number;
  max_price: number;
  brand_id?: string;
  category_id?: string;
  cover?: string;
}

const mockInventoryItems = [
  {
    id: 1,
    productName: "Wireless Headphones",
    sku: "WH-001-BLK",
    variant: "Black",
    currentStock: 45,
    reservedStock: 8,
    availableStock: 37,
    reorderLevel: 20,
    maxStock: 100,
    lastUpdated: "2024-01-15T10:30:00Z",
    status: "in_stock",
    location: "Warehouse A",
    cost: 45.0,
    value: 2025.0,
  },
  {
    id: 2,
    productName: "Gaming Mouse",
    sku: "GM-002-RED",
    variant: "Red",
    currentStock: 12,
    reservedStock: 5,
    availableStock: 7,
    reorderLevel: 15,
    maxStock: 50,
    lastUpdated: "2024-01-14T15:45:00Z",
    status: "low_stock",
    location: "Warehouse B",
    cost: 25.0,
    value: 300.0,
  },
  {
    id: 3,
    productName: "Smart Watch",
    sku: "SW-003-SIL",
    variant: "Silver",
    currentStock: 0,
    reservedStock: 0,
    availableStock: 0,
    reorderLevel: 10,
    maxStock: 30,
    lastUpdated: "2024-01-13T09:15:00Z",
    status: "out_of_stock",
    location: "Warehouse A",
    cost: 120.0,
    value: 0.0,
  },
];

const mockStockMovements = [
  {
    id: 1,
    productName: "Wireless Headphones",
    sku: "WH-001-BLK",
    type: "adjustment",
    quantity: -5,
    reason: "Damaged goods",
    timestamp: "2024-01-15T10:30:00Z",
    user: "John Doe",
  },
  {
    id: 2,
    productName: "Gaming Mouse",
    sku: "GM-002-RED",
    type: "sale",
    quantity: -3,
    reason: "Order #ORD-1234",
    timestamp: "2024-01-15T09:15:00Z",
    user: "System",
  },
  {
    id: 3,
    productName: "Smart Watch",
    sku: "SW-003-SIL",
    type: "restock",
    quantity: +25,
    reason: "Purchase order #PO-5678",
    timestamp: "2024-01-14T14:20:00Z",
    user: "Jane Smith",
  },
];

export function InventoryTracking() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showStockAdjustment, setShowStockAdjustment] = useState(false);
  const [showBulkUpdate, setShowBulkUpdate] = useState(false);
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [products, setProducts] = useState<Products[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  });

  const authFetch = useAuthFetch();
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await authFetch(`${baseUrl}/product`);
      if (!response.ok) throw new Error("Failed to fetch products");
      const data = await response.json();
    } catch (error) {
      console.error(error);
    }
  };

  const filteredItems = mockInventoryItems.filter((item) => {
    const matchesSearch =
      item.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (
    status: string,
    currentStock: number,
    reorderLevel: number
  ) => {
    if (status === "out_of_stock" || currentStock === 0) {
      return <Badge variant="destructive">Out of Stock</Badge>;
    }
    if (status === "low_stock" || currentStock <= reorderLevel) {
      return <Badge className="bg-yellow-500 text-white">Low Stock</Badge>;
    }
    return (
      <Badge className="bg-primary text-primary-foreground">In Stock</Badge>
    );
  };

  const getMovementIcon = (type: string) => {
    switch (type) {
      case "sale":
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      case "restock":
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case "adjustment":
        return <Edit className="h-4 w-4 text-blue-500" />;
      default:
        return <Package className="h-4 w-4" />;
    }
  };

  const totalValue = mockInventoryItems.reduce(
    (sum, item) => sum + item.value,
    0
  );
  const lowStockCount = mockInventoryItems.filter(
    (item) =>
      item.status === "low_stock" || item.currentStock <= item.reorderLevel
  ).length;
  const outOfStockCount = mockInventoryItems.filter(
    (item) => item.status === "out_of_stock" || item.currentStock === 0
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Inventory Tracking
          </h1>
          <p className="text-muted-foreground">
            Monitor stock levels, track movements, and manage inventory
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Dialog open={showBulkUpdate} onOpenChange={setShowBulkUpdate}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Upload className="h-4 w-4 mr-2" />
                Bulk Update
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Bulk Stock Update</DialogTitle>
              </DialogHeader>
              <BulkStockUpdate onClose={() => setShowBulkUpdate(false)} />
            </DialogContent>
          </Dialog>

          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>

          <Dialog
            open={showStockAdjustment}
            onOpenChange={setShowStockAdjustment}
          >
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Stock Adjustment
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Stock Adjustment</DialogTitle>
              </DialogHeader>
              <StockAdjustmentForm
                onClose={() => setShowStockAdjustment(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Inventory Value
            </CardTitle>
            <Warehouse className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalValue.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Across all products</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total SKUs
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {mockInventoryItems.length}
            </div>
            <p className="text-xs text-muted-foreground">Active variants</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Low Stock Items
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {lowStockCount}
            </div>
            <p className="text-xs text-muted-foreground">Need reordering</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Out of Stock
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {outOfStockCount}
            </div>
            <p className="text-xs text-muted-foreground">Immediate attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="inventory" className="space-y-4">
        <TabsList>
          <TabsTrigger value="inventory">Current Inventory</TabsTrigger>
          <TabsTrigger value="movements">Stock Movements</TabsTrigger>
          <TabsTrigger value="alerts">Alerts & Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Inventory Overview</CardTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search inventory..."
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
                      <SelectItem value="in_stock">In Stock</SelectItem>
                      <SelectItem value="low_stock">Low Stock</SelectItem>
                      <SelectItem value="out_of_stock">Out of Stock</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="sm">
                    <Filter className="h-4 w-4 mr-2" />
                    Filter
                  </Button>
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
                    <TableHead>Product</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Current Stock</TableHead>
                    <TableHead>Reserved</TableHead>
                    <TableHead>Available</TableHead>
                    <TableHead>Reorder Level</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <input
                          type="checkbox"
                          className="rounded"
                          checked={selectedItems.includes(item.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedItems([...selectedItems, item.id]);
                            } else {
                              setSelectedItems(
                                selectedItems.filter((id) => id !== item.id)
                              );
                            }
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{item.productName}</div>
                          <div className="text-sm text-muted-foreground">
                            {item.variant}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {item.sku}
                      </TableCell>
                      <TableCell className="font-medium">
                        {item.currentStock}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {item.reservedStock}
                      </TableCell>
                      <TableCell className="font-medium">
                        {item.availableStock}
                      </TableCell>
                      <TableCell>{item.reorderLevel}</TableCell>
                      <TableCell>
                        {getStatusBadge(
                          item.status,
                          item.currentStock,
                          item.reorderLevel
                        )}
                      </TableCell>
                      <TableCell className="font-medium">
                        ${item.value.toFixed(2)}
                      </TableCell>
                      <TableCell>{item.location}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="movements" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Stock Movements</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockStockMovements.map((movement) => (
                    <TableRow key={movement.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getMovementIcon(movement.type)}
                          <span className="capitalize">{movement.type}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {movement.productName}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {movement.sku}
                      </TableCell>
                      <TableCell>
                        <span
                          className={
                            movement.quantity > 0
                              ? "text-green-600"
                              : "text-red-600"
                          }
                        >
                          {movement.quantity > 0 ? "+" : ""}
                          {movement.quantity}
                        </span>
                      </TableCell>
                      <TableCell>{movement.reason}</TableCell>
                      <TableCell>{movement.user}</TableCell>
                      <TableCell>
                        {new Date(movement.timestamp).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <div className="grid gap-4">
            <Card className="border-yellow-200 bg-yellow-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-yellow-800">
                  <AlertTriangle className="h-5 w-5" />
                  Low Stock Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockInventoryItems
                    .filter(
                      (item) =>
                        item.currentStock <= item.reorderLevel &&
                        item.currentStock > 0
                    )
                    .map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3 bg-white rounded-lg"
                      >
                        <div>
                          <div className="font-medium">
                            {item.productName} - {item.variant}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Current: {item.currentStock} | Reorder Level:{" "}
                            {item.reorderLevel}
                          </div>
                        </div>
                        <Button size="sm">Reorder</Button>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-red-200 bg-red-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-800">
                  <AlertTriangle className="h-5 w-5" />
                  Out of Stock Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockInventoryItems
                    .filter((item) => item.currentStock === 0)
                    .map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3 bg-white rounded-lg"
                      >
                        <div>
                          <div className="font-medium">
                            {item.productName} - {item.variant}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            SKU: {item.sku} | Last Updated:{" "}
                            {new Date(item.lastUpdated).toLocaleDateString()}
                          </div>
                        </div>
                        <Button size="sm" variant="destructive">
                          Urgent Reorder
                        </Button>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
