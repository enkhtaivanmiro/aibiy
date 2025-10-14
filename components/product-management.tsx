"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Plus,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Package,
  Loader2,
} from "lucide-react";
import { ProductForm } from "./product-form";
import { AttributeManager } from "./attribute-manager";
import { BrandCategoryManager } from "./brand-category-manager";
import { VariantForm } from "@/components/variant-form";
import { ImagesForm } from "@/components/images-form";

interface Product {
  id: string;
  name: string;
  is_drop: boolean;
  is_hide: boolean;
  is_sale: boolean;
  min_price: number;
  max_price: number;
  brand_id?: string;
  category_id?: string;
  cover?: string;
}

interface Brand {
  id: string;
  name: string;
}

interface Category {
  id: string;
  name: string;
}

interface Variant {
  id: string;
  product_id: string;
  is_drop: boolean;
  is_master: boolean;
  price: number;
  selling_price: number;
}

export function ProductManagement() {
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [showProductForm, setShowProductForm] = useState(false);
  const [showAttributeManager, setShowAttributeManager] = useState(false);
  const [showBrandCategoryManager, setShowBrandCategoryManager] =
    useState(false);
  const [showProductImages, setShowProductImages] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showVariantForm, setShowVariantForm] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null
  );
  const [editingVariant, setEditingVariant] = useState<Variant | null>(null);
  const [productImagesMap, setProductImagesMap] = useState<
    Record<string, string[]>
  >({});

  const authFetch = useAuthFetch();

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([fetchBrands(), fetchCategories(), fetchProducts()]);
    } finally {
      setLoading(false);
    }
  };

  const fetchProductImages = async (productId: string) => {
    try {
      const response = await authFetch(
        `http://localhost:3000/images/product/${productId}`
      );
      if (!response.ok) throw new Error("Failed to fetch images");
      const data = await response.json();
      setProductImagesMap((prev) => ({
        ...prev,
        [productId]: data.map((img: any) => img.url),
      }));
    } catch (error) {
      console.error(error);
      setProductImagesMap((prev) => ({ ...prev, [productId]: [] }));
    }
  };

  const fetchBrands = async () => {
    try {
      const response = await authFetch("http://localhost:3000/brand");
      if (!response.ok) throw new Error("Failed to fetch brands");
      const data: Brand[] = await response.json();
      setBrands(data);
    } catch (error) {
      console.error("Error fetching brands:", error);
      alert("Failed to load brands");
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await authFetch("http://localhost:3000/category");
      if (!response.ok) throw new Error("Failed to fetch categories");
      const data: Category[] = await response.json();
      setCategories(data);
    } catch (error) {
      console.error("Error fetching categories:", error);
      alert("Failed to load categories");
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await authFetch("http://localhost:3000/product");
      if (!response.ok) throw new Error("Failed to fetch products");
      const data: Product[] = await response.json();
      setProducts(data);
      data.forEach((product) => {
        fetchProductImages(product.id);
      });
    } catch (error) {
      console.error("Failed to fetch products:", error);
      alert("Failed to load products");
    }
  };

  const deleteProduct = async (productId: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      const response = await authFetch(
        `http://localhost:3000/product/${productId}`,
        { method: "DELETE" }
      );
      if (!response.ok) throw new Error("Failed to delete product");
      setProducts(products.filter((p) => p.id !== productId));
      alert("Product deleted successfully!");
    } catch (error) {
      console.error("Failed to delete product:", error);
      alert("Failed to delete product");
    }
  };

  const handleProductCreated = () => {
    setShowProductForm(false);
    setEditingProduct(null);
    fetchProducts();
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setShowProductForm(true);
  };

  const handleImage = async (productId: string) => {
    setSelectedProductId(productId);
    setShowProductImages(true);
    if (
      !productImagesMap[productId] ||
      productImagesMap[productId].length === 0
    ) {
      await fetchProductImages(productId);
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Buttons to open managers */}
      <div className="flex gap-2">
        <Button onClick={() => setShowBrandCategoryManager(true)}>
          Brands & Categories
        </Button>
        <Button onClick={() => setShowAttributeManager(true)}>
          Attributes
        </Button>
        <Button
          onClick={() => {
            setEditingProduct(null);
            setShowProductForm(true);
          }}
        >
          Create Product
        </Button>
      </div>

      {/* Product Form Modal */}
      <Dialog open={showProductForm} onOpenChange={setShowProductForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? "Edit Product" : "Create Product"}
            </DialogTitle>
            <DialogDescription>
              {editingProduct
                ? "Edit the details of your product"
                : "Fill in the details to create a new product"}
            </DialogDescription>
          </DialogHeader>

          <ProductForm
            key={editingProduct?.id || "new"}
            editingProduct={editingProduct}
            onClose={() => setShowProductForm(false)}
            onCreated={handleProductCreated}
            brands={brands}
            categories={categories}
            open={true}
          />
        </DialogContent>
      </Dialog>

      {/* Product Images Dialog */}
      <Dialog open={showProductImages} onOpenChange={setShowProductImages}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Manage Product Images</DialogTitle>
          </DialogHeader>
          {selectedProductId && (
            <ImagesForm
              productId={selectedProductId}
              existingImages={(productImagesMap[selectedProductId] || []).map(
                (url, idx) => ({
                  id: `img-${idx}`,
                  url,
                })
              )}
              onImagesUpdated={() => fetchProductImages(selectedProductId)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Brand/Category Manager Dialog */}
      <Dialog
        open={showBrandCategoryManager}
        onOpenChange={setShowBrandCategoryManager}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Manage Brands & Categories</DialogTitle>
          </DialogHeader>
          <BrandCategoryManager
            brands={brands}
            categories={categories}
            onClose={() => setShowBrandCategoryManager(false)}
            onUpdated={fetchAllData}
          />
        </DialogContent>
      </Dialog>

      {/* Attribute Manager Dialog */}
      <Dialog
        open={showAttributeManager}
        onOpenChange={setShowAttributeManager}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Manage Attributes</DialogTitle>
          </DialogHeader>
          <AttributeManager
            onClose={() => setShowAttributeManager(false)}
            onUpdated={fetchAllData}
          />
        </DialogContent>
      </Dialog>

      {/* Products Table */}
      <Card>
        <CardHeader className="flex justify-between items-center">
          <CardTitle>Products ({products.length})</CardTitle>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 w-64"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredProducts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {products.length === 0
                ? "No products found. Create your first product!"
                : "No products match your search."}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <input
                      type="checkbox"
                      className="rounded"
                      checked={
                        selectedProducts.length === filteredProducts.length
                      }
                      onChange={(e) =>
                        setSelectedProducts(
                          e.target.checked
                            ? filteredProducts.map((p) => p.id)
                            : []
                        )
                      }
                    />
                  </TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Brand</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <input
                        type="checkbox"
                        className="rounded"
                        checked={selectedProducts.includes(product.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedProducts([
                              ...selectedProducts,
                              product.id,
                            ]);
                          } else {
                            setSelectedProducts(
                              selectedProducts.filter((id) => id !== product.id)
                            );
                          }
                        }}
                      />
                    </TableCell>
                    <TableCell className="flex items-center gap-3">
                      <img
                        src={
                          productImagesMap[product.id]?.[0] ||
                          product.cover ||
                          "/placeholder.svg"
                        }
                        alt={product.name}
                        className="w-10 h-10 rounded-lg object-cover"
                      />
                      <div className="font-medium">{product.name}</div>
                    </TableCell>
                    <TableCell>
                      {categories.find((c) => c.id === product.category_id)
                        ?.name || "N/A"}
                    </TableCell>
                    <TableCell>
                      {brands.find((b) => b.id === product.brand_id)?.name ||
                        "N/A"}
                    </TableCell>
                    <TableCell className="font-medium">
                      ${product.min_price} - ${product.max_price}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => handleEditProduct(product)}
                          >
                            <Edit className="h-4 w-4 mr-2" /> Edit Product
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => deleteProduct(product.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" /> Delete Product
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleImage(product.id)}
                          >
                            <Package className="h-4 w-4 mr-2" /> Images
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
