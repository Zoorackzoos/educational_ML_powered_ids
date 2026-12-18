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

const inputDatafilesMap = import.meta.glob("../../../ml_backend/input_data_files/*", { eager: true, query: '?url', import: 'default' });

function MLObservationDeck({ darkMode, setDarkMode })
{
    if (showLogs === true)
    {
        console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx --> MLObservationDeck");
    }

    const fileInputRef = useRef(null);

    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState({ message: "Your data input feedback will appear here!", isError: false });
    const [result, setResult] = useState(null);      // whatever the backend sent back
    const [openInfo, setOpenInfo] = useState(null);  // key into infoPopups, or null

    // from the dropdown of data that comes from the website, not the user
    const [selectedWebsiteInputData,setSelectedWebsiteInputData] = useState("test_data_1.xlsx");

    async function handleFileChosen(
        event,
        webDataBool=false
    )
    {
        console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx --> MLObservationDeck --> handleFileChosen")
        console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx --> MLObservationDeck --> handleFileChosen --> event =",event)

        let file;

        if (webDataBool === false)
        {
            console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx --> MLObservationDeck --> handleFileChosen --> taking in user data...")
            file = event.target.files[0];
            if (!file) return;
            console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx --> MLObservationDeck --> handleFileChosen --> file =",file)
        }
        else // (webDataBool === true)
        {
            console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx --> MLObservationDeck --> handleFileChosen --> taking in website data...")

            // Get an array of all resolved file URLs in that folder
            const fileUrls = Object.values(inputDatafilesMap);

            if (fileUrls.length === 0) return;

            // Fetch the first file that matches the name of selectedWebsiteInputData
            let correctFilePathURL = "ml_backend/input_data_files/test_data_1.xlsx";
            try
            {
                const beginningPieceOfPath = "src/sub_web_pages/3_ML_observation_deck/";
                for(let i=0; i < fileUrls.length; i++)
                {
                    console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx --> MLObservationDeck --> handleFileChosen --> fileUrls[i].toString() =",fileUrls[i].toString());
                    const fullPathName = beginningPieceOfPath + selectedWebsiteInputData;
                    if (fullPathName === fileUrls[i].toString())
                    {
                        correctFilePathURL = fileUrls[i].toString();
                    }
                }
            } catch( error )
            {
                if (error.code === 'ENOENT')
                {
                    console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx --> MLObservationDeck --> handleFileChosen --> File not found. defaulting to \"test_data_1\"");
                }
            }

            const response = await fetch(correctFilePathURL);
            const blob = await response.blob();
            const fileName = correctFilePathURL.split('/').pop();

            file = new File([blob], fileName, { type: blob.type });
            console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx --> MLObservationDeck --> handleFileChosen --> file =",file)
        }

        setIsLoading(true);
        setStatus({ message: `Reading ${file.name}...`, isError: false });

        try
        {
            console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx --> MLObservationDeck --> handleFileChosen --> try branch...");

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
            console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx --> MLObservationDeck --> handleFileChosen --> catch branch...")

            console.error(error);
            setStatus({ message: error.message, isError: true });
        }
        finally
        {
            console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx --> MLObservationDeck --> handleFileChosen --> finally branch...")

            setIsLoading(false);
            event.target.value = "";  // so choosing the same file again still fires onChange
        }
    }

    async function changePrePackagedWebsite(event)
    {
        console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx --> MLObservationDeck --> changePrePackagedWebsite");
        console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx --> MLObservationDeck --> event.target.value =",event.target.value);
        setSelectedWebsiteInputData(event.target.value);
    }

    async function handlePrePackagedWebsiteData()
    {
        console.log("src/sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx --> MLObservationDeck --> handlePrePackagedWebsiteData");
        handleFileChosen(event,true);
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
                            value = {selectedWebsiteInputData}
                            onChange = {changePrePackagedWebsite}
                        >
                            <option>test_data_1.xlsx</option>
                            <option>IDS2025.xlsx</option>
                        </select>
                        <button
                            type="button"
                            className="ml_observation_deck__upload_button"
                            disabled={isLoading}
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
