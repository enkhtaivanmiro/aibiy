"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, Edit, Trash2, Eye } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PromotionForm } from "./promotion-form";

type Promo = {
  id: string;
  name: string;
  quantity: number;
  used: number;
  discount_type: "percentage" | "fixed_amount";
  discount_value: number;
  start_date: string | null;
  end_date: string | null;
  applies_to: Record<string, any>;
  active: boolean;
};

export default function PromotionsManagement() {
  const { token, isAuthenticated } = useAuth();
  const [promos, setPromos] = useState<Promo[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState<Promo | null>(null);
  const [viewingPromo, setViewingPromo] = useState<Promo | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    quantity: 0,
    discount_type: "percentage" as "percentage" | "fixed_amount",
    discount_value: 0,
    start_date: "",
    end_date: "",
    applies_to: "[]",
    active: false,
  });

  useEffect(() => {
    if (!isAuthenticated || !token) return;

    const fetchPromos = async () => {
      try {
        const res = await fetch("http://localhost:3000/promos", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch promotions");
        const data = await res.json();
        setPromos(data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchPromos();
  }, [token, isAuthenticated]);

  const filteredPromos = promos.filter((promo) =>
    promo.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleActive = async (id: string, current: boolean) => {
    if (!token) return;
    try {
      const res = await fetch(`http://localhost:3000/promos/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ active: !current }),
      });
      if (!res.ok) throw new Error("Failed to update promotion");
      const updated = await res.json();
      setPromos((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...updated } : p))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const deletePromo = async (id: string) => {
    if (!token) return;
    try {
      await fetch(`http://localhost:3000/promos/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setPromos((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const openEditDialog = (promo: Promo) => {
    setEditingPromo(promo);
    setFormData({
      name: promo.name || "",
      quantity: promo.quantity || 0,
      discount_type: promo.discount_type || "percentage",
      discount_value: promo.discount_value || 0,
      start_date: promo.start_date ? promo.start_date.slice(0, 10) : "",
      end_date: promo.end_date ? promo.end_date.slice(0, 10) : "",
      applies_to: promo.applies_to
        ? JSON.stringify(promo.applies_to, null, 2)
        : "[]",
      active: promo.active || false,
    });
    setIsEditOpen(true);
  };

  const openViewDialog = (promo: Promo) => {
    setViewingPromo(promo);
  };

  const closeViewDialog = () => setViewingPromo(null);

  const handleEditChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const submitEdit = async (updatedPromo?: any) => {
    if (!token) return;

    if (updatedPromo) {
      setPromos((prev) => [updatedPromo, ...prev]);
      setIsCreateOpen(false);
      return;
    }

    if (!editingPromo) return;

    const updatedData: Partial<Promo> = {};

    if (formData.name !== editingPromo.name) updatedData.name = formData.name;
    if (formData.quantity !== editingPromo.quantity)
      updatedData.quantity = formData.quantity;
    if (formData.discount_type !== editingPromo.discount_type)
      updatedData.discount_type = formData.discount_type;
    if (formData.discount_value !== editingPromo.discount_value)
      updatedData.discount_value = parseFloat(String(formData.discount_value));
    if (formData.start_date !== editingPromo.start_date)
      updatedData.start_date = formData.start_date || null;
    if (formData.end_date !== editingPromo.end_date)
      updatedData.end_date = formData.end_date || null;

    try {
      const parsedAppliesTo = JSON.parse(formData.applies_to);
      updatedData.applies_to = Array.isArray(parsedAppliesTo)
        ? parsedAppliesTo
        : [];
    } catch {
      alert("applies_to must be valid JSON array");
      return;
    }

    if (formData.active !== editingPromo.active)
      updatedData.active = formData.active;

    if (Object.keys(updatedData).length === 0) {
      alert("No changes made");
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:3000/promos/${editingPromo.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(updatedData),
        }
      );

      if (!res.ok) throw new Error("Failed to update promotion");

      const updatedPromoData = await res.json();
      setPromos((prev) =>
        prev.map((p) =>
          p.id === updatedPromoData.id ? { ...p, ...updatedPromoData } : p
        )
      );
      setIsEditOpen(false);
      setEditingPromo(null);
    } catch (err) {
      console.error(err);
    }
  };

  const getTypeBadge = (type: "percentage" | "fixed_amount") =>
    type === "percentage" ? <Badge>%</Badge> : <Badge>$</Badge>;

  const getStatusBadge = (active: boolean, endDate: string | null) => {
    const expired = endDate ? new Date(endDate) < new Date() : false;
    if (expired) return <Badge variant="destructive">Expired</Badge>;
    return active ? (
      <Badge variant="default">Active</Badge>
    ) : (
      <Badge variant="secondary">Inactive</Badge>
    );
  };

  const formatValue = (type: "percentage" | "fixed_amount", value: number) =>
    type === "percentage" ? `${value}%` : `$${value}`;

  if (!isAuthenticated)
    return <p className="text-center mt-20">Please login to view promotions</p>;

  return (
    <div className="space-y-6 p-4">
      <Card>
        <CardHeader className="flex justify-between items-center">
          <CardTitle>Promotions</CardTitle>
          <div className="flex gap-2">
            <Input
              placeholder="Search promotions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64"
            />
            <Button onClick={() => setIsCreateOpen(true)}>
              Create Promotion
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Usage</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead>Active</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPromos.map((promo) => (
                <TableRow key={promo.id}>
                  <TableCell>{promo.name}</TableCell>
                  <TableCell>{getTypeBadge(promo.discount_type)}</TableCell>
                  <TableCell>
                    {formatValue(promo.discount_type, promo.discount_value)}
                  </TableCell>
                  <TableCell>
                    {promo.used} / {promo.quantity}
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(promo.active, promo.end_date)}
                  </TableCell>
                  <TableCell>
                    {promo.start_date
                      ? new Date(promo.start_date).toLocaleDateString()
                      : "Unlimited"}
                  </TableCell>
                  <TableCell>
                    {promo.end_date
                      ? new Date(promo.end_date).toLocaleDateString()
                      : "Unlimited"}
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={promo.active}
                      onCheckedChange={() =>
                        toggleActive(promo.id, promo.active)
                      }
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
                        <DropdownMenuItem onClick={() => openViewDialog(promo)}>
                          <Eye className="h-4 w-4 mr-2" /> View
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEditDialog(promo)}>
                          <Edit className="h-4 w-4 mr-2" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => deletePromo(promo.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" /> Delete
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

      {/* Edit Promotion Modal */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-lg">
          <PromotionForm
            promotionId={editingPromo?.id ? Number(editingPromo.id) : undefined}
            onClose={() => setIsEditOpen(false)}
            initialData={editingPromo}
          />
        </DialogContent>
      </Dialog>

      {/* View Promotion Modal */}
      <Dialog open={!!viewingPromo} onOpenChange={closeViewDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>View Promotion</DialogTitle>
          </DialogHeader>
          {viewingPromo && (
            <div className="space-y-4">
              <Input value={viewingPromo.name} readOnly placeholder="Name" />
              <Input
                value={viewingPromo.quantity}
                readOnly
                placeholder="Quantity"
              />
              <Input
                value={viewingPromo.discount_type}
                readOnly
                placeholder="Discount Type"
              />
              <Input
                value={viewingPromo.discount_value}
                readOnly
                placeholder="Discount Value"
              />
              <Input
                value={viewingPromo.start_date ?? "Unlimited"}
                readOnly
                placeholder="Start Date"
              />
              <Input
                value={viewingPromo.end_date ?? "Unlimited"}
                readOnly
                placeholder="End Date"
              />
              <Input
                value={JSON.stringify(viewingPromo.applies_to, null, 2)}
                readOnly
                placeholder="Applies To"
              />
              <div className="flex items-center gap-2">
                <Switch checked={viewingPromo.active} />
                <span>Active</span>
              </div>
            </div>
          )}
          <DialogFooter className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={closeViewDialog}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Promotion Modal */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <PromotionForm
            onClose={() => setIsCreateOpen(false)}
            promotionId={undefined}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
