"use client";

import {useEffect, useState} from "react";

const DEFAULT_HEIGHT = 270;

// lg+: fit the 2x2 grid of charts in the viewport (148px = header, footer, gaps).
// Smaller screens scroll, so each chart takes ~40% of the viewport height.
function computeChartHeight() {
    if (typeof window === "undefined") return DEFAULT_HEIGHT;
    const {innerWidth, innerHeight} = window;
    const height = innerWidth >= 1024
        ? (innerHeight - 148) / 2
        : innerHeight * 0.4;
    return Math.max(220, Math.round(height));
}

// Chart height that follows the viewport. Recomputed on resize/orientation change
// (throttled to one update per animation frame).
export default function useChartHeight() {
    const [height, setHeight] = useState(DEFAULT_HEIGHT);

    useEffect(() => {
        let frame = null;
        const update = () => {
            if (frame !== null) cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                frame = null;
                setHeight(computeChartHeight());
            });
        };

        setHeight(computeChartHeight());
        window.addEventListener("resize", update);
        window.addEventListener("orientationchange", update);
        return () => {
            if (frame !== null) cancelAnimationFrame(frame);
            window.removeEventListener("resize", update);
            window.removeEventListener("orientationchange", update);
        };
    }, []);

    return height;
}
