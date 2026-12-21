import { ButtonLink } from "@/components/ui/Button";
import { AdminProductEditForm } from "@/components/forms/AdminProductEditForm";
import type { CategoryOption } from "@/components/forms/AdminProductForm";
import { prisma } from "@/lib/db";
import { requirePagePermission } from "@/server/guards";
import { getAdminProduct } from "@/server/services/admin-product.service";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminProductEditPage({ params }: { params: { id: string } }) {
  await requirePagePermission("products.manage");

  const product = await getAdminProduct(params.id).catch((error: unknown) => {
    if (error instanceof Error && error.message === "NOT_FOUND") notFound();
    throw error;
  });
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  const categoryOptions: CategoryOption[] = categories.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
  }));

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand">Admin catalog</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">Edit product</h1>
          <p className="mt-1 text-sm text-slate-600">{product.name}</p>
        </div>
        <ButtonLink href="/admin/products" variant="secondary">
          Back to products
        </ButtonLink>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <AdminProductEditForm product={product} categories={categoryOptions} />
      </section>
    </div>
  );
}
