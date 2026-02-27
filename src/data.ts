const generateDemographics = (platform: string) => {
    switch (platform) {
        case 'Facebook':
            return {
                age: { '18-24': 5, '25-34': 15, '35-44': 30, '45-54': 35, '55+': 15 },
                gender: { Male: 40, Female: 60, Other: 0 },
                topCities: ['Houston', 'Chicago', 'Dallas', 'Atlanta', 'Phoenix'],
                audienceTypes: { 'Small Business Owners': 40, 'Local Agencies': 35, 'Community Managers': 25 }
            };
        case 'Instagram':
            return {
                age: { '18-24': 30, '25-34': 45, '35-44': 20, '45-54': 5, '55+': 0 },
                gender: { Male: 45, Female: 53, Other: 2 },
                topCities: ['New York', 'Los Angeles', 'Miami', 'London', 'Chicago'],
                audienceTypes: { 'Creators': 40, 'E-commerce Brands': 35, 'Social Media Managers': 25 }
            };
        case 'TikTok':
            return {
                age: { '18-24': 55, '25-34': 30, '35-44': 10, '45-54': 5, '55+': 0 },
                gender: { Male: 48, Female: 50, Other: 2 },
                topCities: ['Los Angeles', 'New York', 'London', 'Toronto', 'Sydney'],
                audienceTypes: { 'Gen Z Founders': 45, 'Creators': 40, 'Trend Forecasters': 15 }
            };
        case 'X':
            return {
                age: { '18-24': 10, '25-34': 45, '35-44': 30, '45-54': 10, '55+': 5 },
                gender: { Male: 65, Female: 33, Other: 2 },
                topCities: ['San Francisco', 'New York', 'London', 'Austin', 'Seattle'],
                audienceTypes: { 'Tech Founders': 40, 'SaaS Marketers': 30, 'VCs': 20, 'Developers': 10 }
            };
        case 'LinkedIn':
            return {
                age: { '18-24': 5, '25-34': 35, '35-44': 40, '45-54': 15, '55+': 5 },
                gender: { Male: 55, Female: 44, Other: 1 },
                topCities: ['San Francisco', 'New York', 'London', 'Boston', 'Austin'],
                audienceTypes: { 'B2B Founders': 35, 'Enterprise Execs': 30, 'HR Professionals': 20, 'Sales Leaders': 15 }
            };
        default:
            return {
                age: { '18-24': 20, '25-34': 40, '35-44': 20, '45-54': 15, '55+': 5 },
                gender: { Male: 50, Female: 48, Other: 2 },
                topCities: ['New York', 'Los Angeles', 'London', 'Chicago', 'Austin'],
                audienceTypes: { 'General Profiles': 100 }
            };
    }
};

const generateSentiment = (platform: string, engagements: number) => {
    // Generate deterministic but seemingly random sentiment based on engagements
    const basePos = (engagements % 30) + 45; // 45 to 75
    const baseNeg = (engagements % 15) + 5;  // 5 to 20
    const baseNeu = 100 - basePos - baseNeg;

    let keywords: string[] = [];
    switch (platform) {
        case 'LinkedIn':
            keywords = ['professional', 'insightful', 'great feature', 'integration', 'B2B'];
            break;
        case 'X':
            keywords = ['fast', 'UI', 'help', 'pricing', 'thread', 'bug'];
            break;
        case 'Instagram':
            keywords = ['love this', 'amazing', 'aesthetic', 'need this', 'fire'];
            break;
        case 'TikTok':
            keywords = ['vibes', 'so true', 'relatable', 'tutorial', 'cap'];
            break;
        default:
            keywords = ['good', 'nice', 'update', 'thanks', 'wow'];
            break;
    }

    return {
        positive: basePos,
        neutral: baseNeu,
        negative: baseNeg,
        score: parseFloat(((basePos + (baseNeu * 0.5)) / 10).toFixed(1)), // Scale to 1-10
        topKeywords: keywords.sort(() => 0.5 - Math.random()).slice(0, 3)
    };
};

const generateInteractions = (totalEngagements: number) => {
    const likes = Math.floor(totalEngagements * 0.7);
    const comments = Math.floor(totalEngagements * 0.15);
    const shares = Math.floor(totalEngagements * 0.1);
    const saves = totalEngagements - likes - comments - shares;
    return { likes, comments, shares, saves };
};

const generateVideoViewsBreakdown = (platform: string, totalViews: number) => {
    if (totalViews === 0) return { shortForm: 0, feed: 0, live: 0 };
    switch (platform) {
        case 'TikTok':
            return { shortForm: Math.floor(totalViews * 0.95), feed: 0, live: Math.floor(totalViews * 0.05) };
        case 'Instagram':
            return { shortForm: Math.floor(totalViews * 0.70), feed: Math.floor(totalViews * 0.25), live: Math.floor(totalViews * 0.05) };
        case 'Facebook':
            return { shortForm: Math.floor(totalViews * 0.30), feed: Math.floor(totalViews * 0.60), live: Math.floor(totalViews * 0.10) };
        case 'LinkedIn':
        case 'X':
            return { shortForm: Math.floor(totalViews * 0.10), feed: Math.floor(totalViews * 0.85), live: Math.floor(totalViews * 0.05) };
        default:
            return { shortForm: Math.floor(totalViews * 0.5), feed: Math.floor(totalViews * 0.4), live: Math.floor(totalViews * 0.1) };
    }
};

const B2B_COMMENTS = [
    "Love this new automation feature! Saved me 3 hours this week.",
    "Is there a timeline for the CRM integration?",
    "Great insights on the Q4 algorithmic shifts.",
    "Can't wait for the new API endpoints! 🙌",
    "Does this integrate with Salesforce yet?",
    "This saved my team 10 hours this week. Amazing work.",
    "Are there any plans for SOC2 compliance?",
    "Love the new dashboard UI, so clean.",
    "We just upgraded to the Enterprise plan because of this feature.",
    "Could use some better documentation on the webhooks, but overall great update.",
    "Sent this to our marketing team, perfectly sums up our current strategy."
];

const generateMockComments = (count: number) => {
    // Return a random selection of B2B_COMMENTS
    const shuffled = [...B2B_COMMENTS].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, Math.min(count, B2B_COMMENTS.length));
};

const generatePostTypes = (platform: string, postsPublished: number, impressions: number, engagements: number) => {
    switch (platform) {
        case 'LinkedIn':
            return [
                { type: 'Document (PDF)', posts: Math.floor(postsPublished * 0.3) || 1, impressions: Math.floor(impressions * 0.5), engagements: Math.floor(engagements * 0.6) },
                { type: 'Text + Image', posts: Math.floor(postsPublished * 0.4) || 1, impressions: Math.floor(impressions * 0.3), engagements: Math.floor(engagements * 0.2) },
                { type: 'Text only', posts: Math.floor(postsPublished * 0.2) || 1, impressions: Math.floor(impressions * 0.1), engagements: Math.floor(engagements * 0.1) },
                { type: 'Video', posts: Math.floor(postsPublished * 0.1) || 1, impressions: Math.floor(impressions * 0.1), engagements: Math.floor(engagements * 0.1) }
            ];
        case 'Facebook':
            return [
                { type: 'Static Image', posts: Math.floor(postsPublished * 0.4) || 1, impressions: Math.floor(impressions * 0.3), engagements: Math.floor(engagements * 0.2) },
                { type: 'Link Post', posts: Math.floor(postsPublished * 0.3) || 1, impressions: Math.floor(impressions * 0.2), engagements: Math.floor(engagements * 0.15) },
                { type: 'Video', posts: Math.floor(postsPublished * 0.2) || 1, impressions: Math.floor(impressions * 0.4), engagements: Math.floor(engagements * 0.5) },
                { type: 'Carousel', posts: Math.floor(postsPublished * 0.1) || 1, impressions: Math.floor(impressions * 0.1), engagements: Math.floor(engagements * 0.15) }
            ];
        case 'Instagram':
            return [
                { type: 'Reel', posts: Math.floor(postsPublished * 0.4) || 1, impressions: Math.floor(impressions * 0.6), engagements: Math.floor(engagements * 0.5) },
                { type: 'Carousel', posts: Math.floor(postsPublished * 0.3) || 1, impressions: Math.floor(impressions * 0.25), engagements: Math.floor(engagements * 0.3) },
                { type: 'Single Image', posts: Math.floor(postsPublished * 0.2) || 1, impressions: Math.floor(impressions * 0.1), engagements: Math.floor(engagements * 0.15) },
                { type: 'Story', posts: Math.floor(postsPublished * 0.1) || 1, impressions: Math.floor(impressions * 0.05), engagements: Math.floor(engagements * 0.05) }
            ];
        case 'TikTok':
            return [
                { type: 'Short-Form Video', posts: Math.floor(postsPublished * 0.8) || 1, impressions: Math.floor(impressions * 0.85), engagements: Math.floor(engagements * 0.85) },
                { type: 'Photo Mode', posts: Math.floor(postsPublished * 0.15) || 1, impressions: Math.floor(impressions * 0.1), engagements: Math.floor(engagements * 0.1) },
                { type: 'Live', posts: Math.floor(postsPublished * 0.05) || 1, impressions: Math.floor(impressions * 0.05), engagements: Math.floor(engagements * 0.05) }
            ];
        case 'X':
            return [
                { type: 'Text only', posts: Math.floor(postsPublished * 0.5) || 1, impressions: Math.floor(impressions * 0.3), engagements: Math.floor(engagements * 0.2) },
                { type: 'Image attached', posts: Math.floor(postsPublished * 0.3) || 1, impressions: Math.floor(impressions * 0.4), engagements: Math.floor(engagements * 0.3) },
                { type: 'Thread', posts: Math.floor(postsPublished * 0.1) || 1, impressions: Math.floor(impressions * 0.2), engagements: Math.floor(engagements * 0.4) },
                { type: 'Video attached', posts: Math.floor(postsPublished * 0.1) || 1, impressions: Math.floor(impressions * 0.1), engagements: Math.floor(engagements * 0.1) }
            ];
        default:
            return [];
    }
};

const generateDataRow = (row: any) => {
    const dem = generateDemographics(row.platform);
    const int = generateInteractions(row.engagements);
    const vv = generateVideoViewsBreakdown(row.platform, row.videoViews);
    const com = generateMockComments(Math.min(5, Math.max(1, Math.floor(row.engagements * 0.01)))); // 1 to 5 comments
    const pt = generatePostTypes(row.platform, row.postsPublished, row.impressions, row.engagements);
    const sent = generateSentiment(row.platform, row.engagements);
    return { ...row, demographics: dem, interactions: int, videoViewsBreakdown: vv, recentComments: com, postTypes: pt, sentimentData: sent };
};

export const mockData = [
    {"company":"Amplify!","month":"2025-08","platform":"Facebook","followersStart":6000,"followersEnd":6096,"newFollowers":96,"postsPublished":24,"impressions":194183,"reach":108704,"engagements":4996,"engagementRate":2.57,"clicksAll":8209,"linkClicks":7370,"videoViews":21534,"notes":""},
    {"company":"Amplify!","month":"2025-09","platform":"Facebook","followersStart":6096,"followersEnd":6168,"newFollowers":72,"postsPublished":28,"impressions":281273,"reach":159183,"engagements":6970,"engagementRate":2.48,"clicksAll":11418,"linkClicks":10320,"videoViews":30608,"notes":""},
    {"company":"Amplify!","month":"2025-10","platform":"Facebook","followersStart":6168,"followersEnd":6268,"newFollowers":100,"postsPublished":27,"impressions":247112,"reach":141672,"engagements":6564,"engagementRate":2.66,"clicksAll":10412,"linkClicks":9302,"videoViews":25909,"notes":""},
    {"company":"Amplify!","month":"2025-11","platform":"Facebook","followersStart":6268,"followersEnd":6341,"newFollowers":73,"postsPublished":29,"impressions":274411,"reach":159057,"engagements":6994,"engagementRate":2.55,"clicksAll":10330,"linkClicks":9211,"videoViews":30393,"notes":""},
    {"company":"Amplify!","month":"2025-12","platform":"Facebook","followersStart":6341,"followersEnd":6458,"newFollowers":117,"postsPublished":33,"impressions":361043,"reach":203591,"engagements":9147,"engagementRate":2.53,"clicksAll":14589,"linkClicks":13139,"videoViews":41010,"notes":""},
    {"company":"Amplify!","month":"2026-01","platform":"Facebook","followersStart":6458,"followersEnd":6523,"newFollowers":65,"postsPublished":24,"impressions":191197,"reach":108022,"engagements":4886,"engagementRate":2.56,"clicksAll":7725,"linkClicks":6922,"videoViews":19573,"notes":""},
    {"company":"Amplify!","month":"2025-08","platform":"Instagram","followersStart":4500,"followersEnd":4661,"newFollowers":161,"postsPublished":34,"impressions":341568,"reach":189737,"engagements":15141,"engagementRate":4.43,"clicksAll":12378,"linkClicks":9883,"videoViews":96177,"notes":""},
    {"company":"Amplify!","month":"2025-09","platform":"Instagram","followersStart":4661,"followersEnd":4832,"newFollowers":171,"postsPublished":35,"impressions":368134,"reach":208166,"engagements":17530,"engagementRate":4.76,"clicksAll":15070,"linkClicks":12321,"videoViews":103353,"notes":""},
    {"company":"Amplify!","month":"2025-10","platform":"Instagram","followersStart":4832,"followersEnd":5014,"newFollowers":182,"postsPublished":37,"impressions":422848,"reach":240339,"engagements":19742,"engagementRate":4.67,"clicksAll":16072,"linkClicks":12849,"videoViews":112752,"notes":""},
    {"company":"Amplify!","month":"2025-11","platform":"Instagram","followersStart":5014,"followersEnd":5181,"newFollowers":167,"postsPublished":36,"impressions":386846,"reach":221482,"engagements":18156,"engagementRate":4.69,"clicksAll":14456,"linkClicks":11605,"videoViews":111341,"notes":""},
    {"company":"Amplify!","month":"2025-12","platform":"Instagram","followersStart":5181,"followersEnd":5387,"newFollowers":206,"postsPublished":41,"impressions":526708,"reach":304329,"engagements":24763,"engagementRate":4.7,"clicksAll":20246,"linkClicks":16148,"videoViews":147577,"notes":""},
    {"company":"Amplify!","month":"2026-01","platform":"Instagram","followersStart":5387,"followersEnd":5497,"newFollowers":110,"postsPublished":29,"impressions":242413,"reach":138183,"engagements":11238,"engagementRate":4.64,"clicksAll":9079,"linkClicks":7281,"videoViews":64747,"notes":""},
    {"company":"Amplify!","month":"2025-08","platform":"TikTok","followersStart":2000,"followersEnd":2160,"newFollowers":160,"postsPublished":36,"impressions":322113,"reach":184511,"engagements":23326,"engagementRate":7.24,"clicksAll":6456,"linkClicks":2827,"videoViews":205265,"notes":""},
    {"company":"Amplify!","month":"2025-09","platform":"TikTok","followersStart":2160,"followersEnd":2383,"newFollowers":223,"postsPublished":42,"impressions":460876,"reach":262512,"engagements":31957,"engagementRate":6.93,"clicksAll":9040,"linkClicks":3792,"videoViews":301688,"notes":""},
    {"company":"Amplify!","month":"2025-10","platform":"TikTok","followersStart":2383,"followersEnd":2650,"newFollowers":267,"postsPublished":41,"impressions":479905,"reach":281350,"engagements":35248,"engagementRate":7.34,"clicksAll":9987,"linkClicks":3981,"videoViews":306990,"notes":""},
    {"company":"Amplify!","month":"2025-11","platform":"TikTok","followersStart":2650,"followersEnd":2934,"newFollowers":284,"postsPublished":45,"impressions":511435,"reach":301290,"engagements":36773,"engagementRate":7.19,"clicksAll":10238,"linkClicks":4137,"videoViews":337547,"notes":""},
    {"company":"Amplify!","month":"2025-12","platform":"TikTok","followersStart":2934,"followersEnd":3261,"newFollowers":327,"postsPublished":48,"impressions":619793,"reach":355199,"engagements":44710,"engagementRate":7.21,"clicksAll":12142,"linkClicks":5328,"videoViews":397955,"notes":""},
    {"company":"Amplify!","month":"2026-01","platform":"TikTok","followersStart":3261,"followersEnd":3460,"newFollowers":199,"postsPublished":39,"impressions":357763,"reach":206202,"engagements":26588,"engagementRate":7.43,"clicksAll":7226,"linkClicks":2934,"videoViews":238558,"notes":""},
    {"company":"Amplify!","month":"2025-08","platform":"X","followersStart":1200,"followersEnd":1266,"newFollowers":66,"postsPublished":79,"impressions":109373,"reach":63005,"engagements":2224,"engagementRate":2.03,"clicksAll":2955,"linkClicks":2594,"videoViews":10117,"notes":""},
    {"company":"Amplify!","month":"2025-09","platform":"X","followersStart":1266,"followersEnd":1298,"newFollowers":32,"postsPublished":91,"impressions":145005,"reach":82307,"engagements":2976,"engagementRate":2.05,"clicksAll":3906,"linkClicks":3440,"videoViews":13595,"notes":""},
    {"company":"Amplify!","month":"2025-10","platform":"X","followersStart":1298,"followersEnd":1345,"newFollowers":47,"postsPublished":95,"impressions":166111,"reach":97320,"engagements":3463,"engagementRate":2.08,"clicksAll":4436,"linkClicks":3880,"videoViews":15521,"notes":""},
    {"company":"Amplify!","month":"2025-11","platform":"X","followersStart":1345,"followersEnd":1404,"newFollowers":59,"postsPublished":89,"impressions":147642,"reach":85320,"engagements":3143,"engagementRate":2.13,"clicksAll":4112,"linkClicks":3600,"videoViews":13463,"notes":""},
    {"company":"Amplify!","month":"2025-12","platform":"X","followersStart":1404,"followersEnd":1443,"newFollowers":39,"postsPublished":101,"impressions":187859,"reach":106245,"engagements":3792,"engagementRate":2.02,"clicksAll":4945,"linkClicks":4341,"videoViews":16765,"notes":""},
    {"company":"Amplify!","month":"2026-01","platform":"X","followersStart":1443,"followersEnd":1463,"newFollowers":20,"postsPublished":78,"impressions":97857,"reach":57203,"engagements":1944,"engagementRate":1.99,"clicksAll":2639,"linkClicks":2335,"videoViews":8954,"notes":""},
    {"company":"Amplify!","month":"2025-08","platform":"LinkedIn","followersStart":900,"followersEnd":957,"newFollowers":57,"postsPublished":18,"impressions":22603,"reach":13165,"engagements":899,"engagementRate":3.98,"clicksAll":1190,"linkClicks":1048,"videoViews":3085,"notes":""},
    {"company":"Amplify!","month":"2025-09","platform":"LinkedIn","followersStart":957,"followersEnd":995,"newFollowers":38,"postsPublished":20,"impressions":31200,"reach":18078,"engagements":1196,"engagementRate":3.83,"clicksAll":1417,"linkClicks":1217,"videoViews":4300,"notes":""},
    {"company":"Amplify!","month":"2025-10","platform":"LinkedIn","followersStart":995,"followersEnd":1057,"newFollowers":62,"postsPublished":23,"impressions":39372,"reach":22312,"engagements":1517,"engagementRate":3.85,"clicksAll":1813,"linkClicks":1563,"videoViews":5302,"notes":""},
    {"company":"Amplify!","month":"2025-11","platform":"LinkedIn","followersStart":1057,"followersEnd":1106,"newFollowers":49,"postsPublished":20,"impressions":28956,"reach":17007,"engagements":1139,"engagementRate":3.93,"clicksAll":1338,"linkClicks":1164,"videoViews":4316,"notes":""},
    {"company":"Amplify!","month":"2025-12","platform":"LinkedIn","followersStart":1106,"followersEnd":1160,"newFollowers":54,"postsPublished":24,"impressions":43613,"reach":23776,"engagements":1701,"engagementRate":3.9,"clicksAll":2054,"linkClicks":1769,"videoViews":6131,"notes":""},
    {"company":"Amplify!","month":"2026-01","platform":"LinkedIn","followersStart":1160,"followersEnd":1222,"newFollowers":62,"postsPublished":15,"impressions":21098,"reach":12245,"engagements":857,"engagementRate":4.06,"clicksAll":1081,"linkClicks":933,"videoViews":3006,"notes":""}
].map(generateDataRow);

