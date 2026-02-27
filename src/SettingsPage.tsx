import { useState } from 'react';
import { motion } from 'framer-motion';
import { TbUser, TbBellRinging, TbLink, TbShield, TbCreditCard, TbHelp, TbCheck } from 'react-icons/tb';

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'connections'>('profile');

    const tabs = [
        { id: 'profile', label: 'Profile', icon: TbUser },
        { id: 'notifications', label: 'Notifications', icon: TbBellRinging },
        { id: 'connections', label: 'Connections', icon: TbLink }
    ] as const;

    const renderTabContent = () => {
        switch (activeTab) {
            case 'profile':
                return (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="settings-section">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 32 }}>
                            <div style={{ width: 80, height: 80, borderRadius: '50%', backgroundColor: 'var(--accent)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 600 }}>
                                A!
                            </div>
                            <div>
                                <h3 style={{ fontSize: '1.2rem', marginBottom: 4 }}>Amplify! Workspace</h3>
                                <p style={{ color: 'var(--text-secondary)' }}>Pro Plan • Billing cycle resets Jan 15</p>
                            </div>
                        </div>

                        <div className="form-group" style={{ marginBottom: 'var(--space-6)' }}>
                            <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Workspace Name</label>
                            <input type="text" defaultValue="Amplify!" style={{ height: 44, width: '100%', padding: '0 var(--space-4)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
                        </div>
                        <div className="form-group" style={{ marginBottom: 'var(--space-8)' }}>
                            <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Primary Email</label>
                            <input type="email" defaultValue="admin@amplify.social" style={{ height: 44, width: '100%', padding: '0 var(--space-4)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
                        </div>

                        <div style={{ display: 'flex', gap: 'var(--space-4)' }}>
                            <button className="primary-button" style={{ height: 44, padding: '0 var(--space-6)', backgroundColor: 'var(--text-primary)', color: 'var(--bg-primary)', border: 'none', borderRadius: 'var(--radius-sm)', fontWeight: 500, cursor: 'pointer' }}>Save Changes</button>
                        </div>
                    </motion.div>
                );
            case 'notifications':
                return (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="settings-section">
                        <h3 style={{ marginBottom: 24 }}>Email Notifications</h3>
                        {[
                            { title: 'Weekly Performance Report', desc: 'Get a summary of your social metrics every Monday.' },
                            { title: 'Unusual Engagement Spike', desc: 'Alerts when a post goes unexpectedly viral.' },
                            { title: 'Billing & Account', desc: 'Important updates regarding your subscription.' }
                        ].map((item, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: i !== 2 ? '1px solid var(--border-subtle)' : 'none' }}>
                                <div>
                                    <div style={{ fontWeight: 500, marginBottom: 4 }}>{item.title}</div>
                                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{item.desc}</div>
                                </div>
                                <div style={{ width: 44, height: 24, backgroundColor: i === 1 ? 'var(--border-subtle)' : 'var(--accent-cool)', borderRadius: 'var(--radius-sm)', position: 'relative', cursor: 'pointer', transition: 'background-color 0.2s' }}>
                                    <div style={{ width: 20, height: 20, backgroundColor: 'white', borderRadius: '50%', position: 'absolute', top: 2, left: i === 1 ? 2 : 22, transition: 'left 0.2s', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }} />
                                </div>
                            </div>
                        ))}
                    </motion.div>
                );
            case 'connections':
                return (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="settings-section">
                        <h3 style={{ marginBottom: 24 }}>Linked Accounts</h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Manage your connected social platforms here.</p>
                        {[
                            { name: 'Facebook', status: 'Connected', color: '#1877F2' },
                            { name: 'Instagram', status: 'Connected', color: '#E4405F' },
                            { name: 'TikTok', status: 'Connected', color: '#000000' },
                            { name: 'X', status: 'Connected', color: '#1DA1F2' },
                            { name: 'LinkedIn', status: 'Connected', color: '#0A66C2' },
                            { name: 'Pinterest', status: 'Not Connected', color: '#E60023' }
                        ].map((platform) => (
                            <div key={platform.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: 'var(--bg-primary)', borderRadius: 12, marginBottom: 12 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: platform.color }} />
                                    <span style={{ fontWeight: 500 }}>{platform.name}</span>
                                </div>
                                {platform.status === 'Connected' ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent-cool)', fontSize: '0.9rem', fontWeight: 500 }}>
                                        <TbCheck size={16} /> Connected
                                    </div>
                                ) : (
                                    <button style={{ height: 44, padding: '0 var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', background: 'transparent', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.9rem' }}>
                                        Connect
                                    </button>
                                )}
                            </div>
                        ))}
                    </motion.div>
                );
        }
    };

    return (
        <div style={{ paddingBottom: 40, maxWidth: 800, margin: '0 auto' }}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                className="chart-card"
                style={{ padding: 0, overflow: 'hidden' }}
            >
                {/* Custom Tab Header */}
                <div style={{ display: 'flex', borderBottom: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-primary)' }}>
                    {tabs.map((tab) => (
                        <div
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as typeof activeTab)}
                            style={{
                                flex: 1,
                                padding: '16px 0',
                                textAlign: 'center',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 8,
                                cursor: 'pointer',
                                fontWeight: 500,
                                color: activeTab === tab.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                                borderBottom: activeTab === tab.id ? '2px solid var(--text-primary)' : '2px solid transparent',
                                transition: 'all 0.2s'
                            }}
                        >
                            <tab.icon size={18} />
                            {tab.label}
                        </div>
                    ))}
                </div>

                {/* Tab Content Area */}
                <div style={{ padding: 'var(--space-8)' }}>
                    {renderTabContent()}
                </div>
            </motion.div>

            {/* Quick Links / Extras */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-6)', marginTop: 'var(--space-6)' }}
            >
                <div className="chart-card" style={{ padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-3)', cursor: 'pointer' }}>
                    <TbShield size={24} strokeWidth={1.5} style={{ color: 'var(--text-secondary)' }} />
                    <div style={{ fontWeight: 500 }}>Security</div>
                </div>
                <div className="chart-card" style={{ padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-3)', cursor: 'pointer' }}>
                    <TbCreditCard size={24} strokeWidth={1.5} style={{ color: 'var(--text-secondary)' }} />
                    <div style={{ fontWeight: 500 }}>Billing & Plans</div>
                </div>
                <div className="chart-card" style={{ padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-3)', cursor: 'pointer' }}>
                    <TbHelp size={24} strokeWidth={1.5} style={{ color: 'var(--text-secondary)' }} />
                    <div style={{ fontWeight: 500 }}>Help Center</div>
                </div>
            </motion.div>
        </div>
    );
}
