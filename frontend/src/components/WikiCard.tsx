import { Share2, Heart, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { useLikedArticles } from '../contexts/LikedArticlesContext';

export interface WikiArticle {
    title: string;
    displaytitle: string;
    extract: string;
    pageid: number;
    url: string;
    thumbnail: {
        source: string;
        width: number;
        height: number;
    };
}

interface WikiCardProps {
    article: WikiArticle;
}

export function WikiCard({ article }: WikiCardProps) {
    const [imageLoaded, setImageLoaded] = useState(false);
    const { toggleLike, isLiked } = useLikedArticles();
    const liked = isLiked(article.pageid);

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: article.displaytitle,
                    text: article.extract || '',
                    url: article.url
                });
            } catch (error) {
                console.error('Error sharing:', error);
            }
        } else {
            // Fallback: Copy to clipboard
            await navigator.clipboard.writeText(article.url);
            alert('Link copied to clipboard!');
        }
    };

    return (
        <div
            className="h-[100dvh] w-full flex items-center justify-center snap-start relative"
            onDoubleClick={() => toggleLike(article)}
        >
            <div className="h-full w-full relative">
                {article.thumbnail ? (
                    <div className="absolute inset-0">
                        <img
                            loading="lazy"
                            src={article.thumbnail.source}
                            alt={article.displaytitle}
                            className={`w-full h-full object-cover transition-opacity duration-700 bg-slate-900 ${imageLoaded ? 'opacity-100' : 'opacity-0'
                                }`}
                            onLoad={() => setImageLoaded(true)}
                            onError={(e) => {
                                console.error('Image failed to load:', e);
                                setImageLoaded(true); // Show content even if image fails
                            }}
                        />
                        {!imageLoaded && (
                            <div className="absolute inset-0 bg-slate-900 animate-pulse" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/80" />
                        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
                    </div>
                ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-950" />
                )}

                {/* Content + action rail */}
                <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 p-5 sm:p-6 pb-[calc(env(safe-area-inset-bottom)+2rem)] sm:pb-8">
                    {/* Article text */}
                    <div className="min-w-0 max-w-2xl animate-slide-up">
                        <a
                            href={article.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-start gap-1.5"
                        >
                            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight drop-shadow-lg group-hover:text-white/70 transition-colors">
                                {article.displaytitle}
                            </h2>
                        </a>
                        <p className="text-sm sm:text-base text-white/85 mt-2.5 leading-relaxed drop-shadow-md line-clamp-5 sm:line-clamp-6">
                            {article.extract}
                        </p>
                        <a
                            href={article.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 mt-4 rounded-full border border-white/15 bg-white/10 backdrop-blur-md px-4 py-2 text-sm font-medium text-white hover:bg-white/20 transition-colors"
                        >
                            Read article
                            <ArrowUpRight className="w-4 h-4" />
                        </a>
                    </div>

                    {/* Action rail */}
                    <div className="flex flex-col items-center gap-5 shrink-0 pb-1">
                        <div className="flex flex-col items-center gap-1.5">
                            <button
                                onClick={() => toggleLike(article)}
                                className={`flex items-center justify-center h-12 w-12 rounded-full backdrop-blur-md border transition-all active:scale-90 ${liked
                                    ? 'bg-white border-white hover:bg-white/90'
                                    : 'bg-white/10 border-white/15 hover:bg-white/20'
                                    }`}
                                aria-label={liked ? 'Unlike article' : 'Like article'}
                            >
                                <Heart className={`w-6 h-6 ${liked ? 'fill-slate-900 text-slate-900' : 'text-white'}`} />
                            </button>
                            <span className="text-[11px] font-medium text-white/80 drop-shadow">
                                {liked ? 'Liked' : 'Like'}
                            </span>
                        </div>

                        <div className="flex flex-col items-center gap-1.5">
                            <button
                                onClick={handleShare}
                                className="flex items-center justify-center h-12 w-12 rounded-full bg-white/10 border border-white/15 backdrop-blur-md hover:bg-white/20 transition-all active:scale-90"
                                aria-label="Share article"
                            >
                                <Share2 className="w-5 h-5 text-white" />
                            </button>
                            <span className="text-[11px] font-medium text-white/80 drop-shadow">
                                Share
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
