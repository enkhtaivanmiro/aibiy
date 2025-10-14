"use client";

import type React from "react";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Download, X } from "lucide-react";

interface BulkStockUpdateProps {
  onClose: () => void;
}

const mockBulkData = [
  { sku: "WH-001-BLK", currentStock: 45, newStock: 50, status: "pending" },
  { sku: "GM-002-RED", currentStock: 12, newStock: 25, status: "pending" },
  { sku: "SW-003-SIL", currentStock: 0, newStock: 15, status: "pending" },
];

export function BulkStockUpdate({ onClose }: BulkStockUpdateProps) {
  const [bulkData, setBulkData] = useState(mockBulkData);
  const [file, setFile] = useState<File | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = e.target.files?.[0];
    if (uploadedFile) {
      setFile(uploadedFile);
      console.log("File uploaded:", uploadedFile.name);
    }
  };

  const handleStockChange = (sku: string, newStock: number) => {
    setBulkData(
      bulkData.map((item) => (item.sku === sku ? { ...item, newStock } : item))
    );
  };

  const handleApplyUpdates = async () => {
    console.log("Applying bulk updates:", bulkData);
    onClose();
  };

  const downloadTemplate = () => {
    const csvContent =
      "SKU,Current Stock,New Stock\nWH-001-BLK,45,\nGM-002-RED,12,\nSW-003-SIL,0,";
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bulk-stock-template.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Upload Stock Data</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={downloadTemplate}>
              <Download className="h-4 w-4 mr-2" />
              Download Template
            </Button>
            <div className="flex-1">
              <Label htmlFor="file-upload" className="cursor-pointer">
                <div className="border-2 border-dashed border-border rounded-lg p-4 text-center hover:bg-muted">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    {file
                      ? file.name
                      : "Click to upload CSV file or drag and drop"}
                  </p>
                </div>
                <Input
                  id="file-upload"
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </Label>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preview Changes</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SKU</TableHead>
                <TableHead>Current Stock</TableHead>
                <TableHead>New Stock</TableHead>
                <TableHead>Change</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bulkData.map((item) => (
                <TableRow key={item.sku}>
                  <TableCell className="font-mono text-sm">
                    {item.sku}
                  </TableCell>
                  <TableCell>{item.currentStock}</TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={item.newStock}
                      onChange={(e) =>
                        handleStockChange(
                          item.sku,
                          Number.parseInt(e.target.value) || 0
                        )
                      }
                      className="w-20"
                    />
                  </TableCell>
                  <TableCell>
                    <span
                      className={
                        item.newStock > item.currentStock
                          ? "text-green-600"
                          : "text-red-600"
                      }
                    >
                      {item.newStock > item.currentStock ? "+" : ""}
                      {item.newStock - item.currentStock}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-yellow-600 capitalize">
                      {item.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">
                      <X className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleApplyUpdates}>
          Apply Updates ({bulkData.length} items)
        </Button>
      </div>
    </div>
  );
}
