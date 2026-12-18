import showLogs from "../1_reuseable_components/ShowLogs.js";

if (showLogs === true)
{
    console.log("src/sub_web_pages/3_ML_observation_deck/StackedBarChart.jsx");
}

import { classColors, classNames } from "./classInfo.js";

// One horizontal bar split by class. classCounts looks like {"Normal": 120, "PortScan": 3, ...}
function StackedBarChart({ classCounts })
{
    const total = classNames.reduce((sum, name) => sum + (classCounts?.[name] || 0), 0);

    return (
        <div className="ml_observation_deck__chart">

            <h2 className="ml_observation_deck__section_title">Network Traffic by Type</h2>

            <div className="ml_observation_deck__chart_legend">
                {classNames.map((name) => (
                    <span key={name} className="ml_observation_deck__chart_legend_item">
                        <span
                            className="ml_observation_deck__chart_legend_swatch"
                            style={{ backgroundColor: classColors[name] }}
                        />
                        {name}
                    </span>
                ))}
            </div>

            {total === 0 ? (
                <p className="ml_observation_deck__chart_empty">
                    No data yet. Upload a file to see results.
                </p>
            ) : (
                <div className="ml_observation_deck__chart_bar">
                    {classNames.map((name) => {
                        const value = classCounts[name] || 0;
                        if (value === 0) return null;
                        const percent = (value / total) * 100;
                        return (
                            <div
                                key={name}
                                className="ml_observation_deck__chart_segment"
                                style={{ width: `${percent}%`, backgroundColor: classColors[name] }}
                                title={`${name}: ${value.toLocaleString()} (${percent.toFixed(1)}%)`}
                            >
                                {percent >= 12
                                    ? `${value.toLocaleString()} (${percent.toFixed(0)}%)`
                                    : percent >= 5
                                        ? `${percent.toFixed(0)}%`
                                        : ""}
                            </div>
                        );
                    })}
                </div>
            )}

        </div>
    );
}

export default StackedBarChart;
