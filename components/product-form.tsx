"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import { Loader2 } from "lucide-react";

interface ProductFormProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  editingProduct?: any;
  brands: { id: string; name: string }[];
  categories: { id: string; name: string }[];
}

interface AttributeType {
  id?: string;
  name: string;
  values: { id?: string; name: string }[];
}

interface VariantType {
  combination: string[];
  stock: number;
  price: number;
}

const INITIAL_ATTRIBUTES_STATE: AttributeType[] = [
  { name: "", values: [{ name: "" }] },
];
const INITIAL_VARIANTS_STATE: VariantType[] = [];

export const ProductForm: React.FC<ProductFormProps> = ({
  open,
  onClose,
  onCreated,
  editingProduct,
  brands,
  categories,
}) => {
  const authFetch = useAuthFetch();
  let variantCreatedId;

  const [name, setName] = useState("");
  const [brandId, setBrandId] = useState<string | undefined>();
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [isDrop, setIsDrop] = useState(false);
  const [isHide, setIsHide] = useState(false);
  const [isSale, setIsSale] = useState(false);
  const [loading, setLoading] = useState(false);

  const [attributes, setAttributes] = useState<AttributeType[]>(
    INITIAL_ATTRIBUTES_STATE
  );
  const [variants, setVariants] = useState<VariantType[]>(
    INITIAL_VARIANTS_STATE
  );

  const [attributeSuggestions, setAttributeSuggestions] = useState<
    { id: string; name: string }[]
  >([]);
  const suggestionRef = useRef<NodeJS.Timeout | null>(null);

  const initializedRef = useRef(false);
  const isVariantGenerationBlocked = useRef(false);

  const reset = useCallback(() => {
    setName("");
    setBrandId(undefined);
    setCategoryId(undefined);
    setIsDrop(false);
    setIsHide(false);
    setIsSale(false);
    setAttributes(INITIAL_ATTRIBUTES_STATE);
    setVariants(INITIAL_VARIANTS_STATE);
  }, []);

  const loadProductData = useCallback(async () => {
    if (!editingProduct) return;

    console.log("Loading product data for edit:", editingProduct.id);

    setName(editingProduct.name || "");
    setBrandId(editingProduct.brand_id);
    setCategoryId(editingProduct.category_id);
    setIsDrop(editingProduct.is_drop || false);
    setIsHide(editingProduct.is_hide || false);
    setIsSale(editingProduct.is_sale || false);

    isVariantGenerationBlocked.current = true;

    try {
      setLoading(true);
      const productId = editingProduct.id;

      const variantsRes = await authFetch(
        `http://localhost:3000/variant/product/${productId}`
      );
      if (!variantsRes.ok) throw new Error("Failed to fetch product variants");

      const variantsData: any[] = await variantsRes.json();

      let finalAttributes: AttributeType[] = INITIAL_ATTRIBUTES_STATE;
      let mappedVariants: VariantType[] = INITIAL_VARIANTS_STATE;

      if (variantsData.length > 0) {
        const initialAttributesMap = new Map<
          string,
          {
            id: string;
            name: string;
            values: Map<string, { id: string; name: string }>;
          }
        >();

        await Promise.all(
          variantsData.map(async (v) => {
            const vAttrRes = await authFetch(
              `http://localhost:3000/variant/${v.id}/attributes`
            );
            if (!vAttrRes.ok) return;

            const vAttrData = await vAttrRes.json();
            const vAttributes = vAttrData.attributes || [];

            vAttributes.forEach((attr: any) => {
              const attrKey = attr.attribute_name;

              if (!initialAttributesMap.has(attrKey)) {
                initialAttributesMap.set(attrKey, {
                  id: attr.attribute_id,
                  name: attr.attribute_name,
                  values: new Map(),
                });
              }
              const attributeEntry = initialAttributesMap.get(attrKey);
              if (attributeEntry) {
                attributeEntry.values.set(attr.attribute_value, {
                  id: attr.attribute_value_id,
                  name: attr.attribute_value,
                });
              }
            });
          })
        );

        finalAttributes = Array.from(initialAttributesMap.values()).map(
          (attr) => ({
            id: attr.id,
            name: attr.name,
            values: Array.from(attr.values.values()),
          })
        );

        mappedVariants = await Promise.all(
          variantsData.map(async (v) => {
            const vAttrRes = await authFetch(
              `http://localhost:3000/variant/${v.id}/attributes`
            );
            if (!vAttrRes.ok) {
              console.error(`Failed to fetch attributes for variant ${v.id}`);
              return { combination: [], stock: v.stock, price: v.price };
            }

            const vAttrData = await vAttrRes.json();
            const vAttributes = vAttrData.attributes || [];

            const variantAttrMap = new Map<string, string>();
            vAttributes.forEach((attr: any) => {
              variantAttrMap.set(attr.attribute_name, attr.attribute_value);
            });

            const combination: string[] = finalAttributes
              .map((attr) => {
                return variantAttrMap.get(attr.name) || "";
              })
              .filter((val) => val !== "");

            return {
              combination: combination,
              stock: v.stock,
              price: v.price,
            } as VariantType;
          })
        );
      }

      const uniqueVariantsMap = new Map<string, VariantType>();
      for (const v of mappedVariants) {
        const key = v.combination.join("|");
        if (v.combination.length > 0 && !uniqueVariantsMap.has(key)) {
          uniqueVariantsMap.set(key, v);
        }
      }
      const finalMappedVariants = Array.from(uniqueVariantsMap.values());

      setAttributes(
        finalAttributes.length > 0 ? finalAttributes : INITIAL_ATTRIBUTES_STATE
      );
      setVariants(finalMappedVariants);
    } catch (err) {
      console.error("Error loading product data:", err);
    } finally {
      setLoading(false);
      initializedRef.current = true;
      isVariantGenerationBlocked.current = false;
    }
  }, [editingProduct, authFetch, reset]);

  useEffect(() => {
    if (open && !initializedRef.current) {
      if (editingProduct) {
        loadProductData();
      } else {
        reset();
        initializedRef.current = true;
      }
    }
  }, [open, editingProduct, loadProductData, reset]);

  useEffect(() => {
    if (!open) {
      initializedRef.current = false;
    }
  }, [open]);

  const updateAttributeName = (index: number, name: string) => {
    const updated = [...attributes];
    updated[index].name = name;
    updated[index].id = undefined;
    updated[index].values = [{ name: "" }];
    setAttributes(updated);

    if (suggestionRef.current) clearTimeout(suggestionRef.current);
    suggestionRef.current = setTimeout(() => {
      fetchAttributeSuggestions(name);
    }, 300);
  };

  const fetchAttributeSuggestions = async (query: string) => {
    if (!query.trim()) return setAttributeSuggestions([]);
    const res = await authFetch(
      `http://localhost:3000/attribute?search=${query}`
    );
    const data = await res.json();
    setAttributeSuggestions(data);
  };

  const selectExistingAttribute = async (
    attrIndex: number,
    attr: { id: string; name: string }
  ) => {
    const updated = [...attributes];
    updated[attrIndex].id = attr.id;
    updated[attrIndex].name = attr.name;

    const res = await authFetch(
      `http://localhost:3000/attribute_value?attribute_id=${attr.id}`
    );
    const values = await res.json();
    updated[attrIndex].values = values.length > 0 ? values : [{ name: "" }];
    setAttributes(updated);
    setAttributeSuggestions([]);
  };

  const addAttribute = () =>
    setAttributes([...attributes, { name: "", values: [{ name: "" }] }]);
  const removeAttribute = (index: number) =>
    setAttributes(attributes.filter((_, i) => i !== index));
  const addValue = (attrIndex: number) => {
    const updated = [...attributes];
    updated[attrIndex].values.push({ name: "" });
    setAttributes(updated);
  };
  const removeValue = (attrIndex: number, valIndex: number) => {
    const updated = [...attributes];
    updated[attrIndex].values.splice(valIndex, 1);
    setAttributes(updated);
  };
  const updateValue = (attrIndex: number, valIndex: number, value: string) => {
    const updated = [...attributes];
    updated[attrIndex].values[valIndex].name = value;
    updated[attrIndex].values[valIndex].id = undefined;
    setAttributes(updated);
  };

  const generateCombinations = (arrays: string[][]) => {
    if (!arrays.length) return [];
    const result: string[][] = [];
    const helper = (i: number, current: string[]) => {
      if (i === arrays.length) {
        result.push([...current]);
        return;
      }
      for (const v of arrays[i]) {
        current.push(v);
        helper(i + 1, current);
        current.pop();
      }
    };
    helper(0, []);
    return result;
  };

  useEffect(() => {
    if (isVariantGenerationBlocked.current) {
      return;
    }

    const valueArrays = attributes.map((a) =>
      a.values.map((v) => v.name).filter((v) => v.trim() !== "")
    );

    if (valueArrays.every((arr) => arr.length > 0) && valueArrays.length > 0) {
      const combos = generateCombinations(valueArrays);

      setVariants((prevVariants) => {
        const newVariants = combos.map((combo) => {
          const existing = prevVariants.find(
            (v) => v.combination.join("|") === combo.join("|")
          );
          return (
            existing || {
              combination: combo,
              stock: 0,
              price: 0,
            }
          );
        });
        return newVariants;
      });
    } else {
      setVariants([]);
    }
  }, [attributes]);

  const handleSubmit = async () => {
    if (!name.trim()) return alert("Product name is required.");
    setLoading(true);
    const baseUrl = "http://localhost:3000";

    try {
      const productRes = await authFetch(
        editingProduct
          ? `${baseUrl}/product/${editingProduct.id}`
          : `${baseUrl}/product`,
        {
          method: editingProduct ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            brand_id: brandId || null,
            category_id: categoryId || null,
            is_drop: isDrop,
            is_hide: isHide,
            is_sale: isSale,
          }),
        }
      );

      const productData = await productRes.json();
      const productObj = Array.isArray(productData)
        ? productData[0]
        : productData;
      const productId =
        productObj.id ??
        productObj.product?.id ??
        productObj.data?.id ??
        editingProduct?.id;

      if (!productId || typeof productId !== "string") {
        throw new Error("Failed to get product ID");
      }

      for (const attr of attributes) {
        if (!attr.name.trim()) continue;

        if (!attr.id) {
          const res = await authFetch("http://localhost:3000/attribute", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: attr.name }),
          });
          const data = await res.json();

          if (Array.isArray(data) && data.length > 0) {
            attr.id = data[0].id;
            variantCreatedId = attr.id;
            console.log(variantCreatedId);
          } else {
            console.error(
              "Failed to create attribute, server returned empty response:",
              data
            );
          }
        }

        for (const val of attr.values) {
          if (val.name.trim() === "") continue;

          if (!val.id) {
            const res = await authFetch(
              "http://localhost:3000/attribute_value",
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ attribute_id: attr.id, name: val.name }),
              }
            );
            const data = await res.json();
            if (Array.isArray(data) && data.length > 0) {
              val.id = data[0].id;
              const valCreatedId = attr.id;
              console.log(valCreatedId);
            } else {
              console.error(
                "Failed to create attribute value, server returned empty response:",
                data
              );
            }
          }
        }
      }

      for (const v of variants) {
        const attribute_value_ids: string[] = v.combination.map(
          (valName, i) => {
            const attr = attributes[i];
            const val = attr.values.find((x) => x.name === valName);
            if (!val || !val.id)
              throw new Error(`Missing attribute value ID for '${valName}'`);
            return val.id;
          }
        );

        await authFetch("http://localhost:3000/variant/createWithAttributes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            product_id: productId,
            price: v.price,
            selling_price: v.price,
            stock: v.stock,
            attribute_value_ids,
          }),
        });
      }

      onCreated();
      onClose();
      reset();
    } catch (err) {
      console.error(err);
      alert("Failed to save product or variants. See console for details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>
            {editingProduct ? "Edit Product" : "Create Product"}
          </DialogTitle>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto space-y-4 py-2">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Product name"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Brand</Label>
              <Select value={brandId} onValueChange={setBrandId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select brand" />
                </SelectTrigger>
                <SelectContent>
                  {brands.map((b) => (
                    <SelectItem key={b.id} value={b.id}>
                      {b.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-2">
            <label className="flex items-center gap-2">
              <Checkbox
                checked={isDrop}
                onCheckedChange={(v) => setIsDrop(!!v)}
              />
              Drop
            </label>
            <label className="flex items-center gap-2">
              <Checkbox
                checked={isHide}
                onCheckedChange={(v) => setIsHide(!!v)}
              />
              Hide
            </label>
            <label className="flex items-center gap-2">
              <Checkbox
                checked={isSale}
                onCheckedChange={(v) => setIsSale(!!v)}
              />
              Sale
            </label>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold">Attributes</h3>
            <div className="space-y-2 max-h-[250px] overflow-y-auto pr-2">
              {attributes.map((attr, attrIndex) => (
                <div
                  key={attrIndex}
                  className="grid grid-cols-2 gap-4 border p-2 rounded"
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label>Attribute Name</Label>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => removeAttribute(attrIndex)}
                        disabled={attributes.length === 1 && attr.name === ""}
                      >
                        Remove
                      </Button>
                    </div>
                    <Input
                      value={attr.name}
                      placeholder="Color, Size..."
                      onChange={(e) =>
                        updateAttributeName(attrIndex, e.target.value)
                      }
                    />
                    {attributeSuggestions.length > 0 && (
                      <div className="absolute z-10 w-48 border bg-white shadow-lg">
                        {attributeSuggestions.map((s) => (
                          <div
                            key={s.id}
                            className="cursor-pointer p-2 hover:bg-gray-100"
                            onClick={() =>
                              selectExistingAttribute(attrIndex, s)
                            }
                          >
                            {s.name}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    {attr.values.map((val, valIndex) => (
                      <div
                        key={valIndex}
                        className="flex items-center gap-2 relative"
                      >
                        <Input
                          value={val.name}
                          placeholder="Value"
                          onChange={(e) =>
                            updateValue(attrIndex, valIndex, e.target.value)
                          }
                        />
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => removeValue(attrIndex, valIndex)}
                          disabled={attr.values.length === 1 && val.name === ""}
                        >
                          ×
                        </Button>
                      </div>
                    ))}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => addValue(attrIndex)}
                    >
                      + Add Value
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            <Button size="sm" variant="outline" onClick={addAttribute}>
              + Add Attribute
            </Button>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold">Variants (Stock, Price)</h3>
            <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2">
              {variants.map((v, index) => (
                <div
                  key={index}
                  className="grid grid-cols-4 gap-2 border p-2 rounded items-center"
                >
                  <span className="col-span-1 truncate font-medium">
                    {v.combination.join(" / ")}
                  </span>
                  <Input
                    type="number"
                    value={v.stock}
                    onChange={(e) =>
                      setVariants((prev) => {
                        const updated = [...prev];
                        updated[index].stock = Number(e.target.value);
                        return updated;
                      })
                    }
                    placeholder="Stock"
                  />
                  <Input
                    type="number"
                    value={v.price}
                    onChange={(e) =>
                      setVariants((prev) => {
                        const updated = [...prev];
                        updated[index].price = Number(e.target.value);
                        return updated;
                      })
                    }
                    placeholder="Price"
                  />
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() =>
                      setVariants((prev) => prev.filter((_, i) => i !== index))
                    }
                  >
                    Delete
                  </Button>
                </div>
              ))}
              {variants.length === 0 && (
                <p className="text-center text-sm text-gray-500">
                  Define attributes and values above to generate variants.
                </p>
              )}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {editingProduct ? "Save Changes" : "Create Product"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
