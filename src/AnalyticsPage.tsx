import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { TbPlayerPlay, TbPointer, TbTrendingUp, TbRadio, TbX } from 'react-icons/tb';
import { mockData } from './data';
import { MiniSparkline, AnimatedLineChart } from './App';

const platformColors: Record<string, string> = {
    Facebook: '#1877F2',
    Instagram: '#E4405F',
    TikTok: '#0a0a0a', // slightly off-black for visibility in dark mode if needed
    X: '#1DA1F2',
    LinkedIn: '#0A66C2'
};

const formatNumber = (num: number) => new Intl.NumberFormat('en-US').format(num);

interface AnalyticsPageProps {
    selectedMonth: string;
    compareMonth: string;
}

export default function AnalyticsPage({ selectedMonth, compareMonth }: AnalyticsPageProps) {
    const [selectedDetail, setSelectedDetail] = useState<string | null>(null);

    const analyticsData = useMemo(() => {
        const dataForMonth = mockData.filter((d) => d.month === selectedMonth);
        const prevMonthData = mockData.filter((d) => d.month === compareMonth);

        const calcTotal = (data: typeof mockData, key: keyof typeof mockData[0]) =>
            data.reduce((acc, curr) => acc + (typeof curr[key] === 'number' ? (curr[key] as number) : 0), 0);

        const currentReach = calcTotal(dataForMonth, 'reach');
        const prevReach = calcTotal(prevMonthData, 'reach') || 1;

        const currentPosts = calcTotal(dataForMonth, 'postsPublished');
        const prevPosts = calcTotal(prevMonthData, 'postsPublished') || 1;

        const currentLinkClicks = calcTotal(dataForMonth, 'linkClicks');
        const prevLinkClicks = calcTotal(prevMonthData, 'linkClicks') || 1;

        const currentVideoViews = calcTotal(dataForMonth, 'videoViews');
        const prevVideoViews = calcTotal(prevMonthData, 'videoViews') || 1;

        return {
            reach: { val: currentReach, trend: ((currentReach - prevReach) / prevReach) * 100 },
            posts: { val: currentPosts, trend: ((currentPosts - prevPosts) / prevPosts) * 100 },
            linkClicks: { val: currentLinkClicks, trend: ((currentLinkClicks - prevLinkClicks) / prevLinkClicks) * 100 },
            videoViews: { val: currentVideoViews, trend: ((currentVideoViews - prevVideoViews) / prevVideoViews) * 100 },
        };
    }, [selectedMonth, compareMonth]);

    const platformData = useMemo(() => {
        return mockData.filter(d => d.month === selectedMonth).sort((a, b) => b.videoViews - a.videoViews);
    }, [selectedMonth]);

    const engagementEfficiency = useMemo(() => {
        return platformData.map(p => ({
            platform: p.platform,
            efficiency: p.postsPublished > 0 ? Math.round(p.engagements / p.postsPublished) : 0
        })).sort((a, b) => b.efficiency - a.efficiency);
    }, [platformData]);

    const maxVideoViews = Math.max(...platformData.map(p => p.videoViews), 1);
    const maxEfficiency = Math.max(...engagementEfficiency.map(p => p.efficiency), 1);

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
                        Back to Analytics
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
                                <div style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--text-primary)' }}>{formatNumber(Math.round(historicalData.reduce((a, b) => a + b, 0) / historicalData.length * 1000))}</div>
                            </div>
                            <div style={{ width: 1, backgroundColor: 'var(--border-subtle)' }}></div>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: 8 }}>Period High</div>
                                <div style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--text-primary)' }}>{formatNumber(Math.round(Math.max(...historicalData) * 1000))}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        );
    }

    return (
        <div style={{ paddingBottom: 'var(--space-12)' }}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                className="kpi-grid"
            >
                {[
                    { id: 'reach', label: 'Total Reach', val: analyticsData.reach.val, trend: analyticsData.reach.trend, icon: TbRadio, color: 'text-[color:var(--accent-cool)]', bg: 'bg-[color:rgba(76,223,255,0.1)]' },
                    { id: 'posts', label: 'Posts Published', val: analyticsData.posts.val, trend: analyticsData.posts.trend, icon: TbTrendingUp, color: 'text-[color:var(--accent)]', bg: 'bg-[color:rgba(255,107,107,0.1)]' },
                    { id: 'linkClicks', label: 'Link Clicks', val: analyticsData.linkClicks.val, trend: analyticsData.linkClicks.trend, icon: TbPointer, color: 'text-[color:var(--text-primary)]', bg: 'bg-[color:var(--bg-surface-2)]' },
                    { id: 'videoViews', label: 'Video Views', val: analyticsData.videoViews.val, trend: analyticsData.videoViews.trend, icon: TbPlayerPlay, color: 'text-[color:var(--accent)]', bg: 'bg-[color:rgba(255,107,107,0.1)]' },
                ].map((card, index) => {
                    const isPositive = card.trend >= 0;
                    return (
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
                                <div className={`kpi-trend ${isPositive ? 'trend-up' : 'trend-down'}`} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <span>{isPositive ? '+' : '-'}{Math.abs(card.trend).toFixed(1)}% vs {compareMonth}</span>
                                </div>
                                <MiniSparkline trend={card.trend} color={isPositive ? 'var(--accent-cool)' : 'var(--accent)'} />
                            </div>
                        </motion.div>
                    );
                })}
            </motion.div>

            <div className="charts-grid" style={{ marginTop: 'var(--space-8)' }}>
                <motion.div
                    className="chart-card cursor-pointer"
                    onClick={() => setSelectedDetail("Video Views Breakdown")}
                    style={{ display: 'flex', flexDirection: 'column' }}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.2, type: "spring", bounce: 0.4 }}
                >
                    <div className="chart-title">Video Views Breakdown</div>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-around', gap: 'var(--space-4)' }}>
                        {platformData.map((row) => {
                            const widthPercent = (row.videoViews / maxVideoViews) * 100;
                            return (
                                <div key={row.platform}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.9rem' }}>
                                        <span style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: platformColors[row.platform] || 'var(--accent)' }} />
                                            {row.platform}
                                        </span>
                                        <span style={{ color: 'var(--text-secondary)' }}>{formatNumber(row.videoViews)} Views</span>
                                    </div>
                                    <div style={{ width: '100%', height: 12, backgroundColor: 'var(--bg-primary)', borderRadius: 6, overflow: 'hidden' }}>
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${widthPercent}%` }}
                                            transition={{ duration: 1, ease: "easeOut" }}
                                            style={{ height: '100%', backgroundColor: platformColors[row.platform] || 'var(--accent)', borderRadius: 6 }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </motion.div>

                <motion.div
                    className="chart-card !cursor-pointer"
                    onClick={() => setSelectedDetail("Engagement Efficiency")}
                    style={{ display: 'flex', flexDirection: 'column' }}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.3, type: "spring", bounce: 0.4 }}
                >
                    <div className="chart-title">Engagement Efficiency (Engagements per Post)</div>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-around', gap: 'var(--space-4)' }}>
                        {engagementEfficiency.map((row) => {
                            const widthPercent = (row.efficiency / maxEfficiency) * 100;
                            return (
                                <div key={row.platform}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.9rem' }}>
                                        <span style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: platformColors[row.platform] || 'var(--accent)' }} />
                                            {row.platform}
                                        </span>
                                        <span style={{ color: 'var(--text-secondary)' }}>{formatNumber(row.efficiency)} Avg</span>
                                    </div>
                                    <div style={{ width: '100%', height: 12, backgroundColor: 'var(--bg-primary)', borderRadius: 6, overflow: 'hidden' }}>
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${widthPercent}%` }}
                                            transition={{ duration: 1, ease: "easeOut" }}
                                            style={{ height: '100%', backgroundColor: platformColors[row.platform] || 'var(--accent)', borderRadius: 6 }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </motion.div>
            </div>

            <motion.div
                className="table-container"
                style={{ marginTop: 'var(--space-8)' }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
            >
                <div className="table-header">
                    <div className="table-title">Performance Depth ({selectedMonth})</div>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table>
                        <thead>
                            <tr>
                                <th>Platform</th>
                                <th>Posts</th>
                                <th>Reach</th>
                                <th>Engagements</th>
                                <th>Link Clicks</th>
                                <th>Video Views</th>
                            </tr>
                        </thead>
                        <tbody>
                            {platformData.map((row) => (
                                <tr key={row.platform}>
                                    <td style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: platformColors[row.platform] || 'var(--accent)' }} />
                                        {row.platform}
                                    </td>
                                    <td>{formatNumber(row.postsPublished)}</td>
                                    <td>{formatNumber(row.reach)}</td>
                                    <td>{formatNumber(row.engagements)}</td>
                                    <td>{formatNumber(row.linkClicks)}</td>
                                    <td>{formatNumber(row.videoViews)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
}
