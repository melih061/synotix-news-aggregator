"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const categories = [
    "technology",
    "ai",
];

export function CategoryFilter() {
    const searchParams = useSearchParams();
    const currentCategory = searchParams.get("category") || "general";

    return (
        <div className="flex flex-wrap gap-3 py-1">
            <Link
                href="/"
                className={cn(
                    "px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 border",
                    !searchParams.get("category")
                        ? "bg-primary text-primary-foreground border-primary shadow-[0_0_15px_rgba(59,130,246,0.4)]"
                        : "glass text-muted-foreground border-white/5 hover:text-white hover:border-primary/50 hover:bg-white/5"
                )}
            >
                All
            </Link>
            {categories.map((category) => (
                <Link
                    key={category}
                    href={`/?category=${category}`}
                    className={cn(
                        "px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 border",
                        currentCategory === category && searchParams.get("category")
                            ? "bg-primary text-primary-foreground border-primary shadow-[0_0_15px_rgba(59,130,246,0.4)] "
                            : "glass text-muted-foreground border-white/5 hover:text-white hover:border-primary/50 hover:bg-white/5"
                    )}
                >
                    {category}
                </Link>
            ))}
        </div>
    );
}
