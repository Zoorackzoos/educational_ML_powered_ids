# README.md

## What is this project
This is a educational machine learning powered IDS! You can use it to learn about cybersecurity and also observe what is malicious or benign (not malicious) internet traffic by using our machine learning model. 
  
View the web page [here](https://zoorackzoos.github.io/educational_ML_powered_ids/)!

## how run
The ML observation deck needs the Python backend running next to the website,
so there are two terminals. Every other page works with just `npm run dev`.

**One-time setup**
```bash
npm install

# from the ml_backend folder
cd ml_backend
py -m venv .venv                  # Windows (mac/linux: python3 -m venv .venv)
.venv\Scripts\Activate.ps1       # Windows (mac/linux: source .venv/bin/activate)
pip install -r requirements.txt
cd ..
```

**Every time**
```bash
# terminal 1 - the ML model (Flask, http://127.0.0.1:5000), venv must be active
npm run backend

# terminal 2 - the website (Vite)
npm run dev
```
Then open the Vite link and go to *ML observation deck*. Click **Input Data** and pick
`ml_backend/test_data.xlsx` (or any .csv/.xlsx with the model's 70 feature columns).

If the deck says it can't reach the backend, terminal 1 isn't running.

## how the ML observation deck is wired up
- `src/sub_web_pages/3_ML_observation_deck/` - the React page (upload, bar chart, alerts table, "i" popups).
- `ml_backend/` - the Flask API + random forest model. Details/limitations in `ml_backend/README.md`.
- `vite.config.js` forwards any `/api/...` request from the website to Flask, so the page just calls `/api/model2/predict`.
- Backend tests: `cd ml_backend && python -m pytest`