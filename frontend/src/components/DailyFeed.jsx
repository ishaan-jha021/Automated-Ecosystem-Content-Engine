import { formatDistanceToNow } from 'date-fns';
import { ExternalLink, CheckCircle2 } from 'lucide-react';

export default function DailyFeed({ opportunities, selectedId, onSelect }) {
    return (
        <div className="bg-white border border-zinc-200 rounded-3xl overflow-hidden shadow-sm">
            <div className="p-6 border-b border-zinc-100 bg-white">
                <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Top 3 Curated</h2>
            </div>
            <div className="divide-y divide-zinc-100">
                {opportunities.map((opp) => {
                    const isSelected = selectedId === opp._id;
                    const isPublished = opp.status === 'Published';
                    return (
                        <div
                            key={opp._id}
                            onClick={() => onSelect(opp._id)}
                            className={`p-6 cursor-pointer transition-all duration-300 group relative
                ${isSelected ? 'bg-zinc-50/80' : 'hover:bg-zinc-50/50'}
              `}
                        >
                            {isSelected && (
                                <div className="absolute left-0 top-0 bottom-0 w-1 bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.4)]" />
                            )}

                            <div className="flex justify-between items-start mb-3">
                                <span className="text-[10px] uppercase font-bold tracking-widest text-rose-500 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-100">
                                    {opp.source}
                                </span>
                                {isPublished && (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                )}
                            </div>

                            <h3 className={`font-semibold line-clamp-2 leading-snug mb-4 transition-colors ${isSelected ? 'text-zinc-900' : 'text-zinc-600 group-hover:text-zinc-800'}`}>
                                {opp.programName}
                            </h3>

                            <div className="flex items-center justify-between text-xs text-zinc-500 font-medium">
                                <span>Due {opp.deadline ? formatDistanceToNow(new Date(opp.deadline), { addSuffix: true }) : 'TBA'}</span>
                                <a
                                    href={opp.link}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-1.5 hover:text-rose-500 transition-colors bg-white border border-zinc-200 px-2 py-1 rounded-md"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    View Original <ExternalLink className="w-3 h-3" />
                                </a>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
