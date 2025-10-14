"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { Textarea } from "./ui/textarea";

interface PromotionFormProps {
  promotionId?: number | null;
  onClose: () => void;
  initialData?: any;
  onCreated?: (promo: any) => void;
}

export function PromotionForm({
  promotionId,
  onClose,
  initialData,
  onCreated,
}: PromotionFormProps) {
  const { token } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    quantity: 0,
    discount_type: "percentage" as "percentage" | "fixed",
    discount_value: 0,
    applies_to: [] as string[],
    active: true,
    start_date: undefined as Date | undefined,
    end_date: undefined as Date | undefined,
  });

  useEffect(() => {
    if (!initialData) return;
    setFormData({
      name: initialData.name || "",
      quantity: initialData.quantity || 0,
      discount_type: initialData.discount_type || "percentage",
      discount_value: initialData.discount_value || 0,
      applies_to: initialData.applies_to || [],
      active: initialData.active ?? true,
      start_date: initialData.start_date
        ? new Date(initialData.start_date)
        : undefined,
      end_date: initialData.end_date
        ? new Date(initialData.end_date)
        : undefined,
    });
  }, [initialData]);

  const updateFormData = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    const payload = {
      name: formData.name,
      quantity: Number(formData.quantity),
      discount_type: formData.discount_type,
      discount_value: Number(formData.discount_value),
      applies_to: formData.applies_to,
      active: formData.active,
      start_date: formData.start_date
        ? formData.start_date.toISOString()
        : undefined,
      end_date: formData.end_date ? formData.end_date.toISOString() : undefined,
    };

    try {
      const url = promotionId
        ? `${baseUrl}/promos/${promotionId}`
        : `${baseUrl}/promos`;
      const method = promotionId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to save promotion");
      const savedPromo = await res.json();

      if (!promotionId && onCreated) {
        onCreated(savedPromo);
      }

      onClose();
    } catch (err) {
      console.error(err);
      alert("Error saving promotion");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>
            {promotionId ? "Edit Promotion" : "Create Promotion"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Promotion Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => updateFormData("name", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                value={formData.quantity}
                onChange={(e) =>
                  updateFormData("quantity", Number(e.target.value))
                }
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="discount_type">Discount Type</Label>
              <Select
                value={formData.discount_type}
                onValueChange={(val) => updateFormData("discount_type", val)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage</SelectItem>
                  <SelectItem value="fixed">Fixed Amount</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="discount_value">Discount Value</Label>
              <Input
                id="discount_value"
                type="number"
                value={formData.discount_value}
                onChange={(e) =>
                  updateFormData("discount_value", Number(e.target.value))
                }
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.start_date
                      ? format(formData.start_date, "PPP")
                      : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={formData.start_date}
                    onSelect={(date) => updateFormData("start_date", date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>End Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.end_date
                      ? format(formData.end_date, "PPP")
                      : "No end date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={formData.end_date}
                    onSelect={(date) => updateFormData("end_date", date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Applies To (JSON array)</Label>
            <Textarea
              value={JSON.stringify(formData.applies_to, null, 2)}
              onChange={(e) => {
                try {
                  const val = JSON.parse(e.target.value);
                  if (Array.isArray(val)) updateFormData("applies_to", val);
                } catch {}
              }}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">
          {promotionId ? "Update Promotion" : "Create Promotion"}
        </Button>
      </div>
    </form>
  );
}
