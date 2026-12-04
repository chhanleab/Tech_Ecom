import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
}

export function CategoryGrid({ categories }: { categories: CategoryItem[] }) {
  return (
    <section className="mx-auto max-w-7xl px-6 py-20">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Departments</span>
        <h2 className="mt-2 font-serif text-3xl sm:text-5xl text-ink">
          Explore <em>Categories</em>
        </h2>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/shop?category=${cat.slug}`}
            className="group relative aspect-[3/4] overflow-hidden rounded-card bg-surface-alt shadow-soft"
          >
            <Image
              src={cat.image}
              alt={cat.name}
              fill
              sizes="(max-width: 768px) 100vw, 20vw"
              className="object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-2xl">{cat.name}</h3>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 backdrop-blur-md transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-1.5 line-clamp-2 text-xs text-white/75">{cat.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
