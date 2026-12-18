# ML-Powered IDS (Prototype)

A web application that classifies network flows as **Normal**, **PortScan**, **Brute Force**, or **DoS/DDoS** using an ML model trained on the IDS2025 dataset. Users upload an XLSX file of network records on a dashboard page. Inference runs automatically on upload, then a stacked bar chart and a list of alerts (one per non-normal flow) are shown.

- **Backend:** Python / Flask, scikit-learn
- **Frontend:** the React/Vite site in the repo root (ML observation deck page). This folder is API only.
- **Data Input:** Uploaded files only; there is no live traffic capture in this prototype.

---

## 1. Running the program

### Prerequisites

- Python **3.10 or newer**
- `pip`
- A modern web browser (Chrome, Edge, Firefox, etc.)

### Setup

Run these from the project root (the folder containing `app.py`):

**1. Create and activate a virtual environment**

**From the directory that contains app.py**:
```powershell
# Windows
py -m venv .venv
.venv\Scripts\Activate.ps1
```

**2. Install dependencies**

```
pip install -r requirements.txt
```
Some of these may take a while (Flask and Flask-Cors in particular), as they are larger dependencies.

### Run

```
python app.py
```
(or `npm run backend` from the repo root)

On startup the log should show `Loaded random forest (70 features, ...)`. The server listens on `http://127.0.0.1:5000`.

### Using the program

1. Start the website too (`npm run dev` in the repo root) and open the **ML observation deck** page. (Flask itself no longer serves a page; `http://127.0.0.1:5000/health` just reports ok.)
2. Click **Input Data** and choose an `.xlsx` file. There is a `input_data_files/test_data.xlsx` file in the `ML-IDS/` directory for you to use. You can also download network data from https://data.mendeley.com/datasets/pkskt3fv3v/1 if you want to test a large amount. ML inference starts as soon as the file is chosen.
3. The bar chart updates with the ML classifications, the **Alerts** list fills with one row per non-normal data, and the status line next to the button reports how many rows were classified or skipped.

### Run the tests

```
python -m pytest
```

The suite has 14 tests and takes a few seconds to run. Tests are stored in the `tests/` directory.

---

## 2. Dependencies

| Package | Version | Used for |
|---|---|---|
| Flask | >= 3.0, < 4.0 | Web framework, serves the API |
| Flask-Cors | >= 4.0 | Cross-origin access for the backend |
| python-dotenv | >= 1.0, < 2.0 | Loads settings from `.env` |
| numpy | >= 1.26 | Numeric arrays |
| pandas | >= 2.1 | Reading and cleaning uploaded files |
| openpyxl | >= 3.1 | Reading `.xlsx` uploads |
| scikit-learn | == 1.9.1 | Random Forest. Must match the version the model was saved with |
| joblib | >= 1.3 | Loading the model file |
| pytest | >= 8.0 | Running the test suite |

---

## 3. Known limitations and problems

**Model and accuracy**

- **Closed-set classifier.** The model only knows four classes. Other attack types are forced into the nearest of the four.
- **Reported accuracy comes from training time, not from this app.** On its held-out test split the Random Forest scored about 98.6% accuracy and 0.988 F-score.
- **Timestamp, Source IP, and Destination IP** are empty for the testing data provided; those fields only work in an environment with live network traffic.

