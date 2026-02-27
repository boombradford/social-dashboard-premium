import * as fs from 'fs';
import * as xlsx from 'xlsx';

const workbook = xlsx.readFile('/Users/skovie/Downloads/AMP_INSIGHTS_Mock_Social_Online_Report_Data_6_Months.xlsx');
const postsSheet = workbook.Sheets['Posts_Organic'];
const postsData = xlsx.utils.sheet_to_json(postsSheet);
// Group by platform and month
const groups = {};
// Store months sorted to process sequentially
const months = new Set();
const platforms = new Set();
postsData.forEach(row => {
    const month = row['Month'];
    const platform = row['Platform'];
    const client = row['Client'] || 'Amplify!';

    if (!month || !platform) return;

    months.add(month);
    platforms.add(platform);

    const key = `${month}_${platform}`;
    if (!groups[key]) {
        groups[key] = {
            company: client,
            month: month,
            platform: platform,
            newFollowers: 0,
            postsPublished: 0,
            impressions: 0,
            reach: 0,
            engagements: 0,
            clicksAll: 0,
            linkClicks: 0,
            videoViews: 0,
            sumEngagementRate: 0,
            notes: ''
        };
    }

    const g = groups[key];
    g.postsPublished += 1;
    g.impressions += Number(row['Impressions']) || 0;
    g.reach += Number(row['Reach']) || 0;
    g.engagements += Number(row['Engagements']) || 0;
    // Follows from post
    g.newFollowers += Number(row['Follows From Post']) || 0;

    // Link Clicks (Link Clicks usually, fallback to 0)
    g.linkClicks += Number(row['Link Clicks']) || 0;

    // Total clicks (Link Clicks + Profile Visits, or just Link Clicks if not available)
    const profileVisits = Number(row['Profile Visits']) || 0;
    g.clicksAll += (Number(row['Link Clicks']) || 0) + profileVisits;

    g.videoViews += Number(row['Video Views']) || 0;

    // For engagement rate, we can take the text "2.64%" and convert, or re-calculate
    let erText = row['Engagement Rate'];
    if (typeof erText === 'number') {
        g.sumEngagementRate += erText;
    } else if (typeof erText === 'string') {
        g.sumEngagementRate += Number(erText.replace('%', '')) / 100;
    }
});
// Now sequence through months per platform to set followers
const sortedMonths = Array.from(months).sort();
// Initial base followers per platform
const baselineFollowers = {
    Facebook: 6000,
    Instagram: 4500,
    TikTok: 2000,
    X: 1200,
    LinkedIn: 900
};
const finalData = [];
Array.from(platforms).forEach(platform => {
    let currentFollowers = baselineFollowers[platform] || 1000;

    sortedMonths.forEach(month => {
        const key = `${month}_${platform}`;
        const g = groups[key];

        if (g) {
            g.followersStart = currentFollowers;
            // Usually there are organic follows not from posts. We'll add a baseline per month to make it look realistic.
            const organicUnattributedFollowers = Math.floor(Math.random() * 50) + 20;
            g.newFollowers += organicUnattributedFollowers;

            g.followersEnd = currentFollowers + g.newFollowers;
            currentFollowers = g.followersEnd;

            // Calculate true engagement rate = (engagements / impressions) * 100
            if (g.impressions > 0) {
                g.engagementRate = Number(((g.engagements / g.impressions) * 100).toFixed(2));
            } else {
                g.engagementRate = 0;
            }

            finalData.push({
                company: g.company,
                month: g.month,
                platform: g.platform,
                followersStart: g.followersStart,
                followersEnd: g.followersEnd,
                newFollowers: g.newFollowers,
                postsPublished: g.postsPublished,
                impressions: g.impressions,
                reach: g.reach,
                engagements: g.engagements,
                engagementRate: g.engagementRate,
                clicksAll: g.clicksAll,
                linkClicks: g.linkClicks,
                videoViews: g.videoViews,
                notes: g.notes
            });
        }
    });
});
// Write to a temporary file so bash can easily read it
fs.writeFileSync('temp_data.json', JSON.stringify(finalData, null, 2));
console.log('Successfully wrote temp_data.json');
