import React from "react";

const RainFall = () => {
    return (
        <div className="w-full h-full">
            <iframe
                src="https://instant.bmd.gov.bd/weather_map_teesta"
                title="Weather Map Fulgazi in flood monitor app."
                className="block w-full h-full border-0"
            ></iframe>
        </div>
    )
}

export default RainFall;
