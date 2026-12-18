import showLogs from "../1_reuseable_components/ShowLogs.js";

if (showLogs === true)
{
    console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx");
}

import { useRef, useState } from 'react';

import '../../App.css';
import NavigationBar from "../1_reuseable_components/NavigationBar.jsx";
import StackedBarChart from "./StackedBarChart.jsx";
import AlertsTable from "./AlertsTable.jsx";
import { predictFile } from "./api.js";
import { attackDescriptions, infoPopups } from "./classInfo.js";

function MLObservationDeck({ darkMode, setDarkMode })
{
    if (showLogs === true)
    {
        console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx --> MLObservationDeck");
    }

    const fileInputRef = useRef(null);

    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState({ message: "", isError: false });
    const [result, setResult] = useState(null);      // whatever the backend sent back
    const [openInfo, setOpenInfo] = useState(null);  // key into infoPopups, or null

    async function handleFileChosen(event)
    {
        const file = event.target.files[0];
        if (!file) return;

        setIsLoading(true);
        setStatus({ message: `Running inference on ${file.name}...`, isError: false });

        try
        {
            const data = await predictFile(file);
            setResult(data);

            let message = `${data.scored_rows.toLocaleString()} flows classified from ${file.name}.`;
            if (data.skipped_rows > 0)
            {
                message += ` ${data.skipped_rows.toLocaleString()} rows skipped (missing or invalid values).`;
            }
            if (data.alerts_truncated)
            {
                message += ` Showing the first ${data.alerts.length.toLocaleString()} of ${data.total_alerts.toLocaleString()} alerts.`;
            }
            setStatus({ message, isError: false });
        }
        catch (error)
        {
            console.error(error);
            setStatus({ message: error.message, isError: true });
        }
        finally
        {
            setIsLoading(false);
            event.target.value = "";  // so choosing the same file again still fires onChange
        }
    }

    return (
        <div
            className="universal_parent_div"
            data-theme={darkMode ? "dark" : "light"}
        >
            <NavigationBar
                title="Educational ML Powered IDS - ML Observation deck"
                darkMode={darkMode}
                setDarkMode={setDarkMode}
            />

            <main className="ml_observation_deck__main_content">

                {/* Upload bar */}
                <div className="ml_observation_deck__upload_bar">
                    <button
                        type="button"
                        className="ml_observation_deck__upload_button"
                        disabled={isLoading}
                        onClick={() => fileInputRef.current.click()}
                    >
                        Input Data
                    </button>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".csv,.xlsx"
                        hidden
                        onChange={handleFileChosen}
                    />
                    <span
                        role="status"
                        className={
                            status.isError
                                ? "ml_observation_deck__status ml_observation_deck__status--error"
                                : "ml_observation_deck__status"
                        }
                    >
                        {status.message}
                    </span>
                </div>

                {/* What each attack type is */}
                <div className="ml_observation_deck__attack_cards">
                    {attackDescriptions.map((attack) => (
                        <div key={attack.name} className="ml_observation_deck__attack_card">
                            <h3>{attack.name}</h3>
                            <p>{attack.text}</p>
                        </div>
                    ))}
                </div>

                <StackedBarChart classCounts={result?.class_counts} />

                <AlertsTable
                    alerts={result?.alerts ?? []}
                    totalAlerts={result?.total_alerts ?? 0}
                    onInfoClick={setOpenInfo}
                />

            </main>

            {/* "i" button popup */}
            {openInfo && (
                <div
                    className="ml_observation_deck__modal_backdrop"
                    onClick={() => setOpenInfo(null)}
                >
                    <div
                        className="ml_observation_deck__modal"
                        role="dialog"
                        aria-modal="true"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <h2>{infoPopups[openInfo].title}</h2>
                        <p>{infoPopups[openInfo].text}</p>
                        <button
                            type="button"
                            className="ml_observation_deck__upload_button"
                            onClick={() => setOpenInfo(null)}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
}

export default MLObservationDeck;
