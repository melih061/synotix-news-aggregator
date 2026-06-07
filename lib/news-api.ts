// Hard guard: importing this module from a Client Component throws at build
// time, so the NewsAPI key below can never leak into the browser bundle.
import "server-only";

import type { Article, NewsResponse } from "./types";

// Re-export types so existing server-side imports keep working.
// Client Components must import these from "@/lib/types" instead.
export type { Article, NewsResponse } from "./types";

// Server-only secret: NOT prefixed with NEXT_PUBLIC_, so Next.js never
// inlines it into client JavaScript.
const API_KEY = process.env.NEWS_API_KEY;
const BASE_URL = "https://newsapi.org/v2";

// --- Relevance Analyzer ---
// Scans articles for high-impact keywords and marks the top 3 as "Must Read"
const RELEVANCE_KEYWORDS: { keyword: string; weight: number }[] = [
    { keyword: "breakthrough", weight: 10 },
    { keyword: "openai", weight: 8 },
    { keyword: "google", weight: 7 },
    { keyword: "deepmind", weight: 8 },
    { keyword: "new model", weight: 9 },
    { keyword: "gpt-5", weight: 10 },
    { keyword: "gpt-4", weight: 6 },
    { keyword: "gemini", weight: 7 },
    { keyword: "nvidia", weight: 6 },
    { keyword: "apple", weight: 5 },
    { keyword: "launch", weight: 4 },
    { keyword: "release", weight: 4 },
    { keyword: "announces", weight: 5 },
    { keyword: "unveils", weight: 6 },
    { keyword: "revolution", weight: 7 },
    { keyword: "llama", weight: 6 },
    { keyword: "open source", weight: 5 },
    { keyword: "autonomous", weight: 5 },
    { keyword: "multimodal", weight: 6 },
];

function scoreArticle(article: Article): number {
    const text = `${article.title} ${article.description || ""} ${article.content || ""}`.toLowerCase();
    let score = 0;
    for (const { keyword, weight } of RELEVANCE_KEYWORDS) {
        if (text.includes(keyword.toLowerCase())) {
            score += weight;
        }
    }
    return score;
}

export function analyzeRelevance(articles: Article[]): Article[] {
    const scored = articles.map(a => ({ article: a, score: scoreArticle(a) }));
    scored.sort((a, b) => b.score - a.score);

    // Mark top 3 as Must Read
    const mustReadCount = Math.min(3, scored.length);
    return scored.map(({ article, score }, index) => ({
        ...article,
        isMustRead: index < mustReadCount && score > 0,
    }));
}

// --- Utility: sanitize and validate URLs ---
function sanitizeUrl(url: string | undefined | null): string {
    if (!url || typeof url !== "string") return "";
    let cleaned = url.trim();
    // Fix relative URLs or missing protocol
    if (cleaned.startsWith("//")) {
        cleaned = "https:" + cleaned;
    } else if (!cleaned.startsWith("http://") && !cleaned.startsWith("https://")) {
        // If it looks like a domain (contains a dot), add https://
        if (cleaned.includes(".")) {
            cleaned = "https://" + cleaned;
        } else {
            return ""; // Not a valid URL
        }
    }
    // Validate the URL
    try {
        const parsed = new URL(cleaned);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
        return parsed.href;
    } catch {
        return "";
    }
}

// --- Utility: generate URL-safe slug from title ---
function generateSlug(title: string): string {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .substring(0, 80)
        .replace(/^-|-$/g, "");
}

// --- Utility: generate extended AI summary (200-300 words) ---
function generateFullSummary(article: Article): string {
    const desc = article.description || "";
    const content = article.content || "";
    const source = article.source?.name || "Unknown";
    const author = article.author || "the reporting team";
    const category = article.category || "technology";

    const cleanContent = content.replace(/\[\+\d+ chars\]$/, "").trim();

    // Paragraph 1: Lead — what happened
    const lead = desc || cleanContent || article.title;

    // Paragraph 2: Details from content
    let details = "";
    if (cleanContent && cleanContent !== desc) {
        details = cleanContent;
    } else if (desc.length > 100) {
        const sentences = desc.split(/\.\s+/);
        if (sentences.length > 2) {
            details = sentences.slice(Math.floor(sentences.length / 2)).join(". ") + ".";
        }
    }

    // Paragraph 3: Industry impact
    const impactPhrases: Record<string, string> = {
        ai: `This development represents a significant milestone in the artificial intelligence landscape. As the AI sector continues to evolve at an unprecedented pace, innovations like this could reshape how businesses and consumers interact with AI-powered systems. Industry analysts suggest that advancements of this caliber often trigger a cascade of follow-on innovations from competitors, potentially accelerating the overall pace of progress in the field. The implications extend beyond the immediate technology sector, with potential ripple effects across healthcare, finance, education, and creative industries. Researchers and practitioners are closely evaluating how this fits into the broader trajectory of AI capabilities and what it means for the future of human-machine collaboration.`,
        technology: `The technology sector has been eagerly awaiting developments of this magnitude. This announcement signals a broader shift in the computing landscape that could affect millions of users and developers worldwide. Market observers note that breakthroughs like this tend to redefine competitive dynamics, forcing incumbent players to accelerate their own research and development efforts. The downstream effects on adjacent industries — from semiconductor manufacturing to enterprise software — could be substantial in the coming quarters. Stakeholders across the technology ecosystem are reassessing their roadmaps in light of these developments.`,
        science: `This scientific breakthrough highlights the growing intersection of artificial intelligence and traditional research methodologies. The findings could open new avenues of investigation that were previously impractical or computationally infeasible. Researchers across multiple disciplines are likely to build upon this work, potentially unlocking discoveries that have eluded scientists for decades. The scientific community has responded with cautious optimism, noting that while the results are promising, peer review and replication will be essential before drawing definitive conclusions.`,
        business: `From a business perspective, this development could reshape competitive dynamics across multiple sectors. Industry analysts project significant market implications as companies race to integrate these capabilities into their products and services. The economic impact could be substantial, with early adopters potentially gaining a decisive advantage over competitors who are slower to adapt. Investors have taken notice, with related stocks and venture capital activity reflecting growing confidence in the commercial viability of this approach.`,
    };

    const impact = impactPhrases[category] || impactPhrases.technology;

    // Paragraph 4: Source attribution
    const attribution = `According to ${source}, as reported by ${author}, industry stakeholders are closely monitoring how this development unfolds. The coming months will be critical in determining whether early promises translate into tangible outcomes that justify the current level of enthusiasm and investment.`;

    const parts = [lead];
    if (details) parts.push(details);
    parts.push(impact);
    parts.push(attribution);

    return parts.join("\n\n");
}

// --- Utility: enrich article with slug, URL, description, and full summary ---
function enrichArticle(article: Article): Article {
    const cleanUrl = sanitizeUrl(article.url);
    const id = generateSlug(article.title);
    const fullSummary = generateFullSummary(article);

    // Enrich short descriptions from content
    const desc = article.description || "";
    const content = article.content || "";
    let enrichedDesc = desc;
    if (desc.length < 120 && content.length > desc.length) {
        const cleanContent = content.replace(/\[\+\d+ chars\]$/, "").trim();
        const combined = desc ? `${desc} ${cleanContent}` : cleanContent;
        const trimmed = combined.substring(0, 400);
        const lastPeriod = trimmed.lastIndexOf(".");
        enrichedDesc = lastPeriod > 100 ? trimmed.substring(0, lastPeriod + 1) : trimmed;
    }

    return {
        ...article,
        id,
        url: cleanUrl,
        description: enrichedDesc,
        fullSummary,
    };
}

const mockArticles: Article[] = [
    {
        source: { id: "techcrunch", name: "TechCrunch" },
        author: "Kyle Wiggers",
        title: "OpenAI announces GPT-5 with breakthrough multimodal capabilities",
        description: "OpenAI has officially unveiled GPT-5, its most advanced model yet, promising human-level reasoning across text, audio, and video modalities. The new model demonstrates a 40% improvement in complex reasoning benchmarks over its predecessor. Industry analysts consider this a watershed moment for enterprise AI adoption, as GPT-5 can now process and generate content across multiple formats simultaneously. The launch comes amid intense competition from Google DeepMind and Anthropic.",
        url: "https://techcrunch.com/2024/openai-gpt-5-multimodal-capabilities",
        urlToImage: "https://picsum.photos/seed/ai-brain/800/600",
        publishedAt: new Date().toISOString(),
        content: "OpenAI has officially unveiled GPT-5, its most advanced model yet. CEO Sam Altman described it as the closest they have come to building truly general intelligence. The model processes text, images, audio, and video natively, eliminating the need for separate processing pipelines.",
        category: "ai",
    },
    {
        source: { id: "the-verge", name: "The Verge" },
        author: "Tom Warren",
        title: "Microsoft's new AI PCs are here to change computing forever",
        description: "The Surface Pro 10 and Laptop 6 for Business feature dedicated NPU chips for local AI processing, marking a fundamental shift in personal computing. Microsoft claims these devices can run large language models entirely on-device without an internet connection. Battery life improvements of up to 20% are achieved through intelligent AI workload distribution across CPU, GPU, and NPU. This launch represents the first wave of what Microsoft calls the 'AI PC era.'",
        url: "https://theverge.com/2024/microsoft-ai-pcs-surface-pro-10-npu",
        urlToImage: "https://picsum.photos/seed/laptop-code/800/600",
        publishedAt: new Date().toISOString(),
        content: "Microsoft is betting big on AI PCs. The new Surface Pro 10 features a Qualcomm Snapdragon X Elite chip with a dedicated neural processing unit capable of 45 TOPS. This enables features like real-time translation, intelligent code completion, and on-device image generation without cloud connectivity.",
        category: "technology",
    },
    {
        source: { id: "wired", name: "Wired" },
        author: "Will Knight",
        title: "Google DeepMind's new AlphaCode 2 crushes coding interviews",
        description: "Google DeepMind's latest AI system performs better than 85% of human programmers in competitive coding challenges, representing a breakthrough in AI-assisted software development. AlphaCode 2 uses a novel architecture that combines code generation with deep reasoning about algorithmic complexity. The system can solve problems that require understanding of data structures, dynamic programming, and graph theory. Google plans to integrate elements of AlphaCode 2 into its cloud development tools by Q3.",
        url: "https://wired.com/story/google-deepmind-alphacode-2-coding-ai",
        urlToImage: "https://picsum.photos/seed/code-screen/800/600",
        publishedAt: new Date().toISOString(),
        content: "Coding might never be the same after AlphaCode 2. DeepMind researchers demonstrated the system solving complex competitive programming challenges in real-time. Unlike previous systems that relied on brute-force generation, AlphaCode 2 actually reasons about the problem structure before writing a single line of code.",
        category: "ai",
    },
    {
        source: { id: "engadget", name: "Engadget" },
        author: "Cherlynn Low",
        title: "Humane Ai Pin review: A promising but deeply flawed vision",
        description: "The ambient computing device tries to free you from your phone but fails at basic tasks that smartphones have perfected over the past decade. In testing, the laser-projected display was nearly invisible in sunlight, and voice commands took 5-10 seconds to process. However, the underlying concept of reducing screen time through ambient AI interaction remains compelling. Humane says major software updates are coming that will address most of the performance concerns.",
        url: "https://engadget.com/humane-ai-pin-review-promising-disaster-2024",
        urlToImage: "https://picsum.photos/seed/wearable-tech/800/600",
        publishedAt: new Date().toISOString(),
        content: "The post-smartphone era isn't here yet, but the Humane Ai Pin offers a tantalizing glimpse of what it could look like. The device clips to your clothing and uses a combination of cameras, microphones, and a laser projector to deliver an AI-first computing experience without a screen.",
        category: "technology",
    },
    {
        source: { id: "bloomberg", name: "Bloomberg" },
        author: "Mark Gurman",
        title: "Apple to overhaul Siri with generative AI in iOS 18",
        description: "Apple is finally joining the generative AI race with a complete reimagining of Siri, powered by its own large language model trained on Apple's proprietary data. The upcoming iOS 18 update will allow Siri to control complex app functions, understand multi-step commands, and maintain conversation context across sessions. Internal testing shows the new Siri performing on par with ChatGPT for common queries. Apple's approach prioritizes on-device processing for privacy, with cloud offloading only for the most demanding tasks.",
        url: "https://bloomberg.com/news/apple-siri-generative-ai-ios-18-overhaul",
        urlToImage: "https://picsum.photos/seed/iphone-app/800/600",
        publishedAt: new Date().toISOString(),
        content: "Apple is finally joining the generative AI race with a massive overhaul of Siri. Sources say the new assistant will leverage a custom large language model code-named 'Ajax' that has been in development for over two years. The model runs partially on-device using the Neural Engine in A17 and M-series chips.",
        category: "ai",
    },
    {
        source: { id: "reuters", name: "Reuters" },
        author: "Stephen Nellis",
        title: "Nvidia unveils Blackwell B200, the world's most powerful AI chip",
        description: "Jensen Huang says the new GPU will power the next industrial revolution of artificial intelligence, delivering a 30x improvement in inference performance over the previous Hopper architecture. The B200 features 208 billion transistors and can handle trillion-parameter models with unprecedented efficiency. Major cloud providers including AWS, Google Cloud, and Azure have already placed orders worth billions. Nvidia's stock surged 12% on the announcement, pushing its market cap above $2.5 trillion.",
        url: "https://reuters.com/technology/nvidia-blackwell-b200-ai-chip-unveil-2024",
        urlToImage: "https://picsum.photos/seed/microchip/800/600",
        publishedAt: new Date().toISOString(),
        content: "The demand for AI compute is insatiable, and Nvidia is answering with the most powerful chip ever built. The Blackwell B200 GPU represents a generational leap in AI training and inference capabilities. Jensen Huang demonstrated the chip running a full GPT-4 class model on a single system during his keynote.",
        category: "technology",
    },
    {
        source: { id: "arxiv", name: "ArXiv / Meta AI" },
        author: "Meta AI Research",
        title: "Llama 4: Open source AI gets its most massive upgrade yet",
        description: "Meta releases its most capable open model yet, rivaling proprietary models from OpenAI and Google across all major benchmarks. Llama 4 introduces a new mixture-of-experts architecture that achieves GPT-4 level performance while requiring 60% less compute for inference. The model is available under a permissive license, enabling startups and researchers worldwide to build on top of it. Meta CEO Mark Zuckerberg called it 'the most important open source release in AI history.'",
        url: "https://ai.meta.com/blog/llama-4-open-source-release",
        urlToImage: "https://picsum.photos/seed/network-nodes/800/600",
        publishedAt: new Date().toISOString(),
        content: "Open source AI is catching up fast. Llama 4 matches or exceeds GPT-4 on 23 out of 30 standard benchmarks, including reasoning, coding, and multilingual tasks. The model uses a novel mixture-of-experts approach that activates only a fraction of its parameters for each token.",
        category: "ai",
    },
    {
        source: { id: "mit-tech-review", name: "MIT Tech Review" },
        author: "Melissa Heikkilä",
        title: "How generative AI is transforming the creative industry",
        description: "Artists and designers are finding new ways to incorporate AI tools into their workflows, but the transition is fraught with ethical questions about ownership and originality. Studios report 30-50% reductions in production timelines for concept art and storyboarding when using AI-assisted tools. However, many artists worry that their work is being used to train models without compensation or consent. The article explores the emerging frameworks for ethical AI art generation and how major studios are navigating the divide.",
        url: "https://technologyreview.com/2024/generative-ai-creative-work-transformation",
        urlToImage: "https://picsum.photos/seed/digital-art/800/600",
        publishedAt: new Date().toISOString(),
        content: "Creativity is evolving rapidly in the age of generative AI. Major animation studios and design agencies are adopting tools like Midjourney, DALL-E, and Stable Diffusion not as replacements for artists, but as force multipliers. The workflow typically starts with AI-generated concepts that are then refined by human artists.",
        category: "ai",
    },
    {
        source: { id: "y-combinator", name: "Hacker News" },
        author: "Paul Graham",
        title: "The Airbnbs of AI: Vertical applications are the next gold rush",
        description: "A look at the new wave of startups building vertical AI applications for specific industries, from legal document analysis to agricultural yield prediction. Y Combinator's latest batch was dominated by AI-first companies, with 60% of funded startups using large language models as their core technology. The essay argues that while foundation model companies grab headlines, the real value creation will happen in domain-specific applications. Graham predicts that by 2027, every Fortune 500 company will have deployed at least one custom AI system.",
        url: "https://paulgraham.com/airbnbs-of-ai.html",
        urlToImage: "https://picsum.photos/seed/startup-office/800/600",
        publishedAt: new Date().toISOString(),
        content: "Vertical AI is the next big thing in tech startups. While companies like OpenAI and Anthropic build general-purpose models, a new generation of founders is building specialized applications that apply these models to specific industry problems with remarkable results.",
        category: "business",
    },
    {
        source: { id: "nasa", name: "NASA / JPL" },
        author: "Jet Propulsion Laboratory",
        title: "AI helps discover 50 new exoplanets hidden in old Kepler data",
        description: "Machine learning algorithms developed by NASA's Jet Propulsion Laboratory have identified 50 potential new planets that were missed by human analysis of the Kepler Space Telescope's vast dataset. The AI system uses a deep neural network trained on confirmed planet signals to distinguish genuine transit events from instrument noise. Three of the newly discovered candidates orbit within their star's habitable zone, making them prime targets for follow-up observation with the James Webb Space Telescope. The breakthrough demonstrates how AI can unlock new discoveries from existing scientific data.",
        url: "https://www.nasa.gov/feature/jpl/ai-discovers-exoplanets-kepler-data",
        urlToImage: "https://picsum.photos/seed/space-galaxy/800/600",
        publishedAt: new Date().toISOString(),
        content: "The universe may be even more crowded than we thought. NASA's AI-powered analysis of archival Kepler data has revealed dozens of previously undetected exoplanet candidates. The neural network was trained on the light curves of 30,000 confirmed and rejected planet signals.",
        category: "science",
    },
    {
        source: { id: "fortune", name: "Fortune" },
        author: "Jeremy Kahn",
        title: "The 100 most influential people in AI 2024: Power players reshaping our world",
        description: "From researchers pushing the boundaries of what's possible to CEOs deploying AI at unprecedented scale, these are the people shaping the future of artificial intelligence. The list includes familiar names like Sam Altman and Demis Hassabis alongside lesser-known researchers whose work on alignment and safety could determine whether AI becomes humanity's greatest tool or its biggest risk. This year's selection reflects a shift toward recognizing not just capability builders but also those working on governance and responsible deployment. Notably, several policymakers and ethicists appear for the first time.",
        url: "https://fortune.com/longform/most-influential-people-ai-2024-list",
        urlToImage: "https://picsum.photos/seed/conference/800/600",
        publishedAt: new Date().toISOString(),
        content: "Leadership in AI matters more than ever. As the technology becomes deeply embedded in every sector of the economy, the decisions made by a relatively small group of people will have outsized consequences for billions. This year's list reflects the expanding influence of AI beyond Silicon Valley.",
        category: "ai",
    },
    {
        source: { id: "spectrum", name: "IEEE Spectrum" },
        author: "Evan Ackerman",
        title: "Boston Dynamics retires Atlas, unveils revolutionary electric successor",
        description: "The famous hydraulic Atlas robot has been officially retired after a decade of viral videos and robotics breakthroughs. Its replacement is a fully electric humanoid that is stronger, quieter, and significantly more agile than its predecessor. The new Atlas features a modular design that allows components to be swapped in the field, making it practical for industrial deployment for the first time. Boston Dynamics CEO Robert Playter says the electric Atlas will begin pilot programs in automotive manufacturing plants by mid-2025.",
        url: "https://spectrum.ieee.org/boston-dynamics-electric-atlas-humanoid-robot",
        urlToImage: "https://picsum.photos/seed/robot-arm/800/600",
        publishedAt: new Date().toISOString(),
        content: "Robotics is entering a new era with the retirement of the hydraulic Atlas. The new electric version can perform continuous 360-degree rotations at every joint, giving it a range of motion that surpasses any human. Its battery system provides 4 hours of continuous operation.",
        category: "technology",
    },
    {
        source: { id: "google", name: "Google Blog" },
        author: "Sundar Pichai",
        title: "Google integrates Gemini across entire Workspace suite",
        description: "Google is embedding its most advanced AI model, Gemini, directly into Docs, Gmail, Sheets, and Slides, fundamentally changing how millions of people work every day. The integration goes beyond simple text generation—Gemini can now analyze spreadsheet data, create presentations from rough notes, and draft contextually aware email responses. Early enterprise customers report 25-35% productivity gains in document-heavy workflows. The rollout begins immediately for Google Workspace Business and Enterprise customers, with consumer accounts following in Q2.",
        url: "https://blog.google/products/workspace/gemini-workspace-integration-2024",
        urlToImage: "https://picsum.photos/seed/workspace/800/600",
        publishedAt: new Date().toISOString(),
        content: "Productivity is being re-imagined with Gemini in Workspace. The AI can understand the context of your work across applications—referencing a spreadsheet in one tab while writing an email in another. Sundar Pichai described it as giving every knowledge worker their own AI chief of staff.",
        category: "technology",
    },
    {
        source: { id: "tesla", name: "Tesla AI" },
        author: "Tesla Engineering",
        title: "Tesla FSD v12 rolls out nationwide: End-to-end neural networks drive the car",
        description: "Tesla's Full Self-Driving v12 is now available as a free trial for all US customers, representing the first autonomous driving system powered entirely by end-to-end neural networks without hand-coded rules. The system processes raw camera inputs and outputs steering, braking, and acceleration commands through a single unified model. Early data shows a 5x reduction in driver interventions compared to FSD v11. However, safety advocates caution that the technology still requires active driver supervision and is far from achieving true Level 4 autonomy.",
        url: "https://tesla.com/blog/fsd-v12-nationwide-rollout",
        urlToImage: "https://picsum.photos/seed/autonomous-car/800/600",
        publishedAt: new Date().toISOString(),
        content: "Self-driving cars are closer than ever with FSD v12. Tesla's approach of using a single end-to-end neural network eliminates the thousands of hand-coded rules that previous versions relied on. The car essentially learns to drive by watching millions of hours of human driving footage.",
        category: "ai",
    },
    {
        source: { id: "nature", name: "Nature" },
        author: "Editorial Board",
        title: "AI in drug discovery: Separating breakthrough potential from industry hype",
        description: "While artificial intelligence accelerates lead compound identification by up to 10x, clinical trials remain the major bottleneck in pharmaceutical development, and AI has yet to prove it can meaningfully improve trial success rates. This editorial examines the dozen AI-discovered drugs currently in clinical trials and finds that their success rates are not significantly different from traditionally discovered compounds. However, the cost savings in the preclinical phase are substantial, potentially democratizing drug discovery for rare diseases. The piece calls for more rigorous benchmarking standards in computational biology.",
        url: "https://nature.com/articles/ai-drug-discovery-hype-reality-2024",
        urlToImage: "https://picsum.photos/seed/lab-research/800/600",
        publishedAt: new Date().toISOString(),
        content: "Science takes time, and AI hasn't changed that fundamental reality yet. While machine learning models can screen billions of molecular candidates in hours rather than months, the biological validation process remains stubbornly slow. The dozen AI-discovered drugs in clinical trials are closely watched by the industry.",
        category: "science",
    },
];

function shouldUseMock(): boolean {
    return !API_KEY || API_KEY === "your_api_key_here";
}

export async function getTopHeadlines(category?: string): Promise<Article[]> {
    const targetCategory = category || "technology";

    if (shouldUseMock()) {
        console.warn("Using mock data because API key is missing or invalid.");
        await new Promise(resolve => setTimeout(resolve, 800));

        const relevantCategories = ["technology", "ai", "science", "business"];
        let filtered = mockArticles.filter(a => relevantCategories.includes(a.category || ""));

        if (category && category !== "general") {
            filtered = filtered.filter(a => a.category === category);
        }

        const enriched = filtered.map(enrichArticle);
        return analyzeRelevance(enriched).slice(0, 20);
    }

    const url = new URL(`${BASE_URL}/everything`);
    const query = category === 'ai' ? 'artificial intelligence OR AI' : 'technology OR tech news';

    url.searchParams.append("q", query);
    url.searchParams.append("domains", "techcrunch.com,wired.com,theverge.com,engadget.com,reuters.com,bloomberg.com");
    url.searchParams.append("language", "en");
    url.searchParams.append("sortBy", "publishedAt");
    url.searchParams.append("apiKey", API_KEY!);

    try {
        const res = await fetch(url.toString(), { next: { revalidate: 3600 } });
        if (!res.ok) {
            if (res.status === 401) {
                return analyzeRelevance(mockArticles.map(enrichArticle));
            }
            throw new Error(`Failed to fetch news: ${res.statusText}`);
        }
        const data: NewsResponse = await res.json();
        const cleaned = data.articles
            .filter(a => a.title !== "[Removed]")
            .map(enrichArticle)
            .slice(0, 20);
        return analyzeRelevance(cleaned);
    } catch (error) {
        console.error(error);
        return [];
    }
}

export async function searchNews(query: string): Promise<Article[]> {
    if (shouldUseMock()) {
        console.warn("Using mock data for search because API key is missing.");
        await new Promise(resolve => setTimeout(resolve, 500));
        const results = mockArticles.filter(a =>
            a.title.toLowerCase().includes(query.toLowerCase()) ||
            a.description?.toLowerCase().includes(query.toLowerCase())
        );
        return analyzeRelevance(results.map(enrichArticle));
    }

    const url = new URL(`${BASE_URL}/everything`);
    url.searchParams.append("q", query);
    url.searchParams.append("apiKey", API_KEY!);
    url.searchParams.append("sortBy", "publishedAt");

    try {
        const res = await fetch(url.toString(), { next: { revalidate: 3600 } });
        if (!res.ok) {
            if (res.status === 401) {
                console.warn("API Key unauthorized. Falling back to mock data.");
                return analyzeRelevance(mockArticles.map(enrichArticle));
            }
            throw new Error(`Failed to fetch news: ${res.statusText}`);
        }
        const data: NewsResponse = await res.json();
        return analyzeRelevance(data.articles.map(enrichArticle));
    } catch (error) {
        console.error(error);
        return [];
    }
}

// --- Get a single article by its slug ID ---
export async function getArticleById(id: string): Promise<Article | null> {
    // Fetch all articles and find the one matching the slug
    const articles = await getTopHeadlines();
    const found = articles.find(a => a.id === id);
    if (found) return found;

    // Also search across other categories
    const categories = ["ai", "technology", "science", "business"];
    for (const cat of categories) {
        const catArticles = await getTopHeadlines(cat);
        const catFound = catArticles.find(a => a.id === id);
        if (catFound) return catFound;
    }

    return null;
}
