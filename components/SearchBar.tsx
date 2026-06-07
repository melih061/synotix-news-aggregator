"use client";

import { Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import { cn } from "@/lib/utils";

export function SearchBar() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();
    const [value, setValue] = useState(searchParams.get("q") || "");

    const handleSearch = useCallback(
        (term: string) => {
            startTransition(() => {
                const params = new URLSearchParams(searchParams);
                if (term) {
                    params.set("q", term);
                    params.delete("category"); // Clear category when searching
                } else {
                    params.delete("q");
                }
                router.replace(`/?${params.toString()}`);
            });
        },
        [router, searchParams]
    );

    return (
        <div className="relative w-full max-w-xl mx-auto">
            <div className="relative group">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <input
                    type="text"
                    placeholder="Search innovation..."
                    className={cn(
                        "w-full rounded-full border border-white/10 bg-white/5 py-3 pl-11 pr-12 text-sm text-foreground ring-offset-background placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50 focus:bg-white/10 transition-all shadow-lg backdrop-blur-sm",
                        isPending && "opacity-50"
                    )}
                    value={value}
                    onChange={(e) => {
                        setValue(e.target.value);
                    }}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            handleSearch(value);
                        }
                    }}
                />
                <button
                    onClick={() => handleSearch(value)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/10 text-foreground hover:bg-primary hover:text-white p-2 rounded-full transition-all duration-300"
                >
                    <span className="sr-only">Search</span>
                    <Search className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
}
