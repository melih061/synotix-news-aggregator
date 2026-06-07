"use client";

import { ArrowUpRight, Calendar, Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { Article } from "@/lib/types";
import { motion } from "framer-motion";
import Link from "next/link";

interface NewsCardProps {
    article: Article;
    className?: string;
    index?: number;
}

export function NewsCard({ article, className, index = 0 }: NewsCardProps) {
    const date = new Date(article.publishedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });

    const articleHref = article.id ? `/news/${article.id}` : "#";

    return (
        <motion.article
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.05 }}
            className={cn(
                "group flex flex-col h-full overflow-hidden rounded-xl glass glass-hover relative",
                article.isMustRead && "ring-2 ring-amber-400/60 shadow-[0_0_25px_rgba(251,191,36,0.15)]",
                className
            )}
        >
            {/* Must Read Badge */}
            {article.isMustRead && (
                <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-amber-500/30 animate-pulse">
                    <Flame className="h-3 w-3 fill-white" />
                    Must Read
                </div>
            )}

            <Link href={articleHref} className="block">
                <div className="relative aspect-video w-full overflow-hidden">
                    {article.urlToImage ? (
                        <img
                            src={article.urlToImage}
                            alt={article.title}
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center bg-secondary/20 text-muted-foreground">
                            <span className="text-sm">No Image</span>
                        </div>
                    )}
                    {/* Overlay gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050511]/90 via-[#050511]/20 to-transparent opacity-80" />
                </div>
            </Link>

            <div className="flex flex-1 flex-col p-5 relative z-10">
                <div className="mb-3 flex items-center gap-4 text-xs text-primary/80 font-medium">
                    <span className="px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20 backdrop-blur-sm uppercase tracking-wider text-[10px]">
                        {article.category || "Tech"}
                    </span>
                    <div className="flex items-center gap-1 ml-auto text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        <span>{date}</span>
                    </div>
                </div>

                <h3 className="mb-2 text-lg font-bold leading-tight tracking-tight text-white group-hover:text-primary transition-colors line-clamp-2">
                    <Link href={articleHref}>
                        {article.title}
                    </Link>
                </h3>

                <p className="mb-4 flex-1 text-sm text-gray-400 line-clamp-5 leading-relaxed">
                    {article.description}
                </p>

                <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                    <span className="text-xs font-medium text-gray-500 flex items-center gap-1">
                        {article.source.name}
                    </span>
                    <Link
                        href={articleHref}
                        className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary/80 uppercase tracking-widest transition-colors"
                    >
                        Read <ArrowUpRight className="h-3 w-3" />
                    </Link>
                </div>
            </div>
        </motion.article>
    );
}
