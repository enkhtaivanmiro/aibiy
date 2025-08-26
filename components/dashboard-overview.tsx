import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Package, Warehouse, ShoppingCart, TrendingUp, AlertTriangle, DollarSign } from 'lucide-react'

const stats = [
  {
    title: 'Total Products',
    value: '1,234',
    change: '+12%',
    changeType: 'positive' as const,
    icon: Package,
  },
  {
    title: 'Low Stock Items',
    value: '23',
    change: '+5',
    changeType: 'negative' as const,
    icon: AlertTriangle,
  },
  {
    title: 'Pending Orders',
    value: '89',
    change: '-8%',
    changeType: 'positive' as const,
    icon: ShoppingCart,
  },
  {
    title: 'Revenue Today',
    value: '$12,345',
    change: '+18%',
    changeType: 'positive' as const,
    icon: DollarSign,
  },
]

const recentActivity = [
  {
    id: 1,
    type: 'stock_update',
    message: 'Stock updated for "Wireless Headphones"',
    time: '2 minutes ago',
    status: 'success',
  },
  {
    id: 2,
    type: 'new_order',
    message: 'New order #ORD-1234 received',
    time: '5 minutes ago',
    status: 'info',
  },
  {
    id: 3,
    type: 'low_stock',
    message: 'Low stock alert for "Gaming Mouse"',
    time: '10 minutes ago',
    status: 'warning',
  },
  {
    id: 4,
    type: 'product_added',
    message: 'New product "Smart Watch" added',
    time: '15 minutes ago',
    status: 'success',
  },
]

export function DashboardOverview() {
  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="flex items-center gap-1 text-xs">
                <Badge 
                  variant={stat.changeType === 'positive' ? 'default' : 'destructive'}
                  className="text-xs"
                >
                  {stat.change}
                </Badge>
                <span className="text-muted-foreground">from last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <button className="w-full flex items-center gap-3 p-3 text-left rounded-lg border border-border hover:bg-muted transition-colors">
              <Package className="h-5 w-5 text-primary" />
              <div>
                <div className="font-medium">Add New Product</div>
                <div className="text-sm text-muted-foreground">Create a new product listing</div>
              </div>
            </button>
            
            <button className="w-full flex items-center gap-3 p-3 text-left rounded-lg border border-border hover:bg-muted transition-colors">
              <Warehouse className="h-5 w-5 text-primary" />
              <div>
                <div className="font-medium">Update Inventory</div>
                <div className="text-sm text-muted-foreground">Manage stock levels</div>
              </div>
            </button>
            
            <button className="w-full flex items-center gap-3 p-3 text-left rounded-lg border border-border hover:bg-muted transition-colors">
              <ShoppingCart className="h-5 w-5 text-primary" />
              <div>
                <div className="font-medium">Process Orders</div>
                <div className="text-sm text-muted-foreground">Review pending orders</div>
              </div>
            </button>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    activity.status === 'success' ? 'bg-primary' :
                    activity.status === 'warning' ? 'bg-yellow-500' :
                    'bg-blue-500'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      {activity.message}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
