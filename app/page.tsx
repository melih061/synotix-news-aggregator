import { getTopHeadlines, searchNews, Article } from "@/lib/news-api";
import { Header } from "@/components/Header";
import { CategoryFilter } from "@/components/CategoryFilter";
import { NewsGrid } from "@/components/NewsGrid";
import { SearchBar } from "@/components/SearchBar";
import { HeroArticle } from "@/components/HeroArticle";
import { MustReadSection } from "@/components/MustReadSection";

interface HomeProps {
  searchParams: Promise<{
    category?: string;
    q?: string;
  }>;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const category = typeof params.category === "string" ? params.category : undefined;
  const query = typeof params.q === "string" ? params.q : undefined;

  let articles: Article[] = [];
  try {
    if (query) {
      articles = await searchNews(query);
    } else {
      articles = await getTopHeadlines(category);
    }
  } catch (error) {
    console.error("Error fetching news:", error);
  }

  // Separate Must Read articles from the rest
  const mustReadArticles = articles.filter(a => a.isMustRead);
  const regularArticles = articles.filter(a => !a.isMustRead);

  // Use first must-read as hero if available, otherwise first regular article
  const heroArticle = mustReadArticles.length > 0 ? mustReadArticles[0] : (regularArticles.length > 0 ? regularArticles[0] : null);
  const remainingMustRead = mustReadArticles.length > 0 ? mustReadArticles.slice(1) : [];
  const gridArticles = heroArticle && !heroArticle.isMustRead
    ? regularArticles.slice(1)
    : regularArticles;

  return (
    <div className="min-h-screen flex flex-col bg-[#050511] text-foreground relative selection:bg-primary/30">
      {/* Background Stars Effect */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
      </div>

      <Header />

      <main className="flex-1 container mx-auto px-4 py-12 relative z-10">
        <div className="mb-12 text-center space-y-4">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white mb-4 drop-shadow-xl">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-100 to-white">AI & Tech News Today</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto font-light">
            Your curated source for the most relevant stories from the bleeding edge of innovation.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-6 mb-12 items-center justify-between max-w-5xl mx-auto glass p-2 rounded-2xl">
          <div className="w-full md:w-auto overflow-x-auto pb-2 md:pb-0 no-scrollbar">
            <CategoryFilter />
          </div>
          <div className="w-full md:w-96">
            <SearchBar />
          </div>
        </div>

        {heroArticle && !query && (
          <HeroArticle article={heroArticle} />
        )}

        {/* Must Read Section */}
        {remainingMustRead.length > 0 && !query && (
          <MustReadSection articles={remainingMustRead} />
        )}

        {/* Regular Grid */}
        <NewsGrid articles={query ? articles : gridArticles} />
      </main>

      <footer className="border-t border-white/5 py-12 bg-[#02020a] relative z-10">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Synotix News. Built for the future.</p>
        </div>
      </footer>
    </div>
  );
}
