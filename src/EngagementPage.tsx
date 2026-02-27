import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { TbHeart, TbMessageCircle, TbShare, TbBookmark, TbChartBar, TbX } from 'react-icons/tb';
import { mockData } from './data';
import { MiniSparkline, AnimatedLineChart } from './App';

interface EngagementPageProps {
    selectedMonth: string;
}

export default function EngagementPage({ selectedMonth }: EngagementPageProps) {
    const [selectedDetail, setSelectedDetail] = useState<string | null>(null);

    const engagementData = useMemo(() => {
        const monthData = mockData.filter(d => d.month === selectedMonth);

        const totals = {
            likes: 0,
            comments: 0,
            shares: 0,
            saves: 0,
            totalEngagements: 0,
            videoViews: 0,
            videoViewsBreakdown: { shortForm: 0, feed: 0, live: 0 }
        };

        const platformBreakdown = monthData.map(platform => {
            const platformInteractions = platform.interactions || { likes: 0, comments: 0, shares: 0, saves: 0 };

            totals.likes += platformInteractions.likes || 0;
            totals.comments += platformInteractions.comments || 0;
            totals.shares += platformInteractions.shares || 0;
            totals.saves += platformInteractions.saves || 0;
            totals.totalEngagements += platform.engagements;

            const vv = platform.videoViewsBreakdown || { shortForm: 0, feed: 0, live: 0 };
            totals.videoViews += platform.videoViews || 0;
            totals.videoViewsBreakdown.shortForm += vv.shortForm;
            totals.videoViewsBreakdown.feed += vv.feed;
            totals.videoViewsBreakdown.live += vv.live;

            return {
                platform: platform.platform,
                ...platformInteractions,
                total: platform.engagements
            };
        }).sort((a, b) => b.total - a.total);

        // Calculate interaction type percentages for the donut/bar charts
        const percentages = {
            likes: totals.totalEngagements ? Math.round((totals.likes / totals.totalEngagements) * 100) : 0,
            comments: totals.totalEngagements ? Math.round((totals.comments / totals.totalEngagements) * 100) : 0,
            shares: totals.totalEngagements ? Math.round((totals.shares / totals.totalEngagements) * 100) : 0,
            saves: totals.totalEngagements ? Math.round((totals.saves / totals.totalEngagements) * 100) : 0,
        };

        const commentsFeed = monthData.flatMap(p =>
            (p.recentComments || []).map((c: string) => ({ platform: p.platform, text: c }))
        );

        return { totals, platformBreakdown, percentages, commentsFeed };
    }, [selectedMonth]);

    const formatNumber = (num: number) => new Intl.NumberFormat('en-US').format(num);

    const platformColors: Record<string, string> = {
        Facebook: '#1877F2',
        Instagram: '#E4405F',
        TikTok: '#000000',
        X: '#1DA1F2',
        LinkedIn: '#0A66C2'
    };

    if (selectedDetail) {
        // Generic historical dummy data
        const historicalData = [12, 19, 15, 25, 22, 30, 28, 35, 32, 45, 42, 50].map(v => v * (Math.random() * 0.5 + 0.8));
        return (
            <motion.div
                key="detailView"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                style={{ paddingBottom: 'var(--space-12)' }}
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <motion.button
                        whileHover={{ x: -4 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedDetail(null)}
                        style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', alignSelf: 'flex-start', padding: '8px 0', fontSize: '1rem', fontWeight: 500 }}
                    >
                        <TbX size={20} />
                        Back to Engagement
                    </motion.button>

                    <div className="chart-card" style={{ padding: 40 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                            <h2 style={{ fontSize: '1.8rem', fontWeight: 600 }}>{selectedDetail} (Detailed View)</h2>
                        </div>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: 32, fontSize: '1.1rem' }}>
                            Historic aggregated multi-channel data for {selectedDetail.toLowerCase()} metrics over the last 6 months.
                        </p>
                        <div style={{ padding: '24px 0', backgroundColor: 'var(--bg-primary)', borderRadius: 16, marginBottom: 32 }}>
                            <AnimatedLineChart data={historicalData} height={400} strokeColor="var(--accent-cool)" />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-around', borderTop: '1px solid var(--border-subtle)', paddingTop: 32, paddingBottom: 8 }}>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: 8 }}>Period Average</div>
                                <div style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--text-primary)' }}>{new Intl.NumberFormat('en-US').format(Math.round(historicalData.reduce((a, b) => a + b, 0) / historicalData.length * 1000))}</div>
                            </div>
                            <div style={{ width: 1, backgroundColor: 'var(--border-subtle)' }}></div>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: 8 }}>Period High</div>
                                <div style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--text-primary)' }}>{new Intl.NumberFormat('en-US').format(Math.round(Math.max(...historicalData) * 1000))}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        );
    }

    return (
        <div style={{ paddingBottom: 'var(--space-12)' }}>
            {/* KPI Summary Row */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                className="kpi-grid"
            >
                {[
                    { id: 'likes', label: 'Total Likes', val: engagementData.totals.likes, icon: TbHeart, color: 'text-rose-500', bg: 'bg-rose-500/10' },
                    { id: 'comments', label: 'Total Comments', val: engagementData.totals.comments, icon: TbMessageCircle, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
                    { id: 'shares', label: 'Total Shares', val: engagementData.totals.shares, icon: TbShare, color: 'text-[color:var(--accent)]', bg: 'bg-[color:rgba(255,107,107,0.1)]' },
                    { id: 'saves', label: 'Total Saves', val: engagementData.totals.saves, icon: TbBookmark, color: 'text-[color:var(--text-primary)]', bg: 'bg-[color:var(--bg-surface-2)]' },
                ].map((card, index) => (
                    <motion.div
                        key={card.id}
                        className="kpi-card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1, ease: [0.25, 0.1, 0.25, 1] }}
                        whileHover={{ y: -2, scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedDetail(card.label)}
                        style={{ cursor: 'pointer' }}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-xl ${card.bg} ${card.color} flex items-center justify-center`}>
                                    <card.icon size={20} strokeWidth={1.5} />
                                </div>
                                <span className="font-semibold text-[0.95rem] text-[var(--text-secondary)]">{card.label}</span>
                            </div>
                        </div>
                        <div className="kpi-value mb-1">{formatNumber(card.val)}</div>
                        <div className="flex justify-between items-end mt-auto">
                            <div className="kpi-trend trend-up">
                                {engagementData.percentages[card.id as keyof typeof engagementData.percentages]}% of total engagement
                            </div>
                            <MiniSparkline trend={1} color="var(--accent-cool)" />
                        </div>
                    </motion.div>
                ))}
            </motion.div>

            <div className="charts-grid" style={{ marginTop: 'var(--space-8)' }}>
                {/* Interaction Distribution Chart */}
                <motion.div
                    className="chart-card cursor-pointer"
                    onClick={() => setSelectedDetail("Interaction Breakdown")}
                    style={{ gridColumn: 'span 12' }}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.2, type: "spring", bounce: 0.4 }}
                >
                    <div className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                        <TbChartBar size={20} />
                        Interaction Breakdown
                    </div>

                    <div className="flex flex-col h-full justify-around mt-4">
                        {engagementData.platformBreakdown.map(platformRow => {
                            // Calculate internal safe widths for the stacked bar
                            const lPct = platformRow.total ? (platformRow.likes / platformRow.total) * 100 : 0;
                            const cPct = platformRow.total ? (platformRow.comments / platformRow.total) * 100 : 0;
                            const sPct = platformRow.total ? (platformRow.shares / platformRow.total) * 100 : 0;
                            const svPct = platformRow.total ? (platformRow.saves / platformRow.total) * 100 : 0;

                            return (
                                <div key={platformRow.platform} style={{ marginBottom: 'var(--space-4)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-2)', fontSize: '0.9rem', fontWeight: 500 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                            <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: platformColors[platformRow.platform] || 'var(--accent)' }} />
                                            {platformRow.platform}
                                        </div>
                                        <div style={{ color: 'var(--text-secondary)' }}>{formatNumber(platformRow.total)} Total Engagements</div>
                                    </div>

                                    {/* Stacked Bar container */}
                                    <div style={{
                                        width: '100%',
                                        height: 24,
                                        backgroundColor: 'var(--bg-primary)',
                                        borderRadius: 12,
                                        overflow: 'hidden',
                                        display: 'flex',
                                        gap: 2 // Tiny gap between stacks
                                    }}>
                                        <motion.div initial={{ width: 0 }} animate={{ width: `${lPct}%` }} transition={{ duration: 1, ease: 'easeOut' }} style={{ height: '100%', backgroundColor: '#ff2d55' }} title={`Likes: ${lPct.toFixed(1)}%`} />
                                        <motion.div initial={{ width: 0 }} animate={{ width: `${cPct}%` }} transition={{ duration: 1, ease: 'easeOut' }} style={{ height: '100%', backgroundColor: '#5856d6' }} title={`Comments: ${cPct.toFixed(1)}%`} />
                                        <motion.div initial={{ width: 0 }} animate={{ width: `${sPct}%` }} transition={{ duration: 1, ease: 'easeOut' }} style={{ height: '100%', backgroundColor: 'var(--accent-cool)' }} title={`Shares: ${sPct.toFixed(1)}%`} />
                                        <motion.div initial={{ width: 0 }} animate={{ width: `${svPct}%` }} transition={{ duration: 1, ease: 'easeOut' }} style={{ height: '100%', backgroundColor: '#ff9500' }} title={`Saves: ${svPct.toFixed(1)}%`} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-6)', marginTop: 'var(--space-4)', borderTop: '1px solid var(--border-subtle)', paddingTop: 'var(--space-6)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            <div style={{ width: 12, height: 12, borderRadius: 2, backgroundColor: '#ff2d55' }} /> Likes
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            <div style={{ width: 12, height: 12, borderRadius: 2, backgroundColor: '#5856d6' }} /> Comments
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            <div style={{ width: 12, height: 12, borderRadius: 2, backgroundColor: 'var(--accent-cool)' }} /> Shares
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            <div style={{ width: 12, height: 12, borderRadius: 2, backgroundColor: '#ff9500' }} /> Saves
                        </div>
                    </div>

                </motion.div>

                {/* Video Format Performance Chart */}
                <motion.div
                    className="chart-card cursor-pointer"
                    onClick={() => setSelectedDetail("Video Format Stats")}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.3, type: "spring", bounce: 0.4 }}
                >
                    <div className="chart-title">Video Views (Format Breakdown)</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', marginTop: 'var(--space-6)' }}>
                        {[
                            { label: 'Short Form', val: engagementData.totals.videoViewsBreakdown.shortForm, color: '#000000' },
                            { label: 'Feed Video', val: engagementData.totals.videoViewsBreakdown.feed, color: '#1877F2' },
                            { label: 'Live Video', val: engagementData.totals.videoViewsBreakdown.live, color: '#E4405F' },
                        ].map((row) => {
                            const pct = engagementData.totals.videoViews ? (row.val / engagementData.totals.videoViews) * 100 : 0;
                            return (
                                <div key={row.label}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-2)', fontSize: '0.9rem' }}>
                                        <span style={{ fontWeight: 500 }}>{row.label}</span>
                                        <span style={{ color: 'var(--text-secondary)' }}>{pct.toFixed(1)}%</span>
                                    </div>
                                    <div style={{ width: '100%', height: 12, backgroundColor: 'var(--bg-primary)', borderRadius: 6, overflow: 'hidden' }}>
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${pct}%` }}
                                            transition={{ duration: 1, ease: 'easeOut' }}
                                            style={{ height: '100%', backgroundColor: row.color, borderRadius: 6 }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </motion.div>
            </div>

            {/* Recent Mention Feed */}
            <motion.div
                className="chart-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                style={{ marginTop: 32 }}
            >
                <div className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-6)' }}>
                    <TbMessageCircle size={20} />
                    Recent Comments Matrix
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
                    {engagementData.commentsFeed.slice(0, 6).map((comment, i) => (
                        <div key={i} style={{ display: 'flex', gap: 16, padding: '16px', backgroundColor: 'var(--bg-primary)', borderRadius: 12 }}>
                            <div style={{ width: 36, height: 36, borderRadius: '50%', backgroundColor: platformColors[comment.platform] || 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 600, flexShrink: 0 }}>
                                {comment.platform[0]}
                            </div>
                            <div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 4 }}>from {comment.platform}</div>
                                <div style={{ fontSize: '0.95rem', lineHeight: 1.4 }}>"{comment.text}"</div>
                            </div>
                        </div>
                    ))}
                </div>
            </motion.div>
        </div>
    );
}
