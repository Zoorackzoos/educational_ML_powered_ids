import showLogs from "../1_reuseable_components/ShowLogs.js";

if (showLogs === true)
{
    console.log("src/sub_web_pages/3_ML_observation_deck/AlertsTable.jsx");
}

// [field name in the backend's alert object, column heading, info popup key (if any)]
const columns = [
    ["timestamp", "Timestamp", null],
    ["protocol", "Protocol", "protocol"],
    ["event_type", "Event Type", null],
    ["source_ip", "Source IP", "ip"],
    ["source_port", "Source Port", "port"],
    ["destination_ip", "Destination IP", null],
    ["destination_port", "Destination Port", null],
];

function AlertsTable({ alerts, totalAlerts, onInfoClick })
{
    return (
        <div className="ml_observation_deck__alerts">

            <div className="ml_observation_deck__alerts_header">
                <h2 className="ml_observation_deck__section_title">Alerts</h2>
                <span className="ml_observation_deck__alerts_total">
                    Total: {totalAlerts.toLocaleString()}
                </span>
            </div>

            <div className="ml_observation_deck__alerts_scroll">
                <table className="ml_observation_deck__alerts_table">

                    <thead>
                        <tr>
                            {columns.map(([field, heading, infoKey]) => (
                                <th key={field}>
                                    {heading}
                                    {infoKey && (
                                        <button
                                            type="button"
                                            className="ml_observation_deck__info_button"
                                            aria-label={`About ${heading}`}
                                            onClick={() => onInfoClick(infoKey)}
                                        >
                                            i
                                        </button>
                                    )}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody>
                        {alerts.length === 0 ? (
                            <tr>
                                {columns.map(([field]) => <td key={field}>---</td>)}
                            </tr>
                        ) : (
                            alerts.map((alert) => (
                                <tr key={alert.row}>
                                    {columns.map(([field]) => {
                                        const value = alert[field];
                                        const empty = value === null || value === undefined || value === "";
                                        return <td key={field}>{empty ? "---" : String(value)}</td>;
                                    })}
                                </tr>
                            ))
                        )}
                    </tbody>

                </table>
            </div>

        </div>
    );
}

export default AlertsTable;
