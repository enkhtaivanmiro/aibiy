"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Edit, Trash2, X } from "lucide-react";
import { useAuthFetch } from "@/hooks/useAuthFetch";

interface Attribute {
  id: string;
  name: string;
}

interface AttributeValue {
  id: string;
  attribute_id: string;
  name: string;
  presentation: string;
}

interface AttributeManagerProps {
  onUpdated?: () => Promise<void>;
  onClose?: () => void;
}

export function AttributeManager({
  onUpdated,
  onClose,
}: AttributeManagerProps) {
  const [attributes, setAttributes] = useState<Attribute[]>([]);
  const [attributeValues, setAttributeValues] = useState<AttributeValue[]>([]);
  const [newAttribute, setNewAttribute] = useState({ name: "", values: "" });
  const authFetch = useAuthFetch();

  const fetchAttributes = async () => {
    try {
      const res = await authFetch("http://localhost:3000/attribute");
      if (!res.ok) throw new Error("Failed to fetch attributes");
      setAttributes(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAttributeValues = async () => {
    try {
      const res = await authFetch("http://localhost:3000/attribute_value");
      if (!res.ok) throw new Error("Failed to fetch attribute values");
      setAttributeValues(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAttributes();
    fetchAttributeValues();
  }, []);

  const getValuesForAttribute = (attrId: string) =>
    attributeValues.filter((v) => v.attribute_id === attrId);

  const handleAddAttribute = async () => {
    if (!newAttribute.name || !newAttribute.values) return;
    try {
      const resAttr = await authFetch("http://localhost:3000/attribute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newAttribute.name }),
      });
      if (!resAttr.ok) throw new Error("Failed to create attribute");
      const createdAttr: Attribute = await resAttr.json();

      const valuesArray = newAttribute.values
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);

      await Promise.all(
        valuesArray.map((val) =>
          authFetch("http://localhost:3000/attribute_value", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: val,
              presentation: val,
              attribute_id: createdAttr.id,
            }),
          })
        )
      );

      await fetchAttributes();
      await fetchAttributeValues();
      if (onUpdated) await onUpdated();
      setNewAttribute({ name: "", values: "" });
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to create attribute or values");
    }
  };

  const handleDeleteAttribute = async (attrId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this attribute and its values?"
    );
    if (!confirmed) return;

    try {
      const res = await authFetch(`http://localhost:3000/attribute/${attrId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete attribute");

      setAttributes((prev) => prev.filter((a) => a.id !== attrId));
      setAttributeValues((prev) =>
        prev.filter((v) => v.attribute_id !== attrId)
      );
      if (onUpdated) await onUpdated();
    } catch (err) {
      console.error(err);
      alert("Failed to delete attribute");
    }
  };

  const handleDeleteValue = async (valueId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this value?"
    );
    if (!confirmed) return;

    try {
      const res = await authFetch(
        `http://localhost:3000/attribute_value/${valueId}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Failed to delete value");

      setAttributeValues((prev) => prev.filter((v) => v.id !== valueId));
      if (onUpdated) await onUpdated();
    } catch (err) {
      console.error(err);
      alert("Failed to delete value");
    }
  };

  const handleEditAttribute = async (attr: Attribute) => {
    const newName = window.prompt("Edit attribute name", attr.name);
    if (!newName || newName === attr.name) return;

    try {
      const res = await authFetch(
        `http://localhost:3000/attribute/${attr.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: newName }),
        }
      );
      if (!res.ok) throw new Error("Failed to update attribute");

      await fetchAttributes();
      if (onUpdated) await onUpdated();
    } catch (err) {
      console.error(err);
      alert("Failed to update attribute");
    }
  };

  const handleEditValue = async (value: AttributeValue) => {
    const newName = window.prompt("Edit value name", value.name);
    const newPresentation = window.prompt(
      "Edit presentation",
      value.presentation
    );
    if (!newName && !newPresentation) return;

    try {
      const res = await authFetch(
        `http://localhost:3000/attribute_value/${value.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: newName || undefined,
            presentation: newPresentation || undefined,
          }),
        }
      );
      if (!res.ok) throw new Error("Failed to update value");

      await fetchAttributeValues();
      if (onUpdated) await onUpdated();
    } catch (err) {
      console.error(err);
      alert("Failed to update value");
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add New Attribute</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="attr-name">Attribute Name</Label>
              <Input
                id="attr-name"
                placeholder="e.g., Color, Size"
                value={newAttribute.name}
                onChange={(e) =>
                  setNewAttribute({ ...newAttribute, name: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="attr-values">Values (comma separated)</Label>
              <Input
                id="attr-values"
                placeholder="e.g., Red, Blue, Green"
                value={newAttribute.values}
                onChange={(e) =>
                  setNewAttribute({ ...newAttribute, values: e.target.value })
                }
              />
            </div>
          </div>
          <Button onClick={handleAddAttribute}>
            <Plus className="h-4 w-4 mr-2" />
            Add Attribute
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Attributes</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Attribute Name</TableHead>
                <TableHead>Values</TableHead>
                <TableHead className="w-32">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attributes.map((attr) => (
                <TableRow key={attr.id}>
                  <TableCell className="font-medium">{attr.name}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {getValuesForAttribute(attr.id).map((value) => (
                        <Badge
                          key={value.id}
                          variant="secondary"
                          className="text-xs"
                        >
                          {value.presentation}
                          <button
                            onClick={() => handleEditValue(value)}
                            className="ml-1 hover:text-primary"
                          >
                            <Edit className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => handleDeleteValue(value.id)}
                            className="ml-1 hover:text-destructive"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditAttribute(attr)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteAttribute(attr.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
