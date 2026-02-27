import { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { TbLayoutDashboard, TbChartBar, TbUsers, TbMessage, TbSettings, TbTrendingUp, TbTrendingDown, TbBell, TbSearch, TbMoodSmile, TbMoodEmpty, TbMoodSad, TbX, TbChevronDown, TbBolt, TbEye, TbPointer, TbActivity } from 'react-icons/tb';
import { AreaChart, Area, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { mockData } from './data';
import AnalyticsPage from './AnalyticsPage';
import AudiencePage from './AudiencePage';
import EngagementPage from './EngagementPage';
import SettingsPage from './SettingsPage';
import './index.css';

const SIDEBAR_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: TbLayoutDashboard },
    { id: 'analytics', label: 'Analytics', icon: TbChartBar },
    { id: 'audience', label: 'Audience', icon: TbUsers },
    { id: 'engagement', label: 'Engagement', icon: TbMessage },
    { id: 'settings', label: 'Settings', icon: TbSettings },
];

const METRICS_CARDS = [
    { id: 'followers', label: 'Total Followers', icon: TbUsers, color: 'text-[color:var(--accent-cool)]', bg: 'bg-[color:rgba(76,223,255,0.1)]' },
    { id: 'engagements', label: 'Engagements', icon: TbActivity, color: 'text-[color:var(--accent-cool)]', bg: 'bg-[color:rgba(76,223,255,0.1)]' },
    { id: 'impressions', label: 'Impressions', icon: TbEye, color: 'text-[color:var(--text-primary)]', bg: 'bg-[color:var(--bg-surface-2)]' },
    { id: 'clicks', label: 'Total Clicks', icon: TbPointer, color: 'text-[color:var(--accent)]', bg: 'bg-[color:rgba(255,107,107,0.1)]' },
];

function BoxLogo() {
    const meshRef = useRef<any>(null);
    useFrame((_state, delta) => {
        if (meshRef.current) {
            meshRef.current.rotation.x += delta * 0.5;
            meshRef.current.rotation.y += delta * 0.6;
        }
    });
    return (
        <mesh ref={meshRef}>
            <boxGeometry args={[2.5, 2.5, 2.5]} />
            <meshStandardMaterial color="#FF6B6B" roughness={0.2} metalness={0.8} />
        </mesh>
    );
}

export const MiniSparkline = ({ trend, color }: { trend: number, color: string }) => {
    const points = trend >= 0
        ? [0, 4, 2, 6, 4, 8, 10]
        : [10, 8, 9, 5, 6, 2, 0];
    const path = `M 0 ${10 - points[0]} L 4 ${10 - points[1]} L 8 ${10 - points[2]} L 12 ${10 - points[3]} L 16 ${10 - points[4]} L 20 ${10 - points[5]} L 24 ${10 - points[6]}`;
    return (
        <svg width="48" height="20" viewBox="0 0 24 10" style={{ overflow: 'visible' }}>
            <motion.path
                d={path}
                fill="none"
                stroke={color}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1 }}
            />
        </svg>
    );
};

// Reusable custom SVG Line Chart with Framer Motion
export const AnimatedLineChart = ({ data, height = 300, strokeColor = "var(--accent-cool)" }: { data: number[]; height?: number; strokeColor?: string; }) => {
    if (data.length === 0) return null;
    const formattedData = data.map((val, i) => ({ index: i, value: val }));
    return (
        <div style={{ width: '100%', height }}>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={formattedData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={strokeColor} stopOpacity={0.4} />
                            <stop offset="95%" stopColor={strokeColor} stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <Tooltip
                        cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 }}
                        contentStyle={{ backgroundColor: 'var(--bg-surface-2)', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}
                        itemStyle={{ color: 'var(--text-primary)' }}
                        formatter={(value) => new Intl.NumberFormat('en-US').format(Number(value))}
                        labelFormatter={() => ''}
                    />
                    <Area type="monotone" dataKey="value" stroke={strokeColor} strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" activeDot={{ r: 6, strokeWidth: 0, fill: strokeColor }} />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};

// Reusable Donut Chart for Sentiment
const SentimentDonut = ({ positive, neutral, negative }: { positive: number, neutral: number, negative: number }) => {
    const size = 200;
    const strokeWidth = 24;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;

    const total = positive + neutral + negative;

    const pPos = positive / total;
    const pNeu = neutral / total;
    const pNeg = negative / total;

    const strokePos = pPos * circumference;
    const strokeNeu = pNeu * circumference;
    const strokeNeg = pNeg * circumference;

    const offsetNeu = -strokePos;
    const offsetNeg = offsetNeu - strokeNeu;

    return (
        <div style={{ position: 'relative', width: size, height: size, margin: '0 auto' }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--border-subtle)" strokeWidth={strokeWidth} />
                {/* Positive */}
                <motion.circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="var(--accent-cool)"
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${strokePos} ${circumference}`}
                    strokeLinecap="round"
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    initial={{ strokeDasharray: `0 ${circumference}` }}
                    animate={{ strokeDasharray: `${strokePos} ${circumference}` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                />
                {/* Neutral */}
                <motion.circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="var(--text-muted)"
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${strokeNeu} ${circumference}`}
                    strokeDashoffset={offsetNeu}
                    strokeLinecap="round"
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    initial={{ strokeDashoffset: 0, opacity: 0 }}
                    animate={{ strokeDashoffset: offsetNeu, opacity: 1 }}
                    transition={{ duration: 1, delay: 0.2, ease: 'easeOut' }}
                />
                {/* Negative */}
                <motion.circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${strokeNeg} ${circumference}`}
                    strokeDashoffset={offsetNeg}
                    strokeLinecap="round"
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    initial={{ strokeDashoffset: 0, opacity: 0 }}
                    animate={{ strokeDashoffset: offsetNeg, opacity: 1 }}
                    transition={{ duration: 1, delay: 0.4, ease: 'easeOut' }}
                />
            </svg>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                <TbMoodSmile size={32} color="var(--accent-cool)" />
                <span style={{ fontWeight: 600, fontSize: '1.2rem', marginTop: 4 }}>{Math.round(pPos * 100)}%</span>
            </div>
        </div>
    );
};

export default function App() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [selectedMonth, setSelectedMonth] = useState('2026-01');
    const [compareMonth, setCompareMonth] = useState('2025-12');
    const [selectedMetricDetail, setSelectedMetricDetail] = useState<string | null>(null);
    const [selectedNetworkDetail, setSelectedNetworkDetail] = useState<string | null>(null);


    // Compute metrics for the selected and compare month
    const metricsForMonth = useMemo(() => {
        const dataForMonth = mockData.filter((d) => d.month === selectedMonth);
        const prevMonthData = mockData.filter((d) => d.month === compareMonth);

        const calcTotal = (data: typeof mockData, key: keyof typeof mockData[0]) =>
            data.reduce((acc, curr) => acc + (typeof curr[key] === 'number' ? (curr[key] as number) : 0), 0);

        const currentFollws = calcTotal(dataForMonth, 'followersEnd');
        const prevFollws = calcTotal(prevMonthData, 'followersEnd') || 1;

        const currentEngagements = calcTotal(dataForMonth, 'engagements');
        const prevEngagements = calcTotal(prevMonthData, 'engagements') || 1;

        const currentImpressions = calcTotal(dataForMonth, 'impressions');
        const prevImpressions = calcTotal(prevMonthData, 'impressions') || 1;

        const currentClicks = calcTotal(dataForMonth, 'clicksAll');
        const prevClicks = calcTotal(prevMonthData, 'clicksAll') || 1;

        return {
            followers: { val: currentFollws, trend: ((currentFollws - prevFollws) / prevFollws) * 100 },
            engagements: { val: currentEngagements, trend: ((currentEngagements - prevEngagements) / prevEngagements) * 100 },
            impressions: { val: currentImpressions, trend: ((currentImpressions - prevImpressions) / prevImpressions) * 100 },
            clicks: { val: currentClicks, trend: ((currentClicks - prevClicks) / prevClicks) * 100 },
        };
    }, [selectedMonth, compareMonth]);

    // Extract historical data based on selected metric
    const historicalMetricData = useMemo(() => {
        const metricMap: Record<string, string> = {
            followers: 'followersEnd',
            engagements: 'engagements',
            impressions: 'impressions',
            clicks: 'clicksAll'
        };

        const metricKey = selectedMetricDetail ? metricMap[selectedMetricDetail] : 'engagements';

        const months = Array.from(new Set(mockData.map(d => d.month))).sort();
        return months.map(m => {
            const msData = mockData.filter(d => d.month === m);
            return msData.reduce((acc, curr) => acc + (typeof curr[metricKey as keyof typeof curr] === 'number' ? curr[metricKey as keyof typeof curr] as number : 0), 0);
        });
    }, [selectedMetricDetail]);


    const tableData = useMemo(() => {
        return mockData.filter(d => d.month === selectedMonth);
    }, [selectedMonth]);

    const platformColors: Record<string, string> = {
        Facebook: '#1877F2',
        Instagram: '#E4405F',
        TikTok: '#000000',
        X: '#1DA1F2',
        LinkedIn: '#0A66C2'
    };

    const formatNumber = (num: number) => new Intl.NumberFormat('en-US').format(num);

    const currentTotalEngagements = metricsForMonth.engagements.val;
    const sentiment = {
        positive: (currentTotalEngagements % 40) + 50,
        neutral: (currentTotalEngagements % 20) + 10,
        negative: (currentTotalEngagements % 10) + 5
    };

    const monthsList = ["2026-01", "2025-12", "2025-11", "2025-10", "2025-09", "2025-08"];

    // Render content based on active tab
    const renderContent = () => {
        if (activeTab === 'dashboard') {
            if (selectedNetworkDetail) {
                const networkData = tableData.find(d => d.platform === selectedNetworkDetail);
                if (networkData) {
                    return (
                        <motion.div
                            key="networkDetail"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                            className="detail-view-container"
                            style={{ paddingBottom: 40 }}
                        >
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                                <motion.button
                                    whileHover={{ x: -4 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => setSelectedNetworkDetail(null)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 8,
                                        background: 'none',
                                        border: 'none',
                                        color: 'var(--accent)',
                                        cursor: 'pointer',
                                        alignSelf: 'flex-start',
                                        padding: '8px 0',
                                        fontSize: '1rem',
                                        fontWeight: 500
                                    }}
                                >
                                    <TbX size={20} />
                                    Back to Overview
                                </motion.button>

                                <div className="chart-card" style={{ padding: 40 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                                        <div style={{ width: 16, height: 16, borderRadius: '50%', backgroundColor: platformColors[networkData.platform] }} />
                                        <h2 style={{ fontSize: '1.8rem', fontWeight: 600 }}>
                                            {networkData.platform} Post Formats Breakdown
                                        </h2>
                                    </div>
                                    <p style={{ color: 'var(--text-secondary)', marginBottom: 32, fontSize: '1.1rem' }}>
                                        Detailed breakdown of post types and their engagement performance for {selectedMonth}.
                                    </p>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
                                        {networkData.postTypes?.map((pt: any) => (
                                            <motion.div
                                                key={pt.type}
                                                whileHover={{ y: -4, boxShadow: '0 8px 24px rgba(0,0,0,0.06)' }}
                                                style={{ padding: 24, borderRadius: 12, backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', transition: 'box-shadow 0.2s ease' }}
                                            >
                                                <div style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 16, color: 'var(--text-primary)' }}>{pt.type}</div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.9rem' }}>
                                                    <span style={{ color: 'var(--text-secondary)' }}>Posts Published</span>
                                                    <span style={{ fontWeight: 500 }}>{pt.posts}</span>
                                                </div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.9rem' }}>
                                                    <span style={{ color: 'var(--text-secondary)' }}>Impressions</span>
                                                    <span style={{ fontWeight: 500 }}>{formatNumber(pt.impressions)}</span>
                                                </div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                                    <span style={{ color: 'var(--text-secondary)' }}>Engagements</span>
                                                    <span style={{ fontWeight: 500 }}>{formatNumber(pt.engagements)}</span>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    );
                }
            }

            if (selectedMetricDetail) {
                return (
                    <motion.div
                        key="metricDetail"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                        className="detail-view-container"
                        style={{ paddingBottom: 40 }}
                    >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                            <motion.button
                                whileHover={{ x: -4 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setSelectedMetricDetail(null)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    background: 'none',
                                    border: 'none',
                                    color: 'var(--accent)',
                                    cursor: 'pointer',
                                    alignSelf: 'flex-start',
                                    padding: '8px 0',
                                    fontSize: '1rem',
                                    fontWeight: 500
                                }}
                            >
                                <TbX size={20} />
                                Back to Overview
                            </motion.button>

                            <div className="chart-card" style={{ padding: 40 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                                    <h2 style={{ fontSize: '1.8rem', fontWeight: 600 }}>
                                        {METRICS_CARDS.find(m => m.id === selectedMetricDetail)?.label} Detailed View
                                    </h2>
                                </div>

                                <p style={{ color: 'var(--text-secondary)', marginBottom: 32, fontSize: '1.1rem' }}>
                                    Historic aggregated data for {METRICS_CARDS.find(m => m.id === selectedMetricDetail)?.label.toLowerCase()} across all channels (Aug 2025 - Jan 2026).
                                </p>

                                <div style={{ padding: '24px 0', backgroundColor: 'var(--bg-primary)', borderRadius: 16, marginBottom: 32 }}>
                                    <AnimatedLineChart data={historicalMetricData} height={400} strokeColor={
                                        selectedMetricDetail === 'engagements' ? 'var(--accent-cool)' :
                                            selectedMetricDetail === 'followers' ? '#0071e3' :
                                                selectedMetricDetail === 'impressions' ? '#E4405F' : '#ff9500'
                                    } />
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-around', borderTop: '1px solid var(--border-subtle)', paddingTop: 32, paddingBottom: 8 }}>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: 8 }}>Period Average</div>
                                        <div style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                                            {formatNumber(Math.round(historicalMetricData.reduce((a, b) => a + b, 0) / historicalMetricData.length))}
                                        </div>
                                    </div>
                                    <div style={{ width: 1, backgroundColor: 'var(--border-subtle)' }}></div>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: 8 }}>Period High</div>
                                        <div style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                                            {formatNumber(Math.max(...historicalMetricData))}
                                        </div>
                                    </div>
                                    <div style={{ width: 1, backgroundColor: 'var(--border-subtle)' }}></div>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: 8 }}>Period Low</div>
                                        <div style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                                            {formatNumber(Math.min(...historicalMetricData))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                );
            }

            return (
                <motion.div
                    key="dashboardOverview"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                >
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                        className="kpi-grid"
                    >
                        {METRICS_CARDS.map((card, index) => {
                            const data = metricsForMonth[card.id as keyof typeof metricsForMonth];
                            const isPositive = data.trend >= 0;
                            return (
                                <motion.div
                                    key={card.id}
                                    className="kpi-card"
                                    style={{ cursor: 'pointer' }}
                                    onClick={() => setSelectedMetricDetail(card.id)}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: index * 0.1, ease: [0.25, 0.1, 0.25, 1] }}
                                    whileHover={{ y: -2, scale: 1.01 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-xl ${card.bg} ${card.color} flex items-center justify-center`}>
                                                <card.icon size={20} strokeWidth={1.5} />
                                            </div>
                                            <span className="font-semibold text-[0.95rem] text-[var(--text-secondary)]">{card.label}</span>
                                        </div>
                                    </div>
                                    <div className="kpi-value mb-1">{formatNumber(data.val)}</div>
                                    <div className="flex justify-between items-end mt-auto">
                                        <div className={`kpi-trend ${isPositive ? 'trend-up' : 'trend-down'}`} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                            {isPositive ? <TbTrendingUp size={16} /> : <TbTrendingDown size={16} />}
                                            <span>{Math.abs(data.trend).toFixed(1)}% vs {compareMonth}</span>
                                        </div>
                                        <MiniSparkline trend={data.trend} color={isPositive ? 'var(--accent-cool)' : 'var(--accent)'} />
                                    </div>
                                </motion.div>
                            );
                        })}
                    </motion.div>

                    <div className="charts-grid">
                        <motion.div
                            className="chart-card flex flex-col justify-between"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.6, delay: 0.2, type: "spring", bounce: 0.4 }}
                        >
                            <div className="chart-title">Impressions by Platform</div>
                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-around', gap: 'var(--space-3)' }}>
                                {tableData.sort((a, b) => b.impressions - a.impressions).map((row) => {
                                    const maxImp = Math.max(...tableData.map(d => d.impressions));
                                    const widthPercent = (row.impressions / maxImp) * 100;
                                    return (
                                        <div
                                            key={row.platform}
                                            onClick={() => setSelectedNetworkDetail(row.platform)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.9rem' }}>
                                                <span style={{ fontWeight: 500 }}>{row.platform} <span style={{ fontSize: '0.75rem', opacity: 0.5, marginLeft: 8 }}>(View Formats)</span></span>
                                                <span style={{ color: 'var(--text-secondary)' }}>{formatNumber(row.impressions)}</span>
                                            </div>
                                            <div style={{ width: '100%', height: 8, backgroundColor: 'var(--bg-primary)', borderRadius: 4, overflow: 'hidden' }}>
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${widthPercent}%` }}
                                                    transition={{ duration: 1, ease: "easeOut" }}
                                                    whileHover={{ filter: 'brightness(1.2)' }}
                                                    style={{ height: '100%', backgroundColor: platformColors[row.platform] || 'var(--accent)', borderRadius: 4 }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </motion.div>

                        <motion.div
                            className="chart-card flex flex-col justify-between"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.6, delay: 0.3, type: "spring", bounce: 0.4 }}
                        >
                            <div className="chart-title mb-6">Audience Sentiment</div>
                            <div className="flex-1 flex flex-col justify-center">
                                <SentimentDonut {...sentiment} />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 24 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                    <TbMoodSmile size={16} color="var(--accent-cool)" /> Positive
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                    <TbMoodEmpty size={16} color="var(--text-muted)" /> Neutral
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                    <TbMoodSad size={16} color="var(--accent)" /> Negative
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    <motion.div
                        className="table-container"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.5 }}
                    >
                        <div className="table-header">
                            <div className="table-title">Detailed Metrics ({selectedMonth})</div>
                        </div>
                        <div style={{ overflowX: 'auto' }}>
                            <table>
                                <thead>
                                    <tr>
                                        <th>Platform</th>
                                        <th>Followers</th>
                                        <th>New</th>
                                        <th>Impressions</th>
                                        <th>Engage Rate</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {tableData.map((row) => (
                                        <tr
                                            key={row.platform}
                                            onClick={() => setSelectedNetworkDetail(row.platform)}
                                            style={{ cursor: 'pointer' }}
                                            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(134, 134, 139, 0.05)'; }}
                                            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                                        >
                                            <td style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: platformColors[row.platform] || 'var(--accent)' }} />
                                                {row.platform}
                                            </td>
                                            <td>{formatNumber(row.followersEnd)}</td>
                                            <td style={{ color: 'var(--accent-cool)' }}>+{formatNumber(row.newFollowers)}</td>
                                            <td>{formatNumber(row.impressions)}</td>
                                            <td>{row.engagementRate}%</td>
                                            <td>
                                                <span className="glass-pill" style={{
                                                    backgroundColor: row.engagementRate > 3 ? 'rgba(76, 223, 255, 0.1)' : 'rgba(255, 107, 107, 0.1)',
                                                    color: row.engagementRate > 3 ? 'var(--accent-cool)' : 'var(--accent)',
                                                    border: 'none'
                                                }}>
                                                    {row.engagementRate > 3 ? 'Healthy' : 'Needs Work'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                </motion.div>
            );
        }

        // Placeholder views for other tabs
        if (activeTab === 'analytics') {
            return <AnalyticsPage selectedMonth={selectedMonth} compareMonth={compareMonth} />;
        }

        if (activeTab === 'audience') {
            return <AudiencePage selectedMonth={selectedMonth} />;
        }

        if (activeTab === 'engagement') {
            return <EngagementPage selectedMonth={selectedMonth} />;
        }

        if (activeTab === 'settings') {
            return <SettingsPage />;
        }

        return (
            <motion.div
                key="other"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                style={{ textAlign: 'center', padding: '100px 0' }}
            >
                <div style={{ marginBottom: 'var(--space-6)' }}>
                    <TbSettings size={48} strokeWidth={1.5} opacity={0.5} style={{ margin: '0 auto' }} />
                </div>
                <h2 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-3)', textTransform: 'capitalize' }}>{activeTab} View</h2>
                <p>This section is currently under development. Detailed {activeTab} insights will be populated here.</p>
            </motion.div>
        );
    };

    return (
        <div className="dashboard-container">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="flex items-center gap-3 mb-2">
                    <div style={{ width: 42, height: 42 }}>
                        <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
                            <ambientLight intensity={1.5} />
                            <pointLight position={[10, 10, 10]} intensity={2} />
                            <BoxLogo />
                        </Canvas>
                    </div>
                    <div className="font-sans font-black tracking-tighter leading-[0.95] text-[1.3rem] uppercase text-[var(--text-primary)]">
                        AMPLIFY<br />
                        INSIGHTS
                    </div>
                </div>
                <div className="text-[var(--text-secondary)] text-[0.85rem] mb-6 pl-[54px]">Workspace</div>
                <nav className="nav-links" style={{ flex: 1 }}>
                    {SIDEBAR_ITEMS.map((item) => (
                        <motion.a
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            key={item.id}
                            className={`nav-link ${activeTab === item.id ? 'active' : ''}`}
                            onClick={() => {
                                setActiveTab(item.id);
                                setSelectedMetricDetail(null);
                                setSelectedNetworkDetail(null);
                            }}
                        >
                            <item.icon size={20} strokeWidth={1.5} />
                            {item.label}
                        </motion.a>
                    ))}
                </nav>
                <div className="nav-links mt-auto">
                    <a className="nav-link">
                        <TbBell size={20} strokeWidth={1.5} />
                        Notifications
                    </a>
                </div>
                <div className="mt-6 pt-6 border-t border-[var(--border-subtle)] flex items-center gap-3 p-3 -mx-3 rounded-2xl cursor-pointer hover:bg-[var(--bg-primary)] transition-colors group">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--accent)] to-purple-600 flex items-center justify-center text-white font-bold shadow-md group-hover:shadow-lg transition-all">
                        <TbBolt size={18} fill="currentColor" />
                    </div>
                    <div className="flex-1">
                        <div className="font-semibold text-[0.95rem] text-[var(--text-primary)]">Team Amplify</div>
                        <div className="text-[var(--text-secondary)] text-[0.8rem] flex items-center gap-1">Enterprise <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div></div>
                    </div>
                    <TbChevronDown size={16} className="text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors" />
                </div>
            </aside>

            {/* Main Content */}
            <main className="main-content" style={{ position: 'relative' }}>
                <header className="header">
                    <div className="header-actions">
                        <div>
                            <h1 style={{ background: 'linear-gradient(135deg, var(--text-primary) 0%, var(--accent) 120%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'inline-block' }}>
                                {activeTab === 'dashboard' ? 'Good morning, Team.' : activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                            </h1>
                            <p className="mt-1">{activeTab === 'dashboard' ? 'Here is an overview of your multi-channel presence today.' : `Detailed ${activeTab} configurations and insights`}</p>
                        </div>
                        <div className="filters-row">
                            <div className="glass-pill" style={{ height: 44, padding: '0 var(--space-4)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)', cursor: 'pointer', backgroundColor: 'var(--bg-surface)' }}>
                                <TbSearch size={16} color="var(--text-secondary)" strokeWidth={1.5} />
                                <span style={{ color: 'var(--text-secondary)' }}>TbSearch metrics...</span>
                                <span style={{ marginLeft: 'var(--space-6)', padding: '2px 6px', backgroundColor: 'var(--bg-primary)', borderRadius: 4, fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, border: '1px solid var(--border-subtle)' }}>⌘K</span>
                            </div>
                            {(activeTab === 'dashboard' || activeTab === 'analytics') && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                    <select
                                        className="select-dropdown"
                                        style={{ height: 44 }}
                                        value={selectedMonth}
                                        onChange={(e) => setSelectedMonth(e.target.value)}
                                    >
                                        {monthsList.map(m => <option key={m} value={m}>{m}</option>)}
                                    </select>
                                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>vs</span>
                                    <select
                                        className="select-dropdown"
                                        style={{ height: 44 }}
                                        value={compareMonth}
                                        onChange={(e) => setCompareMonth(e.target.value)}
                                    >
                                        {monthsList.map(m => <option key={m} value={m}>{m}</option>)}
                                    </select>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <AnimatePresence mode="wait">
                    {renderContent()}
                </AnimatePresence>

            </main>
        </div>
    );
}
