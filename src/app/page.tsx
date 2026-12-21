/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { getFeaturedProducts } from "@/server/services/product.service";
import { ProductGrid } from "@/components/products/ProductGrid";
import { ButtonLink } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const featured = await getFeaturedProducts(4);

  return (
    <>
      <section className="bg-gradient-to-br from-brand-dark via-brand to-teal-500 text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div className="max-w-xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-light">Welcome to NovaCart</p>
            <h1 className="mt-4 text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
              Everyday finds, beautifully simple.
            </h1>
            <p className="mt-6 text-lg text-teal-50">
              Discover practical products for home, work, and the outdoors. Browse a curated catalog,
              find what you need, and check out in minutes.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/products" variant="secondary" className="bg-white text-brand hover:bg-teal-50">
                Shop all products
              </ButtonLink>
              <ButtonLink href="/signup" variant="secondary" className="border-white/60 bg-transparent text-white hover:bg-white/10">
                Create an account
              </ButtonLink>
            </div>
          </div>
          <div className="relative hidden min-h-72 items-center justify-center lg:flex">
            <div className="absolute h-64 w-64 rounded-full bg-white/10" />
            <div className="relative grid w-full max-w-lg grid-cols-2 gap-4">
              {featured.slice(0, 4).map((product) => (
                <Link key={product.id} href={`/products/${product.slug}`} className="overflow-hidden rounded-2xl border border-white/30 bg-white/10 p-2 shadow-xl backdrop-blur">
                  <img src={product.imageUrl} alt={product.name} className="h-36 w-full rounded-xl object-cover" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Featured picks</h2>
            <p className="mt-2 text-sm text-slate-600">Handpicked favorites to get you started.</p>
          </div>
          <Link href="/products" className="text-sm font-semibold text-brand hover:underline">
            View all products →
          </Link>
        </div>
        <div className="mt-8">
          <ProductGrid products={featured} />
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            { title: "Browse with ease", text: "Search and filter the catalog to find the right item fast." },
            { title: "Simple checkout", text: "Review your cart and place an order in just a few steps." },
            { title: "Responsive design", text: "Shop comfortably on desktop, tablet, or mobile." },
          ].map((item) => (
            <div key={item.title} className="rounded-xl bg-slate-50 p-6">
              <h3 className="font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{item.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
