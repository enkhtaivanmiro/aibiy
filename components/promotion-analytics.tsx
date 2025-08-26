"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { TrendingUp, TrendingDown, Users, DollarSign, Percent, Target } from "lucide-react"

const promotionUsageData = [
  { name: "SAVE10", used: 245, limit: 500, revenue: 2450 },
  { name: "FREESHIP", used: 189, limit: 300, revenue: 1890 },
  { name: "WELCOME20", used: 67, limit: 100, revenue: 1340 },
  { name: "FLASH50", used: 423, limit: 1000, revenue: 8460 },
]

const dailyUsageData = [
  { date: "Mon", usage: 45, revenue: 890 },
  { date: "Tue", usage: 52, revenue: 1040 },
  { date: "Wed", usage: 38, revenue: 760 },
  { date: "Thu", usage: 61, revenue: 1220 },
  { date: "Fri", usage: 73, revenue: 1460 },
  { date: "Sat", usage: 89, revenue: 1780 },
  { date: "Sun", usage: 67, revenue: 1340 },
]

const promotionTypeData = [
  { name: "Percentage Off", value: 45, color: "#10b981" },
  { name: "Fixed Amount", value: 30, color: "#3b82f6" },
  { name: "Free Shipping", value: 25, color: "#f59e0b" },
]

export function PromotionAnalytics() {
  const totalUsage = promotionUsageData.reduce((sum, promo) => sum + promo.used, 0)
  const totalRevenue = promotionUsageData.reduce((sum, promo) => sum + promo.revenue, 0)
  const avgUsageRate =
    (promotionUsageData.reduce((sum, promo) => sum + promo.used / promo.limit, 0) / promotionUsageData.length) * 100

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Usage</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsage.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              <span className="inline-flex items-center text-emerald-600">
                <TrendingUp className="h-3 w-3 mr-1" />
                +12.5%
              </span>{" "}
              from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue Impact</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              <span className="inline-flex items-center text-emerald-600">
                <TrendingUp className="h-3 w-3 mr-1" />
                +8.2%
              </span>{" "}
              from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Usage Rate</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgUsageRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              <span className="inline-flex items-center text-red-600">
                <TrendingDown className="h-3 w-3 mr-1" />
                -2.1%
              </span>{" "}
              from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Promotions</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">
              <span className="inline-flex items-center text-emerald-600">
                <TrendingUp className="h-3 w-3 mr-1" />
                +3
              </span>{" "}
              new this month
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Promotion Usage Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Promotion Usage</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={promotionUsageData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="used" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Daily Usage Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Usage Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailyUsageData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="usage" stroke="#10b981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Promotion Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Promotion Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {promotionUsageData.map((promo) => (
                <div key={promo.name} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">{promo.name}</Badge>
                      <span className="text-sm text-muted-foreground">
                        {promo.used}/{promo.limit} used
                      </span>
                    </div>
                    <span className="text-sm font-medium">${promo.revenue.toLocaleString()}</span>
                  </div>
                  <Progress value={(promo.used / promo.limit) * 100} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Promotion Types Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Promotion Types</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={promotionTypeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {promotionTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {promotionTypeData.map((type) => (
                <div key={type.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: type.color }} />
                    <span className="text-sm">{type.name}</span>
                  </div>
                  <span className="text-sm font-medium">{type.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
