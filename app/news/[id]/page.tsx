import { getArticleById } from "@/lib/news-api";
import { Header } from "@/components/Header";
import ArticleDetailClient from "@/components/ArticleDetail";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface NewsDetailPageProps {
    params: Promise<{
        id: string;
    }>;
}

export default async function NewsDetailPage({ params }: NewsDetailPageProps) {
    const { id } = await params;
    const article = await getArticleById(id);

    if (!article) {
        return (
            <div className="min-h-screen bg-[#050511] text-white relative selection:bg-primary/30">
                <div className="fixed inset-0 z-0 pointer-events-none">
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
                </div>
                <Header />
                <div className="flex flex-col items-center justify-center min-h-[60vh] relative z-10">
                    <div className="text-center space-y-6 max-w-md mx-auto px-4">
                        <div className="text-8xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500">404</div>
                        <h1 className="text-2xl font-bold text-white">Article Not Found</h1>
                        <p className="text-gray-400">The article you&apos;re looking for doesn&apos;t exist or has been removed.</p>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-white font-medium hover:bg-primary/80 transition-all duration-300"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Back to Dashboard
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <>
            <Header />
            <ArticleDetailClient article={article} />
        </>
    );
}
