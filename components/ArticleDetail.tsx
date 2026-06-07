"use client";

import { ArrowLeft, ArrowUpRight, Calendar, User, Sparkles, ExternalLink, Flame } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

interface ArticleDetailClientProps {
    article: {
        id?: string;
        title: string;
        description: string | null;
        fullSummary?: string;
        url: string;
        urlToImage: string | null;
        publishedAt: string;
        author: string | null;
        content: string | null;
        category?: string;
        isMustRead?: boolean;
        source: {
            id: string | null;
            name: string;
        };
    };
}

export default function ArticleDetailClient({ article }: ArticleDetailClientProps) {
    const date = new Date(article.publishedAt).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
    });

    const paragraphs = (article.fullSummary || article.description || "").split("\n\n").filter(Boolean);

    const hasValidUrl = (() => {
        if (!article.url) return false;
        try {
            const parsed = new URL(article.url);
            return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
            return false;
        }
    })();

    return (
        <div className="min-h-screen bg-[#050511] text-white relative selection:bg-primary/30">
            {/* Background noise */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
            </div>

            {/* Hero Image Section */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
                className="relative w-full h-[40vh] md:h-[50vh] overflow-hidden"
            >
                {article.urlToImage ? (
                    <img
                        src={article.urlToImage}
                        alt={article.title}
                        className="absolute inset-0 h-full w-full object-cover"
                    />
                ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-purple-900/20" />
                )}
                {/* Gradient overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#050511] via-[#050511]/60 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#050511]/40 to-transparent" />

                {/* Back button - positioned over hero */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.2 }}
                    className="absolute top-6 left-6 z-20"
                >
                    <Link
                        href="/"
                        className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-white text-sm font-medium hover:bg-white/20 transition-all duration-300 hover:scale-105 shadow-lg"
                    >
                        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        Back to Dashboard
                    </Link>
                </motion.div>

                {/* Must Read badge */}
                {article.isMustRead && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4, delay: 0.3 }}
                        className="absolute top-6 right-6 z-20 flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold uppercase tracking-widest shadow-lg shadow-amber-500/30"
                    >
                        <Flame className="h-3.5 w-3.5 fill-white" />
                        Must Read
                    </motion.div>
                )}
            </motion.div>

            {/* Content Section */}
            <div className="relative z-10 max-w-4xl mx-auto px-4 md:px-8 -mt-20">
                {/* Title & Meta */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                >
                    {/* Category & Date */}
                    <div className="flex items-center gap-4 mb-6 text-sm">
                        <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary font-medium backdrop-blur-sm shadow-[0_0_10px_rgba(59,130,246,0.3)]">
                            <Sparkles className="h-3.5 w-3.5 fill-primary" />
                            {article.category?.toUpperCase() || "TECH"}
                        </span>
                        <div className="flex items-center gap-1.5 text-gray-400">
                            <Calendar className="h-4 w-4" />
                            <span>{date}</span>
                        </div>
                    </div>

                    {/* Title */}
                    <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight text-white mb-8">
                        {article.title}
                    </h1>

                    {/* Author & Source */}
                    <div className="flex items-center gap-4 mb-10 pb-8 border-b border-white/10">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary/30 to-purple-600/30 border border-white/10 flex items-center justify-center shadow-inner backdrop-blur-sm">
                            <User className="h-6 w-6 text-gray-300" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-base font-semibold text-white">{article.author || "Unknown Author"}</span>
                            <span className="text-sm text-gray-500">{article.source.name}</span>
                        </div>
                    </div>
                </motion.div>

                {/* AI Summary Section */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className="mb-12"
                >
                    {/* AI Summary Label */}
                    <div className="flex items-center gap-2 mb-6">
                        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-cyan-500 flex items-center justify-center shadow-lg shadow-primary/30">
                            <Sparkles className="h-4 w-4 text-white fill-white" />
                        </div>
                        <h2 className="text-lg font-bold text-white tracking-wide">AI-Generated Analysis</h2>
                    </div>

                    {/* Summary Content */}
                    <div className="rounded-2xl bg-white/[0.03] backdrop-blur-sm border border-white/[0.06] p-6 md:p-8 space-y-5 shadow-2xl">
                        {paragraphs.map((paragraph, index) => (
                            <motion.p
                                key={index}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, delay: 0.5 + index * 0.1 }}
                                className={`text-base md:text-lg leading-relaxed ${index === 0
                                        ? "text-gray-200 font-medium text-lg md:text-xl"
                                        : "text-gray-400"
                                    }`}
                            >
                                {paragraph}
                            </motion.p>
                        ))}
                    </div>
                </motion.div>

                {/* External Link Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.7 }}
                    className="mb-20 flex flex-col sm:flex-row items-center gap-4"
                >
                    {hasValidUrl && (
                        <a
                            href={article.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-center gap-3 px-8 py-4 rounded-full bg-gradient-to-r from-primary to-blue-600 text-white font-bold text-base hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] transition-all duration-300 transform hover:scale-105"
                        >
                            <ExternalLink className="h-5 w-5" />
                            Read Full Article on {article.source.name}
                            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                        </a>
                    )}
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 px-8 py-4 rounded-full border border-white/10 bg-white/5 text-white font-medium text-base hover:bg-white/10 transition-all duration-300"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Dashboard
                    </Link>
                </motion.div>
            </div>
        </div>
    );
}
