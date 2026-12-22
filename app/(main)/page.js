"use client";

import MainChartNew from "@/app/components/Chart/mainChartNew";
import React, {useCallback, useEffect, useState} from "react";
import {fetchTokenIfExpired} from "@/utils/jwtToken";

const REFRESH_INTERVAL = 15 * 60 * 1000;
const REQUEST_TIMEOUT = 30 * 1000;

const initialStation = {data: [], loading: true, error: null};

// FFWC BD station series ({data: [{datetime, value}]}): values arrive as strings.
const toFfwcBdSeries = (json) => {
    const data = Array.isArray(json?.data) ? json.data : [];
    if (data.length === 0 && json?.error) throw new Error(json.error);
    return data
        .map((entry) => ({...entry, value: Number(entry.value)}))
        .filter((entry) => Number.isFinite(entry.value))
        .sort((a, b) => a.datetime.localeCompare(b.datetime));
};

// Each station is fetched independently so one failing/slow station
// never blocks the others from rendering.
const STATIONS = {
    // CWC data (Mekhliganj, Domohani) is proxied through our API routes: the CWC
    // server is only reachable over plain HTTP by IP, which browsers block on HTTPS pages.
    mikliGong: {url: '/api/cwc/mikligong', auth: false, unwrap: false},
    domohoni: {url: '/api/cwc/domohoni', auth: false, unwrap: false},
    doania: {url: '/api/doani', auth: true},
    dalia: {url: '/api/ffwc-bd-station/80', auth: false, unwrap: false, transform: toFfwcBdSeries},
};

async function fetchStation({url, auth, unwrap = auth, transform}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    try {
        const headers = {};
        if (auth) {
            const token = await fetchTokenIfExpired();
            if (!token) throw new Error('Authentication failed');
            headers['Content-Type'] = 'application/json';
            headers['Custom-Token'] = token;
        }

        const response = await fetch(url, {headers, signal: controller.signal, cache: 'no-store'});
        if (!response.ok) throw new Error(`Server responded with ${response.status}`);

        const json = await response.json();
        const data = unwrap ? json?.data : json;
        if (transform) return transform(data);
        return Array.isArray(data) ? data : [];
    } catch (error) {
        if (error.name === 'AbortError') throw new Error('Request timed out');
        throw error;
    } finally {
        clearTimeout(timer);
    }
}

export default function Home() {
    const [stations, setStations] = useState(() =>
        Object.fromEntries(Object.keys(STATIONS).map((key) => [key, initialStation]))
    );

    const loadStation = useCallback(async (key) => {
        setStations((prev) => ({...prev, [key]: {...prev[key], loading: true}}));
        try {
            const data = await fetchStation(STATIONS[key]);
            setStations((prev) => ({...prev, [key]: {data, loading: false, error: null}}));
        } catch (error) {
            console.error(`Error fetching ${key} data:`, error);
            // Keep previously loaded data (if any) but surface the error
            setStations((prev) => ({
                ...prev,
                [key]: {...prev[key], loading: false, error: error.message || 'Failed to load data'},
            }));
        }
    }, []);

    useEffect(() => {
        const loadAll = () => Object.keys(STATIONS).forEach(loadStation);
        loadAll();
        const interval = setInterval(loadAll, REFRESH_INTERVAL);
        return () => clearInterval(interval);
    }, [loadStation]);

    return (
        <main className="flex justify-center pt-16 pb-12 lg:h-screen lg:overflow-hidden">
            <MainChartNew
                mikliGongStationData={stations.mikliGong.data}
                domohoniWaterLevelData={stations.domohoni.data}
                daliaStationData={stations.dalia.data}
                doaniaStationData={stations.doania.data}
                stationStatus={stations}
                onRetry={loadStation}
            />
        </main>
    );
}
