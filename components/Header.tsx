import Link from "next/link";

export function Header() {
    return (
        <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-[#050511]/80 backdrop-blur-md supports-[backdrop-filter]:bg-[#050511]/60">
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
                <Link href="/" className="flex items-center gap-3 group">
                    <div className="relative flex h-9 w-9 items-center justify-center overflow-hidden transition-all duration-300 group-hover:drop-shadow-[0_0_10px_rgba(59,130,246,0.5)] group-hover:scale-110">
                        <img
                            src="/logo.png"
                            alt="Synotix News Logo"
                            className="h-full w-full object-contain"
                        />
                    </div>
                    <span className="text-xl font-bold tracking-tight text-foreground">
                        Synotix<span className="text-primary">News</span>
                    </span>
                </Link>
                <nav className="hidden md:flex items-center gap-1">
                    {/* Simplified nav for focused experience */}
                    <Link
                        href="/"
                        className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors hover:bg-white/5 rounded-full"
                    >
                        Home
                    </Link>
                    <Link
                        href="/?category=technology"
                        className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors hover:bg-white/5 rounded-full"
                    >
                        Technology
                    </Link>
                    <Link
                        href="/?category=ai"
                        className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors hover:bg-white/5 rounded-full"
                    >
                        AI
                    </Link>
                </nav>
            </div>
        </header>
    );
}
