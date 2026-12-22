// File: utils/getCwcStationData.js

// The CWC data server (formerly cwcdata.ffwc.gov.bd, which no longer resolves) is reached
// by IP. It only serves plain HTTP, so it must be called from the server (an HTTPS
// page in the browser would block it as mixed content). Override with CWC_BASE_URL.
const CWC_BASE_URL = process.env.CWC_BASE_URL || 'http://35.244.6.103';

export async function getCwcStationData(stationId = '022-LBDJPG') {
    const baseUrl = `${CWC_BASE_URL}/cwcdata/st_data.php`;

    const queryParams = new URLSearchParams({
        'st_id': stationId
    });

    const finalUrl = `${baseUrl}?${queryParams.toString()}`;

    const headers = {};
    if (process.env.CWC_BASIC_AUTH) {
        headers['Authorization'] = `Basic ${process.env.CWC_BASIC_AUTH}`;
    }

    const res = await fetch(finalUrl, {
        headers,
        cache: 'no-store' // Disable caching to always get fresh data
    });

    if (!res.ok) {
        const body = await res.text().catch(() => '');
        throw new Error(`Failed to fetch CWC station data (HTTP ${res.status}): ${body.slice(0, 200)}`);
    }

    return res.json();
}

// Water-level (HHS) series for a CWC station, sorted by time ascending.
export async function getCwcHhsSeries(stationId) {
    const data = await getCwcStationData(stationId);
    if (!Array.isArray(data)) return [];

    return data
        .filter((entry) => entry?.id?.datatypeCode === 'HHS' && entry?.dataValue != null)
        .sort((a, b) => a.id.dataTime.localeCompare(b.id.dataTime));
}
