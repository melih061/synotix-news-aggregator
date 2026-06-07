"use client";

import { Article } from "@/lib/types";
import { NewsCard } from "./NewsCard";
import { Flame } from "lucide-react";
import { motion } from "framer-motion";

interface MustReadSectionProps {
    articles: Article[];
}

export function MustReadSection({ articles }: MustReadSectionProps) {
    if (articles.length === 0) return null;

    return (
        <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mb-16"
        >
            <div className="flex items-center gap-3 mb-8">
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-400/30 shadow-[0_0_20px_rgba(251,191,36,0.1)]">
                    <Flame className="h-5 w-5 text-amber-400 fill-amber-400" />
                    <span className="text-sm font-bold uppercase tracking-widest text-amber-300">
                        Must Read
                    </span>
                </div>
                <div className="flex-1 h-px bg-gradient-to-r from-amber-400/30 to-transparent" />
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2">
                {articles.map((article, index) => (
                    <NewsCard key={`must-read-${article.url}-${index}`} article={article} index={index} />
                ))}
            </div>
        </motion.section>
    );
}
