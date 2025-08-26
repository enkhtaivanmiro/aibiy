"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Switch } from "@/components/ui/switch"
import {
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  MoreHorizontal,
  Tag,
  TrendingUp,
  Users,
  DollarSign,
  Calendar,
  Copy,
  Eye,
  BarChart3,
} from "lucide-react"
import { PromotionForm } from "./promotion-form"
import { PromotionAnalytics } from "./promotion-analytics"

// Mock data - in real app this would come from API
const mockPromotions = [
  {
    id: 1,
    name: "SAVE10",
    description: "10% off all orders",
    type: "percentage",
    value: 10,
    minOrderAmount: 50,
    maxDiscount: 100,
    usageLimit: 1000,
    usageCount: 234,
    isActive: true,
    startDate: "2024-01-01T00:00:00Z",
    endDate: "2024-03-31T23:59:59Z",
    createdAt: "2023-12-15T10:00:00Z",
    applicableProducts: "all",
    customerSegment: "all",
  },
  {
    id: 2,
    name: "FREESHIP",
    description: "Free shipping on orders over $75",
    type: "free_shipping",
    value: 0,
    minOrderAmount: 75,
    maxDiscount: null,
    usageLimit: null,
    usageCount: 567,
    isActive: true,
    startDate: "2024-01-01T00:00:00Z",
    endDate: "2024-12-31T23:59:59Z",
    createdAt: "2023-12-10T14:30:00Z",
    applicableProducts: "all",
    customerSegment: "all",
  },
  {
    id: 3,
    name: "WELCOME20",
    description: "$20 off first order",
    type: "fixed_amount",
    value: 20,
    minOrderAmount: 100,
    maxDiscount: null,
    usageLimit: null,
    usageCount: 89,
    isActive: true,
    startDate: "2024-01-01T00:00:00Z",
    endDate: "2024-12-31T23:59:59Z",
    createdAt: "2023-12-05T09:15:00Z",
    applicableProducts: "all",
    customerSegment: "new_customers",
  },
  {
    id: 4,
    name: "SUMMER25",
    description: "25% off summer collection",
    type: "percentage",
    value: 25,
    minOrderAmount: 0,
    maxDiscount: 200,
    usageLimit: 500,
    usageCount: 456,
    isActive: false,
    startDate: "2023-06-01T00:00:00Z",
    endDate: "2023-08-31T23:59:59Z",
    createdAt: "2023-05-15T16:45:00Z",
    applicableProducts: "category:summer",
    customerSegment: "all",
  },
]

export function PromotionsManagement() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [selectedPromotions, setSelectedPromotions] = useState<number[]>([])
  const [showPromotionForm, setShowPromotionForm] = useState(false)
  const [showAnalytics, setShowAnalytics] = useState(false)
  const [editingPromotion, setEditingPromotion] = useState<number | null>(null)

  const filteredPromotions = mockPromotions.filter((promo) => {
    const matchesSearch =
      promo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      promo.description.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && promo.isActive) ||
      (statusFilter === "inactive" && !promo.isActive)

    const matchesType = typeFilter === "all" || promo.type === typeFilter

    return matchesSearch && matchesStatus && matchesType
  })

  const getTypeBadge = (type: string) => {
    const typeConfig = {
      percentage: { variant: "default" as const, label: "Percentage" },
      fixed_amount: { variant: "secondary" as const, label: "Fixed Amount" },
      free_shipping: { variant: "outline" as const, label: "Free Shipping" },
    }

    const config = typeConfig[type as keyof typeof typeConfig]
    return <Badge variant={config?.variant || "outline"}>{config?.label || type}</Badge>
  }

  const getStatusBadge = (isActive: boolean, endDate: string) => {
    const now = new Date()
    const end = new Date(endDate)

    if (!isActive) {
      return <Badge variant="secondary">Inactive</Badge>
    }

    if (end < now) {
      return <Badge variant="destructive">Expired</Badge>
    }

    return <Badge className="bg-primary text-primary-foreground">Active</Badge>
  }

  const formatValue = (type: string, value: number) => {
    switch (type) {
      case "percentage":
        return `${value}%`
      case "fixed_amount":
        return `$${value}`
      case "free_shipping":
        return "Free Shipping"
      default:
        return value.toString()
    }
  }

  const handleToggleStatus = async (id: number, currentStatus: boolean) => {
    // Handle status toggle - call PATCH /promos/{id} API
    console.log("Toggling promotion status:", { id, newStatus: !currentStatus })
  }

  const handleDeletePromotion = async (id: number) => {
    // Handle deletion - call DELETE /promos/{id} API
    console.log("Deleting promotion:", id)
  }

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    // Show toast notification
  }

  // Calculate stats
  const activePromotions = mockPromotions.filter((p) => p.isActive).length
  const totalUsage = mockPromotions.reduce((sum, promo) => sum + promo.usageCount, 0)
  const totalSavings = mockPromotions.reduce((sum, promo) => {
    if (promo.type === "percentage") {
      return sum + promo.usageCount * 50 // Estimated average savings
    } else if (promo.type === "fixed_amount") {
      return sum + promo.usageCount * promo.value
    }
    return sum + promo.usageCount * 10 // Estimated shipping savings
  }, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Promotions Management</h1>
          <p className="text-muted-foreground">Create and manage discount codes, coupons, and promotional offers</p>
        </div>

        <div className="flex items-center gap-3">
          <Dialog open={showAnalytics} onOpenChange={setShowAnalytics}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <BarChart3 className="h-4 w-4 mr-2" />
                Analytics
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl">
              <DialogHeader>
                <DialogTitle>Promotion Analytics</DialogTitle>
              </DialogHeader>
              <PromotionAnalytics />
            </DialogContent>
          </Dialog>

          <Dialog open={showPromotionForm} onOpenChange={setShowPromotionForm}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Promotion
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingPromotion ? "Edit Promotion" : "Create New Promotion"}</DialogTitle>
              </DialogHeader>
              <PromotionForm
                promotionId={editingPromotion}
                onClose={() => {
                  setShowPromotionForm(false)
                  setEditingPromotion(null)
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Promotions</CardTitle>
            <Tag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activePromotions}</div>
            <p className="text-xs text-muted-foreground">Currently running</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Usage</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsage.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Times used</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Savings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalSavings.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Customer savings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Conversion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">23.4%</div>
            <p className="text-xs text-muted-foreground">Promo to purchase</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Promotions</TabsTrigger>
          <TabsTrigger value="active">Active ({activePromotions})</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
          <TabsTrigger value="expired">Expired</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Promotions Overview</CardTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search promotions..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 w-64"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="percentage">Percentage</SelectItem>
                      <SelectItem value="fixed_amount">Fixed Amount</SelectItem>
                      <SelectItem value="free_shipping">Free Shipping</SelectItem>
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
                    <TableHead>Code</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Usage</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>End Date</TableHead>
                    <TableHead>Active</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPromotions.map((promo) => (
                    <TableRow key={promo.id}>
                      <TableCell>
                        <input
                          type="checkbox"
                          className="rounded"
                          checked={selectedPromotions.includes(promo.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedPromotions([...selectedPromotions, promo.id])
                            } else {
                              setSelectedPromotions(selectedPromotions.filter((id) => id !== promo.id))
                            }
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-medium">{promo.name}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCopyCode(promo.name)}
                            className="h-6 w-6 p-0"
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs truncate">{promo.description}</div>
                      </TableCell>
                      <TableCell>{getTypeBadge(promo.type)}</TableCell>
                      <TableCell className="font-medium">{formatValue(promo.type, promo.value)}</TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{promo.usageCount.toLocaleString()}</div>
                          {promo.usageLimit && (
                            <div className="text-muted-foreground">/ {promo.usageLimit.toLocaleString()}</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(promo.isActive, promo.endDate)}</TableCell>
                      <TableCell>{new Date(promo.endDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Switch
                          checked={promo.isActive}
                          onCheckedChange={() => handleToggleStatus(promo.id, promo.isActive)}
                        />
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => {
                                setEditingPromotion(promo.id)
                                setShowPromotionForm(true)
                              }}
                            >
                              <Edit className="h-4 w-4 mr-2" />
                              Edit Promotion
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Copy className="h-4 w-4 mr-2" />
                              Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => handleDeletePromotion(promo.id)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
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
        </TabsContent>

        <TabsContent value="active" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Promotions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {mockPromotions
                  .filter((promo) => promo.isActive && new Date(promo.endDate) > new Date())
                  .map((promo) => (
                    <Card key={promo.id} className="border-primary/20">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="font-mono font-bold text-lg">{promo.name}</div>
                          {getTypeBadge(promo.type)}
                        </div>
                        <p className="text-sm text-muted-foreground">{promo.description}</p>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span>Value:</span>
                          <span className="font-medium">{formatValue(promo.type, promo.value)}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span>Used:</span>
                          <span className="font-medium">{promo.usageCount.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span>Ends:</span>
                          <span className="font-medium">{new Date(promo.endDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2 pt-2">
                          <Button size="sm" variant="outline" className="flex-1 bg-transparent">
                            <Edit className="h-3 w-3 mr-1" />
                            Edit
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleCopyCode(promo.name)}>
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scheduled" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Scheduled Promotions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No scheduled promotions found.</p>
                <p className="text-sm">Create promotions with future start dates to see them here.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expired" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Expired Promotions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockPromotions
                  .filter((promo) => new Date(promo.endDate) < new Date())
                  .map((promo) => (
                    <div
                      key={promo.id}
                      className="flex items-center justify-between p-4 border border-border rounded-lg opacity-75"
                    >
                      <div className="flex items-center gap-4">
                        <div>
                          <div className="font-mono font-medium">{promo.name}</div>
                          <div className="text-sm text-muted-foreground">{promo.description}</div>
                        </div>
                        <div className="text-sm">
                          <div>Used: {promo.usageCount.toLocaleString()} times</div>
                          <div className="text-muted-foreground">
                            Expired: {new Date(promo.endDate).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline">
                          View Report
                        </Button>
                        <Button size="sm" variant="outline">
                          Duplicate
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
