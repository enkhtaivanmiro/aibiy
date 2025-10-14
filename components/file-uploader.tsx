"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function FileUploader() {
  const [files, setFiles] = useState<File[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string>("");
  const [variants, setVariants] = useState<any[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<string>("");
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    fetch(`${baseUrl}/product`)
      .then((res) => res.json())
      .then(setProducts)
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!selectedProduct) return;
    fetch(`${baseUrl}/variant/product/${selectedProduct}`)
      .then((res) => res.json())
      .then(setVariants)
      .catch(console.error);
  }, [selectedProduct]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    setFiles(Array.from(e.target.files));
  };

  const handleUpload = async () => {
    if (!selectedProduct || !selectedVariant || files.length === 0) {
      alert("Please select product, variant, and files.");
      return;
    }

    const formData = new FormData();
    files.forEach((file) => formData.append("image", file));
    formData.append("product_id", selectedProduct);
    formData.append("variant_id", selectedVariant);

    try {
      const res = await fetch(`${baseUrl}/images`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Upload failed");
      alert("Files uploaded successfully!");
      setFiles([]);
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Product Images</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-2">
          <label>Product</label>
          <select
            value={selectedProduct}
            onChange={(e) => setSelectedProduct(e.target.value)}
            className="border p-2 w-full rounded mb-2"
          >
            <option value="">-- Select Product --</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-2">
          <label>Variant</label>
          <select
            value={selectedVariant}
            onChange={(e) => setSelectedVariant(e.target.value)}
            className="border p-2 w-full rounded mb-2"
          >
            <option value="">-- Select Variant --</option>
            {variants.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name || v.id}
              </option>
            ))}
          </select>
        </div>

        <input
          type="file"
          multiple
          onChange={handleFileChange}
          className="mb-2"
        />
        <div className="flex gap-2 flex-wrap mb-2">
          {files.map((file, i) => (
            <span key={i} className="bg-gray-100 px-2 py-1 rounded">
              {file.name}
            </span>
          ))}
        </div>

        <Button onClick={handleUpload}>Upload</Button>
      </CardContent>
    </Card>
  );
}
