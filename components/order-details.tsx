"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Package,
  User,
  MapPin,
  CreditCard,
  Tag,
  Calendar,
  X,
} from "lucide-react";

interface OrderDetailsProps {
  orderId: string;
  onClose: () => void;
}

const getStatusBadge = (status: string) => {
  const statusConfig = {
    paid: { variant: "default" as const, text: "Paid" },
    pending: { variant: "secondary" as const, text: "Pending" },
    cancelled: { variant: "destructive" as const, text: "Cancelled" },
  };
  const config = statusConfig[status as keyof typeof statusConfig] || {
    variant: "secondary" as const,
    text: "Unknown",
  };
  return (
    <Badge variant={config.variant}>
      <span className="capitalize">{config.text}</span>
    </Badge>
  );
};

export function OrderDetails({ orderId, onClose }: OrderDetailsProps) {
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    async function fetchOrder() {
      try {
        const res = await fetch(`${baseUrl}/orders/${orderId}/full`);
        if (!res.ok) {
          if (res.status === 404) {
            setOrder(null);
            return;
          }
          throw new Error(`Failed to fetch order: ${res.statusText}`);
        }

        const data = await res.json();

        const orderData = data;

        if (!orderData || !orderData.id) {
          throw new Error("Order data is empty or invalid.");
        }

        if (orderData.order_items === null) {
          orderData.order_items = [];
        }

        setOrder(orderData);
      } catch (err) {
        console.error("Error fetching order details:", err);
        setOrder(null);
      } finally {
        setLoading(false);
      }
    }
    fetchOrder();
  }, [orderId]);

  if (loading)
    return <div className="p-6 text-center">Loading order details...</div>;
  if (!order) return <div className="p-6 text-center">Order not found.</div>;

  const orderItems = order.order_items || [];

  return (
    <div className="max-w-[90rem] mx-auto px-6 py-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Order: {order.id}</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Placed on {new Date(order.created_at).toLocaleDateString()} at{" "}
              {new Date(order.created_at).toLocaleTimeString()}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {getStatusBadge(order.status)}
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3 max-w-full">
          <div className="lg:col-span-2 space-y-6 w-full">
            <Card className="w-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Order Items ({orderItems.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table className="min-w-[700px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Attributes</TableHead>
                      <TableHead>Qty</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orderItems.map((item: any) => {
                      const productName = item.product?.name || "N/A";
                      const productCover =
                        item.product?.cover || "/placeholder.png";
                      const itemTotal =
                        Number(item.price_at_purchase) * item.quantity;

                      const itemAttributes = item.attributes || [];

                      return (
                        <TableRow key={item.item_id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <img
                                src={productCover}
                                alt={productName}
                                className="w-10 h-10 rounded-lg object-cover"
                              />
                              <div>
                                <div className="font-medium">{productName}</div>
                                {item.customName && (
                                  <div className="text-sm text-muted-foreground">
                                    Custom Name: {item.customName}
                                  </div>
                                )}
                              </div>
                            </div>
                          </TableCell>

                          <TableCell>
                            {itemAttributes.length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {itemAttributes.map(
                                  (attr: any, index: number) => (
                                    <Badge
                                      key={index}
                                      variant="outline"
                                      className="text-xs font-normal"
                                    >
                                      <span className="font-medium mr-1 capitalize">
                                        {attr.attribute_name}:
                                      </span>
                                      <span className="capitalize">
                                        {attr.value_name}
                                      </span>
                                    </Badge>
                                  )
                                )}
                              </div>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell>{item.quantity}</TableCell>
                          <TableCell>
                            ₮{Number(item.price_at_purchase).toLocaleString()}
                          </TableCell>
                          <TableCell className="font-medium">
                            ₮{itemTotal.toLocaleString()}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card className="w-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Order Timeline
                </CardTitle>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                    <div className="flex-1">
                      <div className="font-medium">Order Placed</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {new Date(order.created_at).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  {order.updated_at && (
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                      <div className="flex-1">
                        <div className="font-medium">Last Updated</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {new Date(order.updated_at).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6 lg:col-span-1">
            <Card className="w-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Customer
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm overflow-x-auto">
                <div className="font-medium">{order.full_name}</div>
                <div className="text-muted-foreground">{order.email}</div>
                <div className="text-muted-foreground">
                  {order.phone_number}
                </div>
              </CardContent>
            </Card>

            <Card className="w-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Delivery Address
                </CardTitle>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <div className="text-sm">{order.address}</div>
              </CardContent>
            </Card>

            <Card className="w-full">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm overflow-x-auto">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₮{Number(order.subtotal).toLocaleString()}</span>
                </div>

                {Number(order.discount_applied) > 0 && (
                  <div className="flex justify-between text-red-500">
                    <span>Discount (Promo ID: {order.promo_id})</span>
                    <span>
                      - ₮{Number(order.discount_applied).toLocaleString()}
                    </span>
                  </div>
                )}

                <Separator />

                <div className="flex justify-between text-base font-semibold">
                  <span>Total</span>
                  <span>₮{Number(order.total).toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="w-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Payment Info
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm overflow-x-auto">
                <div>
                  Payment Status:{" "}
                  <span className="font-medium capitalize">{order.status}</span>
                </div>

                {order.payment_id && <div>Payment ID: {order.payment_id}</div>}

                {order.payment_result && (
                  <>
                    <div>
                      Payment System Status: {order.payment_result.status}
                    </div>
                    {order.payment_result.paymentResult?.invoiceId && (
                      <div>
                        Invoice ID:{" "}
                        {order.payment_result.paymentResult.invoiceId}
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
