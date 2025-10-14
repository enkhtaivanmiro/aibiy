"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Trash2, Loader2, CheckCircle, XCircle } from "lucide-react";
import { Label } from "@radix-ui/react-label";

const useAuthFetch = () => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  const authFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const isFormData = options.body instanceof FormData;

      let requestHeaders: HeadersInit = {
        Authorization: `Bearer mock_auth_token_12345`,
        ...(options.headers || {}),
      };

      if (!isFormData) {
        (requestHeaders as Record<string, string>)["Content-Type"] =
          "application/json";
      } else {
        delete (requestHeaders as Record<string, string>)["Content-Type"];
      }

      const fullUrl = url.startsWith("http") ? url : `${baseUrl}${url}`;

      return fetch(fullUrl, {
        ...options,
        headers: requestHeaders,
      });
    },
    []
  );
  return authFetch;
};

interface ImageItem {
  id: string;
  url: string;
}

interface ImagesFormProps {
  productId: string;
  existingImages?: ImageItem[];
  onImagesUpdated?: () => void;
}

export function ImagesForm({
  productId,
  existingImages = [],
  onImagesUpdated,
}: ImagesFormProps) {
  const [images, setImages] = useState<ImageItem[]>(existingImages);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(
    null
  );

  const authFetch = useAuthFetch();

  useEffect(() => {
    setImages(existingImages);
  }, [existingImages]);

  const fetchImages = async () => {
    setMessage(null);
    try {
      const res = await authFetch(`/images/product/${productId}`);
      if (!res.ok) throw new Error("Failed to fetch images");
      const data = await res.json();
      setImages(data);
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Failed to load existing images." });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    setSelectedFiles(Array.from(e.target.files));
  };

  const handleUpload = async () => {
    setMessage(null);
    if (selectedFiles.length === 0) {
      setMessage({
        type: "error",
        text: "Please select one or more files to upload.",
      });
      return;
    }

    setLoading(true);
    let successCount = 0;
    let failedCount = 0;

    try {
      for (const file of selectedFiles) {
        const formData = new FormData();
        formData.append("image", file);
        formData.append("product_id", productId);
        formData.append("variant_id", "");

        const res = await authFetch("/images", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          failedCount++;
          console.error(`Failed to upload file: ${file.name}`);
        } else {
          successCount++;
        }
      }

      const uploadMessage = `${successCount} image(s) uploaded successfully. ${
        failedCount > 0 ? `(${failedCount} failed)` : ""
      }`;
      setMessage({
        type: successCount > 0 ? "success" : "error",
        text: uploadMessage,
      });
      setSelectedFiles([]);
      const fileInput = document.getElementById(
        "image-upload"
      ) as HTMLInputElement;
      if (fileInput) fileInput.value = "";

      if (successCount > 0) {
        await fetchImages();
        onImagesUpdated?.();
      }
    } catch (err: any) {
      console.error(err);
      setMessage({
        type: "error",
        text: err.message || "An unexpected error occurred during upload.",
      });
    } finally {
      setLoading(false);
    }
  };

  const startDeleteConfirmation = (id: string) => {
    setConfirmingDeleteId(id);
  };

  const handleDelete = async () => {
    const id = confirmingDeleteId;
    if (!id) return;

    setLoading(true);
    setConfirmingDeleteId(null);
    setMessage(null);

    try {
      const res = await authFetch(`/images/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete image");

      setImages(images.filter((img) => img.id !== id));
      setMessage({ type: "success", text: `Image deleted successfully.` });
      onImagesUpdated?.();
    } catch (err: any) {
      console.error(err);
      setMessage({
        type: "error",
        text: err.message || "Failed to delete image.",
      });
    } finally {
      setLoading(false);
    }
  };

  const DeleteConfirmationDialog = () => {
    const imgToDelete = images.find((img) => img.id === confirmingDeleteId);
    if (!imgToDelete) return null;

    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
        <Card className="p-0 max-w-sm w-full">
          <CardContent className="p-6 space-y-4">
            <h3 className="text-xl font-bold text-destructive">
              Confirm Deletion
            </h3>
            <p className="text-gray-700">
              Are you absolutely sure you want to delete this image? This action
              cannot be undone.
            </p>
            <img
              src={
                imgToDelete.url ||
                "https://placehold.co/128x128/f3f4f6/000000?text=Image"
              }
              alt="Image to delete preview"
              className="w-full h-32 object-cover rounded-md border border-gray-200"
            />
            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => setConfirmingDeleteId(null)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="mr-2 h-4 w-4" />
                )}
                Delete
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <>
      {confirmingDeleteId && <DeleteConfirmationDialog />}

      <div className="space-y-4">
        {message && (
          <div
            className={`flex items-center gap-2 p-3 rounded-lg ${
              message.type === "success"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {message.type === "success" ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <XCircle className="w-5 h-5" />
            )}
            <span className="font-medium">{message.text}</span>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Upload New Images</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Label
              htmlFor="image-upload"
              className="block text-sm font-medium text-gray-700"
            >
              Select one or more images
            </Label>
            <Input
              id="image-upload"
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileChange}
              className="file:text-sm file:font-semibold"
            />
            {selectedFiles.length > 0 && (
              <p className="text-sm text-muted-foreground">
                Selected: {selectedFiles.length} file(s)
              </p>
            )}
            <Button
              onClick={handleUpload}
              disabled={loading || selectedFiles.length === 0}
              className="w-full"
            >
              {loading && !confirmingDeleteId ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                "Upload"
              )}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Existing Images ({images.length})</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {images.length === 0 ? (
              <p className="col-span-3 text-muted-foreground">
                No images uploaded yet.
              </p>
            ) : (
              images.map((img) => (
                <div
                  key={img.id}
                  className="relative group w-full h-32 rounded-lg overflow-hidden"
                >
                  <img
                    src={
                      img.url ||
                      "https://placehold.co/128x128/f3f4f6/000000?text=No+Image"
                    }
                    alt={`Product Image ${img.id}`}
                    className="w-full h-full object-cover transition-opacity duration-300"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={() => startDeleteConfirmation(img.id)}
                      className="opacity-90 hover:opacity-100 transition-all"
                      disabled={loading}
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
