"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Edit, Trash2, X } from "lucide-react"

const mockAttributes = [
  { id: 1, name: "Color", values: ["Red", "Blue", "Green", "Black", "White"] },
  { id: 2, name: "Size", values: ["XS", "S", "M", "L", "XL", "XXL"] },
  { id: 3, name: "Material", values: ["Cotton", "Polyester", "Leather", "Denim"] },
]

export function AttributeManager() {
  const [attributes, setAttributes] = useState(mockAttributes)
  const [newAttribute, setNewAttribute] = useState({ name: "", values: "" })
  const [editingAttribute, setEditingAttribute] = useState<number | null>(null)

  const handleAddAttribute = () => {
    if (newAttribute.name && newAttribute.values) {
      const values = newAttribute.values
        .split(",")
        .map((v) => v.trim())
        .filter((v) => v)
      const newAttr = {
        id: Date.now(),
        name: newAttribute.name,
        values: values,
      }
      setAttributes([...attributes, newAttr])
      setNewAttribute({ name: "", values: "" })
    }
  }

  const handleDeleteAttribute = (id: number) => {
    setAttributes(attributes.filter((attr) => attr.id !== id))
  }

  const handleDeleteValue = (attrId: number, valueToDelete: string) => {
    setAttributes(
      attributes.map((attr) =>
        attr.id === attrId ? { ...attr, values: attr.values.filter((v) => v !== valueToDelete) } : attr,
      ),
    )
  }

  return (
    <div className="space-y-6">
      {/* Add New Attribute */}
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
                placeholder="e.g., Color, Size, Material"
                value={newAttribute.name}
                onChange={(e) => setNewAttribute({ ...newAttribute, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="attr-values">Values (comma separated)</Label>
              <Input
                id="attr-values"
                placeholder="e.g., Red, Blue, Green"
                value={newAttribute.values}
                onChange={(e) => setNewAttribute({ ...newAttribute, values: e.target.value })}
              />
            </div>
          </div>
          <Button onClick={handleAddAttribute}>
            <Plus className="h-4 w-4 mr-2" />
            Add Attribute
          </Button>
        </CardContent>
      </Card>

      {/* Existing Attributes */}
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
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attributes.map((attribute) => (
                <TableRow key={attribute.id}>
                  <TableCell className="font-medium">{attribute.name}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {attribute.values.map((value) => (
                        <Badge key={value} variant="secondary" className="text-xs">
                          {value}
                          <button
                            onClick={() => handleDeleteValue(attribute.id, value)}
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
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteAttribute(attribute.id)}>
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
  )
}
