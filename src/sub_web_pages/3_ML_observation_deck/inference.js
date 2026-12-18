import showLogs from "../1_reuseable_components/ShowLogs.js";

if (showLogs === true)
{
    console.log("src/sub_web_pages/3_ML_observation_deck/inference.js");
}

/*
    Runs the random forest entirely in the browser (no server).

    file chosen -> read rows (csv/xlsx) -> check columns -> numbers ->
    ONNX model (onnxruntime-web, WebAssembly) -> class counts + alerts

    The model file (public/models/random_forest.onnx) is made from the original scikit-learn
    model by ml_backend/export_onnx.py. This file is a JavaScript port of the old Flask code
    (ml_backend/backend/utils/ and services/model2_service.py).
*/

import * as ort from "onnxruntime-web/wasm";
import wasmUrl from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";
import Papa from "papaparse";
import { readSheet } from "read-excel-file/universal-single-thread";

import modelInfo from "./modelFeatures.json";

const FEATURES = modelInfo.features;
const CLASS_NAMES = modelInfo.class_names;

const ALLOWED_EXTENSIONS = ["csv", "xlsx"];
const MAX_ROWS = 100000;
const MAX_ALERTS = 1000;
const NORMAL_CLASS = "Normal";
const CHUNK_ROWS = 5000;   // rows given to the model at a time, so the page can keep updating

// the optional columns shown in the alerts table, and the header names that can hold them
const FIELD_ALIASES = {
    timestamp: ["timestamp"],
    protocol: ["protocol"],
    source_ip: ["source ip", "src ip"],
    source_port: ["source port", "src port"],
    destination_ip: ["destination ip", "dst ip"],
    destination_port: ["destination port", "dst port"],
};

// errors with a message that is fine to show the user as-is
class ValidationError extends Error {}

/* ---------------------------------------------------------------- model */

let sessionPromise = null;

function loadModel()
{
    if (!sessionPromise)
    {
        // GitHub Pages can't send the headers multi-threaded wasm needs, so stay single-threaded.
        ort.env.wasm.numThreads = 1;
        ort.env.wasm.wasmPaths = { wasm: wasmUrl };

        const modelUrl = `${import.meta.env.BASE_URL}models/random_forest.onnx`;
        sessionPromise = ort.InferenceSession.create(modelUrl)
            .catch((error) =>
            {
                sessionPromise = null;  // allow a retry
                console.error(error);
                throw new Error("Could not load the ML model file. Check your connection and try again.");
            });
    }
    return sessionPromise;
}

/* ---------------------------------------------------------- reading files */

function getExtension(name)
{
    return name.includes(".") ? name.split(".").pop().toLowerCase() : "";
}

function parseCsv(file)
{
    return new Promise((resolve, reject) =>
    {
        Papa.parse(file, {
            skipEmptyLines: true,
            complete: (results) => resolve(results.data),
            error: reject,
        });
    });
}

// returns {headers: [...], rows: [[...], ...]}
async function readUpload(file)
{
    const extension = getExtension(file.name);
    if (!ALLOWED_EXTENSIONS.includes(extension))
    {
        throw new ValidationError(
            `Unsupported file type '.${extension}'. Allowed: .csv, .xlsx.`
        );
    }

    let table;
    try
    {
        table = extension === "csv" ? await parseCsv(file) : await readSheet(file, { worker: false });
    }
    catch (error)
    {
        console.warn(error);
        throw new ValidationError(
            `Could not read the file. Make sure it is a valid ${extension.toUpperCase()} file.`
        );
    }

    if (!table || table.length < 2)
    {
        throw new ValidationError("The file contains no data rows.");
    }
    if (table.length - 1 > MAX_ROWS)
    {
        throw new ValidationError(`File has more than ${MAX_ROWS.toLocaleString()} rows.`);
    }

    const headers = table[0].map((header) => String(header ?? "").trim());
    return { headers, rows: table.slice(1) };
}

/* ------------------------------------------------------------ preprocessing */

function toNumber(value)
{
    if (value === null || value === undefined) return NaN;
    if (typeof value === "string" && value.trim() === "") return NaN;
    return Number(value);
}

// finds each feature column, then turns every row into numbers.
// rows with a missing / non-numeric / infinite value are skipped, like the old backend did.
function prepareFeatures(headers, rows)
{
    const missing = FEATURES.filter((feature) => !headers.includes(feature));
    if (missing.length > 0)
    {
        const shown = missing.slice(0, 10).join(", ");
        const more = missing.length > 10 ? ` (and ${missing.length - 10} more)` : "";
        throw new ValidationError(`Missing ${missing.length} required column(s): ${shown}${more}.`);
    }

    const duplicates = FEATURES.filter((feature) => headers.indexOf(feature) !== headers.lastIndexOf(feature));
    if (duplicates.length > 0)
    {
        throw new ValidationError(`Duplicate column(s) in file: ${duplicates.sort().join(", ")}.`);
    }

    const columnIndexes = FEATURES.map((feature) => headers.indexOf(feature));
    const validPositions = [];
    const skippedPositions = [];
    const values = new Float32Array(rows.length * FEATURES.length);  // only the first valid rows are filled in

    rows.forEach((row, position) =>
    {
        const offset = validPositions.length * FEATURES.length;
        for (let k = 0; k < columnIndexes.length; k++)
        {
            const number = Math.fround(toNumber(row[columnIndexes[k]]));  // fround: 32-bit, like the model
            if (!Number.isFinite(number))
            {
                skippedPositions.push(position);
                return;
            }
            values[offset + k] = number;
        }
        validPositions.push(position);
    });

    if (validPositions.length === 0)
    {
        throw new ValidationError(
            "No usable rows: every row has missing, non-numeric, or infinite values."
        );
    }

    return { values, validPositions, skippedPositions };
}

/* ----------------------------------------------------------------- alerts */

function cleanValue(value)
{
    if (value === null || value === undefined) return null;
    if (value instanceof Date) return value.toISOString();
    if (typeof value === "number") return Number.isFinite(value) ? value : null;
    if (typeof value === "boolean") return value;
    const text = String(value).trim();
    return text === "" ? null : text;
}

function buildAlerts(headers, rows, validPositions, labels, confidences)
{
    const lowerHeaders = headers.map((header) => header.toLowerCase());
    const fieldColumns = {};
    for (const [field, aliases] of Object.entries(FIELD_ALIASES))
    {
        const index = lowerHeaders.findIndex((header) => aliases.includes(header));
        fieldColumns[field] = index;  // -1 if the file doesn't have it
    }

    const alerts = [];
    let totalAlerts = 0;
    labels.forEach((label, i) =>
    {
        if (label === NORMAL_CLASS) return;
        totalAlerts++;
        if (alerts.length >= MAX_ALERTS) return;

        const position = validPositions[i];
        const alert = {
            row: position + 1,
            event_type: label,
            confidence: Math.round(confidences[i] * 10000) / 10000,
        };
        for (const [field, index] of Object.entries(fieldColumns))
        {
            alert[field] = index === -1 ? null : cleanValue(rows[position][index]);
        }
        alerts.push(alert);
    });

    return { alerts, totalAlerts };
}

/* ------------------------------------------------------------------- main */

const nextFrame = () => new Promise((resolve) => setTimeout(resolve, 0));

/*
    Classifies every row of a csv/xlsx file.
    onProgress(message) is called with short status text while it works.
    Returns {class_counts, total_rows, scored_rows, skipped_rows, total_alerts, alerts_truncated, alerts}.
*/
export async function predictFile(file, onProgress = () => {})
{
    onProgress(`Reading ${file.name}...`);
    const { headers, rows } = await readUpload(file);
    const { values, validPositions, skippedPositions } = prepareFeatures(headers, rows);

    onProgress("Loading the ML model (first time only, about 27 MB)...");
    const session = await loadModel();
    const inputName = session.inputNames[0];
    const probabilityName = session.outputNames.find((name) => name.toLowerCase().includes("prob"))
        ?? session.outputNames[1];

    const scoredRows = validPositions.length;
    const labels = new Array(scoredRows);
    const confidences = new Array(scoredRows);
    const classCounts = Object.fromEntries(CLASS_NAMES.map((name) => [name, 0]));

    for (let start = 0; start < scoredRows; start += CHUNK_ROWS)
    {
        onProgress(`Running inference on ${file.name} (${start.toLocaleString()} / ${scoredRows.toLocaleString()} rows)...`);
        await nextFrame();

        const count = Math.min(CHUNK_ROWS, scoredRows - start);
        const chunk = values.subarray(start * FEATURES.length, (start + count) * FEATURES.length);
        const input = new ort.Tensor("float32", chunk, [count, FEATURES.length]);
        const output = await session.run({ [inputName]: input });
        const probabilities = output[probabilityName].data;

        for (let i = 0; i < count; i++)
        {
            let best = 0;
            for (let c = 1; c < CLASS_NAMES.length; c++)
            {
                if (probabilities[i * CLASS_NAMES.length + c] > probabilities[i * CLASS_NAMES.length + best])
                {
                    best = c;
                }
            }
            labels[start + i] = CLASS_NAMES[best];
            confidences[start + i] = probabilities[i * CLASS_NAMES.length + best];
            classCounts[CLASS_NAMES[best]]++;
        }
    }

    const { alerts, totalAlerts } = buildAlerts(headers, rows, validPositions, labels, confidences);

    return {
        total_rows: rows.length,
        scored_rows: scoredRows,
        skipped_rows: skippedPositions.length,
        class_counts: classCounts,
        total_alerts: totalAlerts,
        alerts_truncated: totalAlerts > alerts.length,
        alerts,
    };
}
