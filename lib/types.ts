// Shared, client-safe types. No secrets or server-only logic here,
// so both Server- and Client-Components may import from this file.

export interface Article {
    id?: string;
    source: {
        id: string | null;
        name: string;
    };
    author: string | null;
    title: string;
    description: string | null;
    url: string;
    urlToImage: string | null;
    publishedAt: string;
    content: string | null;
    category?: string;
    isMustRead?: boolean;
    fullSummary?: string;
}

export interface NewsResponse {
    status: string;
    totalResults: number;
    articles: Article[];
}
