# README.md

## how run
```bash
npm install
npm run dev
```
That's everything, including the ML observation deck. The ML model runs inside the browser
(no server), so it also works on GitHub Pages.

On the deck, click **Input Data** and pick `ml_backend/test_data.xlsx` (or any .csv/.xlsx
with the model's 70 feature columns). The first upload downloads the ~27 MB model, later ones are instant.

## deploying (GitHub Pages)
Pushing to `master` runs `.github/workflows/deploy.yml`, which builds and publishes the site.
The site lives at `/educational_ML_powered_ids/`, which is set in `vite.config.js` (`base`) and `src/App.jsx` (`basename`).
Change both if the repo is ever renamed.

## how the ML observation deck works
- `src/sub_web_pages/3_ML_observation_deck/` - the page.
  - `inference.js` reads the csv/xlsx, checks the columns, and runs the model with onnxruntime-web (WebAssembly).
  - `modelFeatures.json` - the 70 column names the model needs + its 4 class names.
- `public/models/random_forest.onnx` - the model. It is the original scikit-learn random forest converted to ONNX.
- `ml_backend/` - the original Python side. **Not needed to run the site.** It is kept because it
  holds the source model (`random_forest.joblib`), the script that makes the .onnx file, and `test_data.xlsx`.
  - If the model is ever retrained: replace the .joblib, then `cd ml_backend && python export_onnx.py`
    (needs `pip install -r requirements.txt skl2onnx onnx onnxruntime`) and commit the new .onnx and modelFeatures.json.
  - `ml_backend/app.py` is the old Flask server (`npm run backend`); nothing in the website uses it anymore.