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
import { attackDescriptions, infoPopups } from "./classInfo.js";

/*
    The pre-packaged data files from ml_backend/input_data_files/.

    Vite turns each file into a url that works both in `npm run dev` and in the built site
    (on GitHub Pages the file gets a new hashed name, which is why the url has to come from here
    instead of being typed out by hand).

    The glob gives an object like:
    { "../../../ml_backend/input_data_files/test_data_1.xlsx": "/educational_ids/assets/test_data_1-AbC123.xlsx", ... }
    so it's turned into a list like [{name: "test_data_1.xlsx", url: "..."}, ...]

    To add another file: drop it in ml_backend/input_data_files/. It shows up in the dropdown by itself.
*/
const inputDataFilesGlob = import.meta.glob(
    "../../../ml_backend/input_data_files/*",
    { eager: true, query: '?url', import: 'default' }
);

const websiteInputDataFiles = Object.entries(inputDataFilesGlob).map(
    ([path, url]) => ({ name: path.split('/').pop(), url })
);

function MLObservationDeck({ darkMode, setDarkMode })
{
    if (showLogs === true)
    {
        console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx --> MLObservationDeck");
    }

    const fileInputRef = useRef(null);

    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState({ message: "Your data input feedback will appear here!", isError: false });
    const [result, setResult] = useState(null);      // whatever the model sent back
    const [openInfo, setOpenInfo] = useState(null);  // key into infoPopups, or null

    // from the dropdown of data that comes from the website, not the user
    const [selectedWebsiteInputData, setSelectedWebsiteInputData] = useState(
        websiteInputDataFiles[0]?.name ?? ""
    );

    // runs the model on a File and shows the result. used by both the user upload and the website data.
    async function analyzeFile(file)
    {
        console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx --> MLObservationDeck --> analyzeFile --> file =", file);

        setIsLoading(true);
        setStatus({ message: `Reading ${file.name}...`, isError: false });

        try
        {
            // loaded on demand so the other pages don't download the ML code
            const { predictFile } = await import("./inference.js");
            const data = await predictFile(
                file,
                (message) => setStatus({ message, isError: false })
            );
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
        }
    }

    // data from the user's computer
    async function handleFileChosen(event)
    {
        console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx --> MLObservationDeck --> handleFileChosen");

        const file = event.target.files[0];
        if (!file) return;

        await analyzeFile(file);

        event.target.value = "";  // so choosing the same file again still fires onChange
    }

    function changePrePackagedWebsite(event)
    {
        setSelectedWebsiteInputData(event.target.value);
    }

    // data that comes with the website
    async function handlePrePackagedWebsiteData()
    {
        console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx --> MLObservationDeck --> handlePrePackagedWebsiteData");

        const chosen = websiteInputDataFiles.find((f) => f.name === selectedWebsiteInputData);
        if (!chosen)
        {
            setStatus({ message: `Could not find ${selectedWebsiteInputData} in the website's data files.`, isError: true });
            return;
        }

        setIsLoading(true);
        setStatus({ message: `Downloading ${chosen.name}...`, isError: false });

        let file;
        try
        {
            const response = await fetch(chosen.url);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const blob = await response.blob();
            file = new File([blob], chosen.name, { type: blob.type });
        }
        catch (error)
        {
            console.error(error);
            setStatus({ message: `Could not download ${chosen.name}.`, isError: true });
            setIsLoading(false);
            return;
        }

        await analyzeFile(file);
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

                <div className="ml_observation_deck__upload_bar">

                    {/* Upload bar for data that comes from the user. */}
                    <div className="ml_observation_deck__upload_bar__data_input_section">
                        <button
                            type="button"
                            className="ml_observation_deck__upload_button"
                            disabled={isLoading}
                            onClick={() => fileInputRef.current.click()}
                        >
                            Upload Data & Analyze
                        </button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".csv,.xlsx"
                            hidden
                            onChange={handleFileChosen}
                        />
                    </div>

                    {/* for data that comes pre-packaged from the website. not the user. */}
                    <div className="ml_observation_deck__upload_bar__data_input_section">
                        <select
                            value={selectedWebsiteInputData}
                            onChange={changePrePackagedWebsite}
                            disabled={isLoading}
                        >
                            {websiteInputDataFiles.map((f) => (
                                <option key={f.name} value={f.name}>{f.name}</option>
                            ))}
                        </select>
                        <button
                            type="button"
                            className="ml_observation_deck__upload_button"
                            disabled={isLoading || websiteInputDataFiles.length === 0}
                            onClick={handlePrePackagedWebsiteData}
                        >
                            Process selected data
                        </button>
                    </div>

                    <div className="ml_observation_deck__upload_bar__data_input_section">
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
