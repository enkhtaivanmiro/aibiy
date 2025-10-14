"use client";

import type React from "react";
import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const useAuthFetch = () => {
  const mockToken = "mock_auth_token_12345";

  const authFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const defaultHeaders = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${mockToken}`,
      };

      const mergedHeaders = {
        ...defaultHeaders,
        ...(options.headers || {}),
      };

      const response = await fetch(url, {
        ...options,
        headers: mergedHeaders,
      });

      return response;
    },
    []
  );

  return authFetch;
};
// ----------------------------------------------------------------

interface OrderStatusUpdateProps {
  orderId: string;
  onClose: () => void;
}

export function OrderStatusUpdate({
  orderId,
  onClose,
}: OrderStatusUpdateProps) {
  const [newStatus, setNewStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const authFetch = useAuthFetch();
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStatus) return;

    setLoading(true);
    setError(null);

    const body = {
      status: newStatus,
    };

    try {
      const response = await authFetch(
        `${baseUrl}/orders/${orderId}/change-status`,
        {
          method: "PATCH",
          body: JSON.stringify(body),
        }
      );

      if (!response.ok) {
        let errorMessage = `Failed to update status for order ${orderId}.`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch {}
        throw new Error(errorMessage);
      }

      console.log(`Order ${orderId} status updated to: ${newStatus}`);
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(
        err.message || "Something went wrong while updating the order status."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="status">New Status</Label>
        <Select
          value={newStatus}
          onValueChange={(value) => {
            setNewStatus(value);
            setError(null);
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select new status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">Pending (Order Received)</SelectItem>
            <SelectItem value="processing">Processing (Preparing)</SelectItem>
            <SelectItem value="shipped">Shipped (In Transit)</SelectItem>
            <SelectItem value="delivered">Delivered (Completed)</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {error && <p className="text-red-600 font-medium text-sm">{error}</p>}

      <div className="flex justify-end gap-3 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={!newStatus || loading}>
          {loading ? "Updating..." : "Update Status"}
        </Button>
      </div>
    </form>
  );
}
