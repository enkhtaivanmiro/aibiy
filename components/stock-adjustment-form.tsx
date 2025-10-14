"use client";

import type React from "react";

import { useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface StockAdjustmentFormProps {
  onClose: () => void;
}

export function StockAdjustmentForm({ onClose }: StockAdjustmentFormProps) {
  const [adjustmentType, setAdjustmentType] = useState("increase");
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Stock adjustment:", {
      product: selectedProduct,
      type: adjustmentType,
      quantity: adjustmentType === "increase" ? +quantity : -quantity,
      reason,
    });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="product">Select Product</Label>
        <Select value={selectedProduct} onValueChange={setSelectedProduct}>
          <SelectTrigger>
            <SelectValue placeholder="Choose a product variant" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="wh-001-blk">
              Wireless Headphones - Black (WH-001-BLK)
            </SelectItem>
            <SelectItem value="gm-002-red">
              Gaming Mouse - Red (GM-002-RED)
            </SelectItem>
            <SelectItem value="sw-003-sil">
              Smart Watch - Silver (SW-003-SIL)
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        <Label>Adjustment Type</Label>
        <RadioGroup value={adjustmentType} onValueChange={setAdjustmentType}>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="increase" id="increase" />
            <Label htmlFor="increase">Increase Stock</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="decrease" id="decrease" />
            <Label htmlFor="decrease">Decrease Stock</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-2">
        <Label htmlFor="quantity">Quantity</Label>
        <Input
          id="quantity"
          type="number"
          min="1"
          placeholder="Enter quantity"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="reason">Reason</Label>
        <Select value={reason} onValueChange={setReason}>
          <SelectTrigger>
            <SelectValue placeholder="Select reason" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="restock">Restock</SelectItem>
            <SelectItem value="damaged">Damaged goods</SelectItem>
            <SelectItem value="returned">Customer return</SelectItem>
            <SelectItem value="lost">Lost/Stolen</SelectItem>
            <SelectItem value="correction">Inventory correction</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {reason === "other" && (
        <div className="space-y-2">
          <Label htmlFor="custom-reason">Custom Reason</Label>
          <Textarea
            id="custom-reason"
            placeholder="Enter custom reason"
            rows={3}
          />
        </div>
      )}

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Apply Adjustment</Button>
      </div>
    </form>
  );
}
