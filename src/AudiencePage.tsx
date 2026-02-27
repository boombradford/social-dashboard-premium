import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { TbUsers, TbMapPin, TbMoodSmile, TbMessage, TbChartPie, TbActivity, TbWorld, TbX } from 'react-icons/tb';
import { mockData } from './data';
import { MiniSparkline, AnimatedLineChart } from './App';

interface AudiencePageProps {
    selectedMonth: string;
}

export default function AudiencePage({ selectedMonth }: AudiencePageProps) {
    const [selectedDetail, setSelectedDetail] = useState<string | null>(null);

    const audienceData = useMemo(() => {
        const monthData = mockData.filter(d => d.month === selectedMonth);

        // Aggregate demographics across all platforms for the month
        const aggregated = {
            age: { '18-24': 0, '25-34': 0, '35-44': 0, '45-54': 0, '55+': 0 },
            gender: { Male: 0, Female: 0, Other: 0 },
            topCities: new Map<string, number>(),
            audienceTypes: new Map<string, number>(),
            sentiment: { positive: 0, neutral: 0, negative: 0, score: 0, topKeywords: new Map<string, number>() }
        };

        let totalFollowers = 0;
        let totalEngagements = 0;

        monthData.forEach(platform => {
            const followers = platform.followersEnd;
            totalFollowers += followers;

            // Weight demographics by platform follower count
            Object.entries(platform.demographics.age).forEach(([range, pct]: [string, any]) => {
                aggregated.age[range as keyof typeof aggregated.age] += ((pct as number) / 100) * followers;
            });

            Object.entries(platform.demographics.gender).forEach(([gen, pct]: [string, any]) => {
                aggregated.gender[gen as keyof typeof aggregated.gender] += ((pct as number) / 100) * followers;
            });

            platform.demographics.topCities.forEach((city: string, i: number) => {
                const weight = (5 - i) * followers; // Simple geographic weighting mock
                aggregated.topCities.set(city, (aggregated.topCities.get(city) || 0) + weight);
            });

            if (platform.demographics.audienceTypes) {
                Object.entries(platform.demographics.audienceTypes).forEach(([type, pct]) => {
                    const weight = (pct as number / 100) * followers;
                    aggregated.audienceTypes.set(type, (aggregated.audienceTypes.get(type) || 0) + weight);
                });
            }

            if (platform.sentimentData) {
                const engagements = platform.engagements || 1;
                totalEngagements += engagements;
                aggregated.sentiment.positive += (platform.sentimentData.positive || 0) * engagements;
                aggregated.sentiment.neutral += (platform.sentimentData.neutral || 0) * engagements;
                aggregated.sentiment.negative += (platform.sentimentData.negative || 0) * engagements;
                aggregated.sentiment.score += (platform.sentimentData.score || 0) * engagements;

                platform.sentimentData.topKeywords?.forEach((kw: string) => {
                    aggregated.sentiment.topKeywords.set(kw, (aggregated.sentiment.topKeywords.get(kw) || 0) + engagements);
                });
            }
        });

        // Convert back to percentages
        if (totalFollowers > 0) {
            Object.keys(aggregated.age).forEach(k => {
                aggregated.age[k as keyof typeof aggregated.age] = Math.round((aggregated.age[k as keyof typeof aggregated.age] / totalFollowers) * 100);
            });
            Object.keys(aggregated.gender).forEach(k => {
                aggregated.gender[k as keyof typeof aggregated.gender] = Math.round((aggregated.gender[k as keyof typeof aggregated.gender] / totalFollowers) * 100);
            });
        }

        if (totalEngagements > 0) {
            aggregated.sentiment.positive = Math.round(aggregated.sentiment.positive / totalEngagements);
            aggregated.sentiment.neutral = Math.round(aggregated.sentiment.neutral / totalEngagements);
            aggregated.sentiment.negative = Math.round(aggregated.sentiment.negative / totalEngagements);
            aggregated.sentiment.score = parseFloat((aggregated.sentiment.score / totalEngagements).toFixed(1));
        }

        const sortedCities = Array.from(aggregated.topCities.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(entry => entry[0]);

        const sortedPersonas = Array.from(aggregated.audienceTypes.entries())
            .map(([name, count]) => ({
                name,
                pct: totalFollowers > 0 ? Math.round((count / totalFollowers) * 100) : 0
            }))
            .sort((a, b) => b.pct - a.pct)
            .filter(p => p.pct > 0)
            .slice(0, 5);

        const sortedKeywords = Array.from(aggregated.sentiment.topKeywords.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 4)
            .map(entry => entry[0]);

        return { ...aggregated, sortedCities, sortedPersonas, totalFollowers, sortedKeywords };
    }, [selectedMonth]);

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
                        Back to Audience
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
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
            style={{ paddingBottom: 'var(--space-12)' }}
        >
            <div className="kpi-grid">
                {[
                    { id: 'audience', label: 'Total Audience', val: audienceData.totalFollowers, isNum: true, icon: TbUsers, color: 'text-[color:var(--accent-cool)]', bg: 'bg-[color:rgba(76,223,255,0.1)]' },
                    { id: 'gender', label: 'Primary Gender', val: Object.entries(audienceData.gender).sort((a, b) => b[1] - a[1])[0][0], isNum: false, trend: 'Dominant Demo', icon: TbChartPie, color: 'text-[color:var(--accent-cool)]', bg: 'bg-[color:rgba(76,223,255,0.1)]' },
                    { id: 'age', label: 'Peak Age Range', val: Object.entries(audienceData.age).sort((a, b) => b[1] - a[1])[0][0], isNum: false, trend: 'Active Cohort', icon: TbActivity, color: 'text-[color:var(--text-primary)]', bg: 'bg-[color:var(--bg-surface-2)]' },
                    { id: 'location', label: 'Top Hub', val: audienceData.sortedCities[0] || 'Unknown', isNum: false, trend: 'Primary Geo', icon: TbWorld, color: 'text-[color:var(--accent)]', bg: 'bg-[color:rgba(255,107,107,0.1)]' },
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
                        <div className="kpi-value mb-1">{card.isNum ? new Intl.NumberFormat('en-US').format(card.val as number) : card.val}</div>
                        <div className="flex justify-between items-end mt-auto">
                            <div className="kpi-trend trend-up">
                                {card.trend || 'Aggregated Base'}
                            </div>
                            <MiniSparkline trend={1} color="var(--accent-cool)" />
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="charts-grid" style={{ marginTop: 'var(--space-8)' }}>
                <motion.div
                    className="chart-card cursor-pointer"
                    onClick={() => setSelectedDetail("Age Distribution")}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.2, type: "spring", bounce: 0.4 }}
                >
                    <div className="chart-title">Age Distribution</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', marginTop: 'var(--space-6)' }}>
                        {Object.entries(audienceData.age).map(([range, pct]) => (
                            <div key={range}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-2)', fontSize: '0.9rem' }}>
                                    <span style={{ fontWeight: 500 }}>{range}</span>
                                    <span style={{ color: 'var(--text-secondary)' }}>{pct}%</span>
                                </div>
                                <div style={{ width: '100%', height: 12, backgroundColor: 'var(--bg-primary)', borderRadius: 6, overflow: 'hidden' }}>
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${pct}%` }}
                                        transition={{ duration: 1, ease: "easeOut" }}
                                        style={{ height: '100%', backgroundColor: 'var(--accent)', borderRadius: 6 }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>

                <motion.div
                    className="chart-card cursor-pointer"
                    onClick={() => setSelectedDetail("Top Hubs")}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.3, type: "spring", bounce: 0.4 }}
                >
                    <div className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <TbMapPin size={20} />
                        Top Hubs (Inferred Geography)
                    </div>
                    <div className="flex flex-col h-full justify-around mt-4">
                        {audienceData.sortedCities.map((city, index) => (
                            <motion.div
                                key={city}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 * index }}
                                className="flex items-center gap-4 p-3 bg-[var(--bg-primary)] rounded-xl hover:bg-[var(--bg-surface)] hover:shadow-sm transition-all border border-transparent hover:border-[var(--border-subtle)]"
                            >
                                <div className="w-8 h-8 rounded-full bg-[var(--bg-surface)] flex items-center justify-center font-semibold text-[var(--accent)] shadow-[0_2px_8px_rgba(0,0,0,0.05)]">
                                    {index + 1}
                                </div>
                                <div className="text-[1.1rem] font-medium text-[var(--text-secondary)]">{city}</div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                {/* Audience Personas Chart */}
                <motion.div
                    className="chart-card cursor-pointer"
                    onClick={() => setSelectedDetail("Audience Personas")}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.4, type: "spring", bounce: 0.4 }}
                >
                    <div className="chart-title">Top Audience Personas</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', marginTop: 'var(--space-6)' }}>
                        {audienceData.sortedPersonas.map((persona, index) => (
                            <div key={persona.name}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-2)', fontSize: '0.9rem' }}>
                                    <span style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                        <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: `hsl(210, 100%, ${50 + (index * 10)}%)` }} />
                                        {persona.name}
                                    </span>
                                    <span style={{ color: 'var(--text-secondary)' }}>{persona.pct}%</span>
                                </div>
                                <div style={{ width: '100%', height: 12, backgroundColor: 'var(--bg-primary)', borderRadius: 6, overflow: 'hidden' }}>
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${persona.pct}%` }}
                                        transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                                        style={{ height: '100%', backgroundColor: `hsl(210, 100%, ${50 + (index * 10)}%)`, borderRadius: 6 }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* AI Sentiment Analysis Section */}
            <motion.div
                className="chart-card mt-8 col-span-full"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6, type: "spring", bounce: 0.4 }}
            >
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                        <TbMoodSmile size={24} color="#ffffff" />
                    </div>
                    <div>
                        <div className="chart-title mb-0">AI Audience Sentiment Analysis</div>
                        <div className="text-[var(--text-secondary)] text-sm">Aggregated Natural Language Processing across {selectedMonth} comments & quotes.</div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="col-span-2 flex items-center gap-8 bg-[var(--bg-primary)] p-6 rounded-2xl border border-[var(--border-subtle)]">
                        <div className="flex-1">
                            <div className="flex justify-between text-sm font-medium mb-3">
                                <span className="text-[var(--accent-cool)] flex items-center gap-2"><TbMoodSmile size={16} /> Positive ({audienceData.sentiment.positive}%)</span>
                            </div>
                            <div className="w-full h-3 bg-[var(--border-subtle)] rounded-full overflow-hidden flex">
                                <motion.div initial={{ width: 0 }} animate={{ width: `${audienceData.sentiment.positive}%` }} transition={{ duration: 1.5, ease: "easeOut" }} className="h-full bg-[var(--accent-cool)]" />
                                <motion.div initial={{ width: 0 }} animate={{ width: `${audienceData.sentiment.neutral}%` }} transition={{ duration: 1.5, ease: "easeOut" }} className="h-full bg-[var(--text-muted)]" />
                                <motion.div initial={{ width: 0 }} animate={{ width: `${audienceData.sentiment.negative}%` }} transition={{ duration: 1.5, ease: "easeOut" }} className="h-full bg-[var(--accent)]" />
                            </div>
                            <div className="flex justify-between text-xs text-[var(--text-secondary)] mt-3">
                                <span>{audienceData.sentiment.neutral}% Neutral</span>
                                <span>{audienceData.sentiment.negative}% Negative</span>
                            </div>
                        </div>

                        <div className="w-px h-full bg-[var(--border-subtle)] hidden md:block" />

                        <div className="text-center min-w[120px]">
                            <div className="text-[var(--text-secondary)] text-sm mb-1 font-medium">Sentiment Score</div>
                            <div className="text-4xl font-black text-[var(--accent)] flex items-center justify-center gap-2">
                                {audienceData.sentiment.score.toFixed(1)} <span className="text-lg text-[var(--text-secondary)] font-medium">/ 10</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-[var(--bg-primary)] p-6 rounded-2xl border border-[var(--border-subtle)]">
                        <div className="text-[var(--text-secondary)] text-sm mb-4 font-medium flex items-center gap-2">
                            <TbMessage size={16} /> Trending Keywords
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {audienceData.sortedKeywords.map((kw, idx) => (
                                <motion.span
                                    key={kw}
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: "spring", delay: 0.8 + (idx * 0.1) }}
                                    className="px-3 py-1.5 bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-lg text-sm font-medium shadow-sm hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-default transition-colors"
                                >
                                    #{kw}
                                </motion.span>
                            ))}
                        </div>
                    </div>
                </div>
            </motion.div>

        </motion.div >
    );
}
