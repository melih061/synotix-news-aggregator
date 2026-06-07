import { Article } from "@/lib/news-api";
import { NewsCard } from "./NewsCard";

interface NewsGridProps {
    articles: Article[];
}

export function NewsGrid({ articles }: NewsGridProps) {
    if (articles.length === 0) {
        return (
            <div className="flex h-64 w-full items-center justify-center rounded-lg border border-dashed border-white/10 p-8 text-center animate-in fade-in-50 bg-white/5">
                <p className="text-muted-foreground">No news found. Try a different category or search term.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {articles.map((article, index) => (
                <NewsCard key={`${article.url}-${index}`} article={article} index={index} />
            ))}
        </div>
    );
}
