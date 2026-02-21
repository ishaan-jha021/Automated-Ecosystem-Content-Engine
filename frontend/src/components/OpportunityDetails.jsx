import { useState, useEffect } from 'react';
import axios from 'axios';
import { Send, Pencil, Image as ImageIcon, Loader2, Sparkles } from 'lucide-react';

export default function OpportunityDetails({ opportunity, onUpdate, onPublish }) {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        headline: '',
        caption: '',
        hashtags: ''
    });
    const [isSaving, setIsSaving] = useState(false);
    const [isPublishing, setIsPublishing] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        setFormData({
            headline: opportunity.headline || '',
            caption: opportunity.caption || '',
            hashtags: opportunity.hashtags || ''
        });
        setIsEditing(false); // reset on selection change
    }, [opportunity]);

    const handleSave = async () => {
        try {
            setIsSaving(true);
            const res = await axios.put(`http://localhost:5000/api/opportunities/${opportunity._id}`, formData);
            onUpdate(res.data);
            setIsEditing(false);
        } catch (error) {
            console.error('Failed to save edit', error);
        } finally {
            setIsSaving(false);
        }
    };

    const handlePublishClick = async () => {
        setIsPublishing(true);
        await onPublish(opportunity._id);
        setIsPublishing(false);
    };

    const handleMagicGenerate = async () => {
        try {
            setIsGenerating(true);
            const res = await axios.post(`http://localhost:5000/api/opportunities/${opportunity._id}/generate`);
            // Update local state and parent state
            setFormData({
                headline: res.data.headline || '',
                caption: res.data.caption || '',
                hashtags: res.data.hashtags || ''
            });
            onUpdate(res.data);
        } catch (error) {
            console.error('Failed to regenerate content', error);
            alert('Generation failed. Check console.');
        } finally {
            setIsGenerating(false);
        }
    };

    const isPublished = opportunity.status === 'Published';

    return (
        <div className="bg-white border border-zinc-200 rounded-3xl flex flex-col md:flex-row shadow-sm overflow-hidden">

            {/* LEFT: Image Preview (Nano Banana rendering representation) */}
            <div className="md:w-1/2 bg-zinc-50 border-r border-zinc-100 relative group">
                <div className="absolute top-4 left-4 z-10 bg-white/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-zinc-200 text-xs font-medium flex items-center gap-2 text-zinc-700 shadow-sm">
                    <ImageIcon className="w-3 h-3 text-rose-500" /> Nano Banana Render
                </div>
                <div className="aspect-square flex items-center justify-center p-8 relative overflow-hidden">
                    {opportunity.imageUrl ? (
                        <img
                            src={opportunity.imageUrl}
                            alt="Social Post"
                            className="w-full h-full object-cover rounded-xl shadow-[0_0_40px_rgba(0,0,0,0.5)] ring-1 ring-white/10 transition-transform duration-700 group-hover:scale-[1.02]"
                        />
                    ) : (
                        <div className="w-full h-full bg-zinc-100 rounded-2xl flex items-center justify-center text-zinc-400">
                            <ImageIcon className="w-12 h-12 opacity-50 mb-2" />
                            <span className="text-sm">Image Pending</span>
                        </div>
                    )}
                    {/* Decorative glowing orb behind image for aesthetic */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-rose-500/10 blur-[100px] rounded-full pointer-events-none -z-10" />
                </div>
            </div>

            {/* RIGHT: Editor & Controls */}
            <div className="md:w-1/2 p-6 md:p-8 flex flex-col justify-between bg-white">
                <div>
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-xl font-bold text-zinc-900 tracking-tight">Content Studio</h2>
                        <div className="flex items-center gap-3">
                            {!isPublished && (
                                <button
                                    onClick={handleMagicGenerate}
                                    disabled={isGenerating || isEditing}
                                    className="text-rose-500 hover:text-white hover:bg-rose-500 transition-all flex items-center gap-1.5 text-sm font-semibold bg-rose-50 px-4 py-2 rounded-full border border-rose-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                                    {isGenerating ? 'Generating...' : 'Magic Generate'}
                                </button>
                            )}
                            {!isPublished && (
                                <button
                                    onClick={() => setIsEditing(!isEditing)}
                                    className="text-zinc-500 hover:text-zinc-900 transition-colors flex items-center gap-1.5 text-sm font-medium bg-zinc-100 hover:bg-zinc-200 px-4 py-2 rounded-full"
                                >
                                    <Pencil className="w-3.5 h-3.5" />
                                    {isEditing ? 'Cancel' : 'Edit'}
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <label className="text[10px] uppercase tracking-widest font-bold text-zinc-400 mb-2 block">Headline</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    value={formData.headline}
                                    onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                                    className="w-full bg-white border border-zinc-300 rounded-xl px-4 py-3 text-zinc-900 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 transition-all shadow-sm"
                                />
                            ) : (
                                <p className="text-2xl font-bold text-zinc-900 leading-tight">{opportunity.headline}</p>
                            )}
                        </div>

                        <div>
                            <label className="text-[10px] uppercase tracking-widest font-bold text-zinc-400 mb-2 block">Caption Body</label>
                            {isEditing ? (
                                <textarea
                                    rows="5"
                                    value={formData.caption}
                                    onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                                    className="w-full bg-white border border-zinc-300 rounded-xl px-4 py-3 text-zinc-700 text-sm leading-relaxed focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 transition-all resize-none shadow-sm"
                                />
                            ) : (
                                <div className="text-sm text-zinc-600 whitespace-pre-line leading-relaxed bg-zinc-50 p-5 rounded-2xl border border-zinc-100">
                                    {opportunity.caption}
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="text-[10px] uppercase tracking-widest font-bold text-zinc-400 mb-2 block">Hashtags</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    value={formData.hashtags}
                                    onChange={(e) => setFormData({ ...formData, hashtags: e.target.value })}
                                    className="w-full bg-white border border-zinc-300 rounded-xl px-4 py-3 text-rose-500 text-sm focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 transition-all font-mono shadow-sm"
                                />
                            ) : (
                                <p className="text-sm text-rose-500 font-mono tracking-tight font-medium">{opportunity.hashtags}</p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-zinc-100 flex flex-col gap-3">
                    {isEditing && (
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="w-full py-3.5 px-4 bg-zinc-900 hover:bg-zinc-800 text-white font-medium rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
                        >
                            {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Changes'}
                        </button>
                    )}

                    <button
                        onClick={handlePublishClick}
                        disabled={isPublished || isPublishing || isEditing || isGenerating}
                        className={`w-full py-4 px-4 font-bold rounded-xl flex items-center justify-center gap-2 transition-all
              ${isPublished
                                ? 'bg-emerald-50 text-emerald-600 border border-emerald-200 cursor-not-allowed'
                                : 'bg-rose-500 hover:bg-rose-600 text-white shadow-md shadow-rose-500/20 hover:-translate-y-0.5'
                            }
              ${(isPublishing || isEditing || isGenerating) ? 'opacity-50 cursor-not-allowed transform-none' : ''}
            `}
                    >
                        {isPublishing ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : isPublished ? (
                            <>Published <CheckCircle2 className="w-5 h-5" /></>
                        ) : (
                            <>Publish to All Channels <Send className="w-4 h-4 ml-1" /></>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
