"use client";

import { ArrowUpRight, Calendar, User, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Article } from "@/lib/types";
import { motion } from "framer-motion";
import Link from "next/link";

interface HeroArticleProps {
    article: Article;
    className?: string;
}

export function HeroArticle({ article, className }: HeroArticleProps) {
    const date = new Date(article.publishedAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
    });

    const articleHref = article.id ? `/news/${article.id}` : "#";

    return (
        <motion.article
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className={cn(
                "relative grid grid-cols-1 md:grid-cols-2 gap-0 mb-12 group rounded-2xl overflow-hidden glass border-0 shadow-2xl ring-1 ring-white/10",
                className
            )}
        >
            <Link href={articleHref} className="block relative aspect-video md:aspect-auto w-full h-full min-h-[300px] md:min-h-[450px] overflow-hidden">
                {article.urlToImage ? (
                    <img
                        src={article.urlToImage}
                        alt={article.title}
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 saturate-[0.8] group-hover:saturate-100"
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground">
                        <span className="text-lg font-medium">No Image</span>
                    </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#050511] via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:via-[#050511]/50 md:to-[#050511]" />
            </Link>

            <div className="flex flex-col justify-center p-6 md:p-10 md:pl-4 bg-[#050511]/40 backdrop-blur-sm relative">
                {/* Glow effect */}
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-primary/20 blur-[100px] rounded-full pointer-events-none" />

                <div className="relative z-10">
                    <div className="mb-6 flex items-center gap-4 text-sm text-primary font-medium tracking-wide">
                        <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 shadow-[0_0_10px_rgba(59,130,246,0.3)]">
                            <Sparkles className="h-3.5 w-3.5 fill-primary" />
                            Featured In {article.category || "Tech"}
                        </span>
                        <div className="flex items-center gap-1.5 text-gray-400">
                            <Calendar className="h-4 w-4" />
                            <span>{date}</span>
                        </div>
                    </div>

                    <h2 className="mb-6 text-3xl md:text-5xl font-extrabold leading-tight tracking-tight text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-primary/80 transition-all duration-300">
                        <Link href={articleHref}>
                            {article.title}
                        </Link>
                    </h2>

                    <p className="mb-8 text-lg text-gray-300 line-clamp-3 md:line-clamp-5 leading-relaxed font-light">
                        {article.description}
                    </p>

                    <div className="flex items-center justify-between mt-auto pt-6 border-t border-white/10">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-gray-800 to-black border border-white/10 flex items-center justify-center shadow-inner">
                                <User className="h-5 w-5 text-gray-400" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-sm font-semibold text-white">{article.author || "Unknown Author"}</span>
                                <span className="text-xs text-gray-500">{article.source.name}</span>
                            </div>
                        </div>

                        <Link
                            href={articleHref}
                            className="group/btn inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-black font-bold hover:bg-primary hover:text-white transition-all duration-300 transform hover:scale-105 hover:shadow-[0_0_20px_rgba(59,130,246,0.6)]"
                        >
                            Read Full Story <ArrowUpRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1" />
                        </Link>
                    </div>
                </div>
            </div>
        </motion.article>
    );
}
