"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import React from "react";

type Promo = {
  id: string;
  name: string;
  quantity: number;
  used: number;
  discount_type: "percentage" | "fixed_amount";
  discount_value: number;
  start_date: string;
  end_date: string;
  applies_to: Record<string, any>;
  active: boolean;
};

type EditPromoModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  promo: Promo | null;
  onSave: (updatedPromo: Partial<Promo>) => void;
};

export default function EditPromoModal({
  open,
  onOpenChange,
  promo,
  onSave,
}: EditPromoModalProps) {
  const [formData, setFormData] = useState({
    name: promo?.name || "",
    quantity: promo?.quantity || 0,
    discount_type: promo?.discount_type || "percentage",
    discount_value: promo?.discount_value || 0,
    start_date: promo?.start_date.slice(0, 10) || "",
    end_date: promo?.end_date.slice(0, 10) || "",
    applies_to: JSON.stringify(promo?.applies_to || {}, null, 2),
    active: promo?.active || false,
  });

  React.useEffect(() => {
    if (promo) {
      setFormData({
        name: promo.name,
        quantity: promo.quantity,
        discount_type: promo.discount_type,
        discount_value: promo.discount_value,
        start_date: promo.start_date.slice(0, 10),
        end_date: promo.end_date.slice(0, 10),
        applies_to: JSON.stringify(promo.applies_to, null, 2),
        active: promo.active,
      });
    }
  }, [promo]);

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    let parsedAppliesTo;
    try {
      parsedAppliesTo = JSON.parse(formData.applies_to);
    } catch {
      alert("Invalid JSON in applies_to field");
      return;
    }

    onSave({
      name: formData.name,
      quantity: formData.quantity,
      discount_type: formData.discount_type as "percentage" | "fixed_amount",
      discount_value: formData.discount_value,
      start_date: formData.start_date,
      end_date: formData.end_date,
      applies_to: parsedAppliesTo,
      active: formData.active,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Promotion</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          <Input
            placeholder="Name"
            value={formData.name}
            onChange={(e) => handleChange("name", e.target.value)}
          />

          <Input
            type="number"
            placeholder="Quantity"
            value={formData.quantity}
            onChange={(e) => handleChange("quantity", parseInt(e.target.value))}
          />

          <Select
            value={formData.discount_type}
            onValueChange={(v) => handleChange("discount_type", v)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Discount Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="percentage">Percentage</SelectItem>
              <SelectItem value="fixed_amount">Fixed Amount</SelectItem>
            </SelectContent>
          </Select>

          <Input
            type="number"
            placeholder="Discount Value"
            value={formData.discount_value}
            onChange={(e) =>
              handleChange("discount_value", parseFloat(e.target.value))
            }
          />

          <Input
            type="date"
            placeholder="Start Date"
            value={formData.start_date}
            onChange={(e) => handleChange("start_date", e.target.value)}
          />

          <Input
            type="date"
            placeholder="End Date"
            value={formData.end_date}
            onChange={(e) => handleChange("end_date", e.target.value)}
          />

          <Input
            placeholder="Applies To (JSON)"
            value={formData.applies_to}
            onChange={(e) => handleChange("applies_to", e.target.value)}
          />

          <div className="flex items-center gap-2">
            <Switch
              checked={formData.active}
              onCheckedChange={(val) => handleChange("active", val)}
            />
            <span>Active</span>
          </div>
        </div>

        <DialogFooter className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
