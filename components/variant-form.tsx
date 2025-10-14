"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuthFetch } from "@/hooks/useAuthFetch";

interface VariantFormProps {
  onClose: () => void;
  variant?: Variant | null;
  productId: string;
  onVariantCreated?: () => void;
}

export interface Variant {
  id: string;
  product_id: string;
  is_drop: boolean;
  is_master: boolean;
  price: number;
  selling_price: number;
}

interface Attribute {
  id: string;
  name: string;
}

interface AttributeValue {
  id: string;
  attribute_id: string;
  name: string;
  presentation?: string;
}

interface AttributePair {
  attributeId: string;
  valueId: string;
  stock: number;
}

export function VariantForm({
  onClose,
  variant,
  productId,
  onVariantCreated,
}: VariantFormProps) {
  const [price, setPrice] = useState(0);
  const [sellingPrice, setSellingPrice] = useState(0);
  const [isDrop, setIsDrop] = useState(false);
  const [isMaster, setIsMaster] = useState(false);
  const [attributes, setAttributes] = useState<Attribute[]>([]);
  const [values, setValues] = useState<AttributeValue[]>([]);
  const [attributePairs, setAttributePairs] = useState<AttributePair[]>([
    { attributeId: "", valueId: "", stock: 0 },
  ]);
  const [loading, setLoading] = useState(false);
  const authFetch = useAuthFetch();

  useEffect(() => {
    if (variant) {
      setPrice(variant.price);
      setSellingPrice(variant.selling_price);
      setIsDrop(variant.is_drop);
      setIsMaster(variant.is_master);

      const fetchPairs = async () => {
        try {
          const res = await authFetch(
            `http://localhost:3000/variant-attribute/${variant.id}`
          );
          if (res.ok) {
            const data = await res.json();
            setAttributePairs(
              data.length > 0
                ? data.map((v: any) => ({
                    attributeId: v.attribute_id,
                    valueId: v.attribute_value_id,
                    stock: v.stock || 0,
                  }))
                : [{ attributeId: "", valueId: "", stock: 0 }]
            );
          }
        } catch (err) {
          console.error("Failed to fetch variant attributes", err);
        }
      };
      fetchPairs();
    } else {
      setAttributePairs([{ attributeId: "", valueId: "", stock: 0 }]);
      setPrice(0);
      setSellingPrice(0);
      setIsDrop(false);
      setIsMaster(false);
    }
  }, [variant]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [attrRes, valueRes] = await Promise.all([
          authFetch("http://localhost:3000/attribute"),
          authFetch("http://localhost:3000/attribute_value"),
        ]);
        setAttributes(await attrRes.json());
        setValues(await valueRes.json());
      } catch (err) {
        console.error("Failed to fetch attributes:", err);
      }
    };
    fetchData();
  }, []);

  const handlePairChange = (
    index: number,
    field: "attributeId" | "valueId" | "stock",
    value: string | number
  ) => {
    setAttributePairs((prev) =>
      prev.map((p, i) =>
        i === index
          ? {
              ...p,
              [field]: value,
              ...(field === "attributeId" ? { valueId: "" } : {}),
            }
          : p
      )
    );
  };

  const addPair = () =>
    setAttributePairs((prev) => [
      ...prev,
      { attributeId: "", valueId: "", stock: 0 },
    ]);

  const removePair = (index: number) =>
    setAttributePairs((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const variantBody = {
        product_id: variant ? variant.product_id : productId,
        is_drop: isDrop,
        is_master: isMaster,
        price,
        selling_price: sellingPrice,
      };

      const variantRes = await authFetch(
        variant
          ? `http://localhost:3000/variant/${variant.id}`
          : "http://localhost:3000/variant",
        {
          method: variant ? "PUT" : "POST",
          body: JSON.stringify(variantBody),
        }
      );

      if (!variantRes.ok) throw new Error("Failed to save variant");

      const savedVariant = await variantRes.json();
      const variantId = savedVariant.id;

      const mappings = attributePairs
        .filter((p) => p.attributeId && p.valueId)
        .map((p) => ({
          attributeId: p.attributeId,
          attributeValueId: p.valueId,
          stock: p.stock,
        }));

      if (mappings.length > 0) {
        const attrRes = await authFetch(
          "http://localhost:3000/variant-attribute",
          {
            method: "POST",
            body: JSON.stringify({ variantId, mappings }),
          }
        );
        if (!attrRes.ok) throw new Error("Failed to save variant attributes");
      }

      alert(`Variant ${variant ? "updated" : "created"} successfully!`);
      onVariantCreated?.();
      onClose();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to save variant");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="grid w-full grid-cols-1">
          <TabsTrigger value="basic">Variant Info</TabsTrigger>
        </TabsList>

        <TabsContent value="basic">
          <Card>
            <CardHeader>
              <CardTitle>{variant ? "Edit Variant" : "New Variant"}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Label>Attributes *</Label>
              {attributePairs.map((pair, index) => (
                <div key={index} className="flex gap-2 items-end">
                  <div className="flex-1">
                    <Select
                      value={pair.attributeId}
                      onValueChange={(v) =>
                        handlePairChange(index, "attributeId", v)
                      }
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Attribute" />
                      </SelectTrigger>
                      <SelectContent>
                        {attributes.map((a) => (
                          <SelectItem key={a.id} value={a.id}>
                            {a.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex-1">
                    <Select
                      value={pair.valueId}
                      onValueChange={(v) =>
                        handlePairChange(index, "valueId", v)
                      }
                      required
                      disabled={!pair.attributeId}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Value" />
                      </SelectTrigger>
                      <SelectContent>
                        {values
                          .filter((v) => v.attribute_id === pair.attributeId)
                          .map((v) => (
                            <SelectItem key={v.id} value={v.id}>
                              {v.presentation || v.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="w-24">
                    <Input
                      type="number"
                      min={0}
                      value={pair.stock}
                      onChange={(e) =>
                        handlePairChange(
                          index,
                          "stock",
                          parseInt(e.target.value) || 0
                        )
                      }
                      placeholder="Stock"
                      required
                    />
                  </div>

                  {attributePairs.length > 1 && (
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() => removePair(index)}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              ))}

              <Button type="button" variant="outline" onClick={addPair}>
                + Add Attribute
              </Button>

              <Label>Price *</Label>
              <Input
                type="number"
                step="1"
                value={price}
                onChange={(e) => setPrice(parseInt(e.target.value) || 0)}
                required
              />

              <Label>Selling Price</Label>
              <Input
                type="number"
                step="1"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(parseInt(e.target.value) || 0)}
              />

              <div className="flex items-center space-x-2">
                <Switch
                  checked={isDrop}
                  onCheckedChange={setIsDrop}
                  id="is-drop"
                />
                <Label htmlFor="is-drop">Is Drop</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  checked={isMaster}
                  onCheckedChange={setIsMaster}
                  id="is-master"
                />
                <Label htmlFor="is-master">Is Master</Label>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {variant ? "Update Variant" : "Create Variant"}
        </Button>
      </div>
    </form>
  );
}
