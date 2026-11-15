"use client";

import React from 'react';

import { format, addDays } from 'date-fns';

import dynamic from "next/dynamic";
import useChartHeight from "@/app/components/Chart/useChartHeight";
import {convertToGMTPlus6} from "@/utils/convertToUtc";
const Plot = dynamic(() => import("react-plotly.js"), { ssr: false, })

const LineChartWithDangerLine = ({chart_data, title, hfl, danger, warning, paperColor}) => {
    const chartHeight = useChartHeight();

    // Check if chart_data is empty
    if (!chart_data || chart_data.length === 0) {
        return (
            <div className="w-full rounded-lg relative flex items-center justify-center" style={{ height: chartHeight + 'px', backgroundColor: paperColor}}>
                No data available for {title}.
            </div>
        );
    }

    // Convert datetime values in the data array to GMT+6
    const data = chart_data.map(entry => {
        return {
            ...entry,
            "id": {
                ...entry?.id,
                // "dataTime": convertToGMTPlus6(entry.id.dataTime)
                "dataTime": entry?.id?.dataTime
            }
        };
    });

    // console.log("data", data[0])

    const charData = [
        {
            x: data.map(item => item?.id?.dataTime),
            y: data.map(item => item?.dataValue),
            type: 'scatter',
            mode: 'lines+markers',
            line: {color: 'green',},
            name: 'Measured Water Level',
        },
        {
            x: [data[0]?.id?.dataTime, data[data.length - 1]?.id?.dataTime],
            y: [warning, warning], // Danger line y-values
            type: 'scatter',
            mode: 'lines+markers',
            line: {color: 'yellow'},
            name: 'Warning',
        },
        {
            x: [data[0]?.id?.dataTime, data[data.length - 1]?.id?.dataTime],
            y: [danger, danger], // Danger line y-values
            type: 'scatter',
            mode: 'lines+markers',
            line: {color: '#FFCC00'},
            name: 'Danger',
        },
        {
            x: [data[0]?.id?.dataTime, data[data.length - 1]?.id?.dataTime],
            y: [hfl, hfl], // Danger line y-values
            type: 'scatter',
            mode: 'lines+markers',
            line: {color: 'red'},
            name: 'HFL',
        },
        // Add a trace for the warning when line is above HFL
        // {
        //     x: data.map(item => item.id.dataTime),
        //     y: data.map(item => item.dataValue > 65.62 ? item.dataValue : null), // Null values where no warning
        //     type: 'scatter',
        //     mode: 'markers',
        //     marker: { color: 'red', size: 8, symbol: 'triangle-up' },
        //     name: 'Above HFL',
        // },
    ];

    // const charData = []

    const layout = {
        title: title,
        autosize: true,
        height: chartHeight,
        xaxis: {
            tickmode: 'linear',
            tickformat: '%d %b %Y',
            hoverformat: '%d %b %Y %H:%M:%S',
            automargin: true,
            nticks: 10,
            tickfont: { size: 10 }
        },
        yaxis: {title: 'Water Level (m)'},
        legend: {
            // x: 0.3,
            // y: 1.50,
            orientation: 'h',
        },
        paper_bgcolor: paperColor,
        margin: {
            l: 60,  // Adjust the left margin (in pixels)
            r: 60,  // Adjust the right margin (in pixels)
            t: 40,  // Adjust the top margin (in pixels)
            b: 80,  // Increase bottom margin for rotated labels
        },
    };

    const config = {
        responsive: true,
        displayModeBar: false,
        scrollZoom: false
    }

    return (
        <div className="w-full rounded-lg relative">
            <Plot
                data={charData}
                layout={layout}
                style={{width: '100%', height: chartHeight + 'px'}}
                useResizeHandler
                config={config}
            />
        </div>
    );
};

export default LineChartWithDangerLine;