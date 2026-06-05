# NovaFab OEE — Headphone Production-Line Simulator

A React (Vite) application that simulates a headphone production line, tracks **OEE = Availability × Efficiency × Quality**, and runs **in-browser ML** over a CSV you upload. Visual style modeled on an Industry 4.0 enterprise operations portal.

## Features

- **Home** → enterprise console landing (OEE / MES / BOM modules, live event ticker).
- **OEE Analysis Dashboard**
  - KPI cards: **Availability, Efficiency, Quality** + composite **OEE** (with sparklines).
  - **Time controls** — play / pause / step / scrub / speed to simulate the line across the shift timeline.
  - **Production-line simulation** — 8 stations that light up and flag faults from the current interval's data.
  - **Sensor data** under **progressive disclosure** (collapsed by default).
  - **MES** parameters (work orders, machine OEE, downtime, quality holds, traceability) and **BOM** parameters (headphone bill of materials).
- **CSV upload** with **fully generic auto-detect** — columns are profiled (numeric / datetime / categorical) and auto-mapped to A/P/Q, time, shift, units, etc. You can re-map any column.
- **Machine learning** (no external service — pure JS in the browser):
  1. **OEE forecast** — Holt's linear exponential smoothing with an ~80% confidence band.
  2. **Predicted vs actual OEE** — multiple linear regression with R², RMSE, and standardized feature importance.
  3. **Root-cause classifier** — logistic regression predicting low-OEE intervals, ranking the driving signals, plus defect-reason contribution.

## Run it

```bash
npm install
npm run dev      # opens http://localhost:5173
```

Build for production: `npm run build` then `npm run preview`.

## Data

A sample dataset ships at `public/sample_oee.csv` (7 days of hourly headphone-line data across 3 shifts). Click **Load sample** in the app, or drop your own CSV. Any CSV works — the app auto-detects columns; map them in the **Data source** panel if names differ.

Suggested columns (auto-detected by name, but optional): `timestamp`, `shift`, `availability`, `performance`, `quality`, `units_produced`, `passed`, `failed`, and any defect-reason columns (e.g. `left_ear_distortion_fail`). Availability/Performance/Quality may be 0–1 or 0–100.

## Structure

```
src/
  pages/        Home.jsx · Dashboard.jsx
  components/   Header, LiveTicker, Uploader, KpiCard, TimeControls,
                ProductionLine, Disclosure, MesBom, MlPanels
  utils/        csv.js (parse + auto-detect) · ml.js (forecast/regression/logistic) · oee.js
  context/      DataContext.jsx (shared data + column mapping)
```
