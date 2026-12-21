"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Input";
import type { CategoryOption } from "@/components/forms/AdminProductForm";

interface ProductValues {
  id: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  imageUrl: string;
  stockQuantity: number;
  lowStockThreshold: number;
  isAvailable: boolean;
  isFeatured: boolean;
}

type FormValues = Omit<ProductValues, "id" | "price" | "stockQuantity" | "lowStockThreshold"> & {
  price: string;
  stockQuantity: string;
  lowStockThreshold: string;
};
type FormErrors = Partial<Record<keyof FormValues | "form", string>>;

interface ApiResponse {
  error?: { message?: string; fields?: Record<string, string> };
}

const selectClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";
const checkboxClass = "h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand";

function toFormValues(product: ProductValues): FormValues {
  return {
    name: product.name,
    description: product.description,
    price: String(product.price),
    categoryId: product.categoryId,
    imageUrl: product.imageUrl,
    stockQuantity: String(product.stockQuantity),
    lowStockThreshold: String(product.lowStockThreshold),
    isAvailable: product.isAvailable,
    isFeatured: product.isFeatured,
  };
}

export function AdminProductEditForm({ product, categories }: { product: ProductValues; categories: CategoryOption[] }) {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>(() => toFormValues(product));
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => setReady(true), []);

  function update<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setMessage(null);
  }

  function validate(): FormErrors {
    const next: FormErrors = {};
    if (values.name.trim().length < 2 || values.name.trim().length > 120) next.name = "Name must be 2-120 characters";
    if (values.description.trim().length < 10) next.description = "Description must be at least 10 characters";
    const price = Number(values.price);
    if (!Number.isFinite(price) || price <= 0) next.price = "Enter a price greater than zero";
    if (!values.categoryId) next.categoryId = "Choose a category";
    if (values.imageUrl.trim().length === 0) next.imageUrl = "Enter an image URL";

    const stock = Number(values.stockQuantity);
    if (!Number.isInteger(stock)) next.stockQuantity = "Stock quantity must be a whole number";
    else if (stock < 0) next.stockQuantity = "Stock quantity cannot be negative";

    const threshold = Number(values.lowStockThreshold);
    if (!Number.isInteger(threshold)) next.lowStockThreshold = "Low-stock threshold must be a whole number";
    else if (threshold < 0) next.lowStockThreshold = "Low-stock threshold cannot be negative";

    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});
    setMessage(null);
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          description: values.description.trim(),
          price: Number(values.price),
          categoryId: values.categoryId,
          imageUrl: values.imageUrl.trim(),
          stockQuantity: Number(values.stockQuantity),
          lowStockThreshold: Number(values.lowStockThreshold),
          isAvailable: values.isAvailable,
          isFeatured: values.isFeatured,
        }),
      });
      const data = (await response.json()) as ApiResponse;
      if (!response.ok) {
        setErrors({
          ...(data.error?.fields ?? {}),
          form: data.error?.message ?? "Unable to save changes.",
        });
        return;
      }
      setMessage("Product updated.");
      router.refresh();
    } catch {
      setErrors({ form: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this product? This cannot be undone.")) return;
    setDeleting(true);
    setErrors({});
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json()) as ApiResponse;
        setErrors({ form: data.error?.message ?? "Unable to delete the product." });
        return;
      }
      router.push("/admin/products");
      router.refresh();
    } catch {
      setErrors({ form: "Network error. Please try again." });
    } finally {
      setDeleting(false);
    }
  }

  const lowStock = values.isAvailable
    && Number.isFinite(Number(values.stockQuantity))
    && Number.isFinite(Number(values.lowStockThreshold))
    && Number(values.stockQuantity) <= Number(values.lowStockThreshold);

  return (
    <form onSubmit={handleSubmit} noValidate data-product-form="edit" data-ready={ready ? "true" : "false"} className="space-y-4">
      {errors.form ? (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {errors.form}
        </p>
      ) : null}
      {message ? (
        <p role="status" className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {message}
        </p>
      ) : null}

      <Field label="Name" error={errors.name}>
        <Input id="edit-product-name" name="name" value={values.name} onChange={(event) => update("name", event.target.value)} />
      </Field>

      <Field label="Description" error={errors.description}>
        <Textarea
          id="edit-product-description"
          name="description"
          rows={4}
          value={values.description}
          onChange={(event) => update("description", event.target.value)}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Price (USD)" error={errors.price}>
          <Input
            id="edit-product-price"
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            value={values.price}
            onChange={(event) => update("price", event.target.value)}
          />
        </Field>

        <Field label="Category" error={errors.categoryId}>
          <select
            id="edit-product-category"
            name="categoryId"
            className={selectClass}
            value={values.categoryId}
            onChange={(event) => update("categoryId", event.target.value)}
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Stock quantity" error={errors.stockQuantity}>
          <Input
            id="edit-product-stock"
            name="stockQuantity"
            type="number"
            min="0"
            step="1"
            value={values.stockQuantity}
            onChange={(event) => update("stockQuantity", event.target.value)}
          />
        </Field>

        <Field label="Low-stock threshold" error={errors.lowStockThreshold}>
          <Input
            id="edit-product-threshold"
            name="lowStockThreshold"
            type="number"
            min="0"
            step="1"
            value={values.lowStockThreshold}
            onChange={(event) => update("lowStockThreshold", event.target.value)}
          />
        </Field>
      </div>

      {lowStock ? (
        <p role="status" className="rounded-md bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
          Low stock: this product is at or below its threshold.
        </p>
      ) : null}

      <Field label="Image URL" error={errors.imageUrl}>
        <Input
          id="edit-product-image-url"
          name="imageUrl"
          type="text"
          value={values.imageUrl}
          onChange={(event) => update("imageUrl", event.target.value)}
        />
      </Field>

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            name="isAvailable"
            className={checkboxClass}
            checked={values.isAvailable}
            onChange={(event) => update("isAvailable", event.target.checked)}
          />
          Available in storefront
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            name="isFeatured"
            className={checkboxClass}
            checked={values.isFeatured}
            onChange={(event) => update("isFeatured", event.target.checked)}
          />
          Featured product
        </label>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
        <Button type="submit" disabled={submitting || !ready}>
          {submitting ? "Saving…" : "Save changes"}
        </Button>
        <Button type="button" variant="danger" onClick={handleDelete} disabled={deleting || !ready}>
          {deleting ? "Deleting…" : "Delete product"}
        </Button>
      </div>
    </form>
  );
}
