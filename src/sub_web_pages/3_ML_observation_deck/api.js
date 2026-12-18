import showLogs from "../1_reuseable_components/ShowLogs.js";

if (showLogs === true)
{
    console.log("src/sub_web_pages/3_ML_observation_deck/api.js");
}

/*
    Talks to the Flask backend in ml_backend/.
    The relative "/api/..." url works because vite.config.js proxies /api to Flask.
*/
export async function predictFile(file)
{
    const form = new FormData();
    form.append("file", file);

    let response;
    try
    {
        response = await fetch("/api/model2/predict", { method: "POST", body: form });
    }
    catch
    {
        throw new Error("Could not reach the ML backend. Is it running? (npm run backend)");
    }

    let body = null;
    try
    {
        body = await response.json();
    }
    catch
    {
        // response wasn't json, handled below
    }

    if (!response.ok)
    {
        throw new Error(
            (body && (body.error || body.message))
            || `Request failed (${response.status}). Is the ML backend running? (npm run backend)`
        );
    }
    return body;
}
