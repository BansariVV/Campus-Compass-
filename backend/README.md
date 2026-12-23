# Campus Compass - Python + Flask Backend

The Campus Compass backend is built with **Python and Flask**.

## Structure
- `app.py` - Flask server and REST API
- `data/locations.json` - central location data file
- `requirements.txt` - Python dependency

## API endpoints
- `GET /api/health` - check backend status
- `GET /api/locations` - get all locations
- `POST /api/locations` - add a location
- `PUT /api/locations` - replace all locations
- `PUT /api/locations/<id>` - update one location
- `DELETE /api/locations/<id>` - delete one location

## Run
Open a terminal in the `backend` folder and run:

```bash
pip install -r requirements.txt
python app.py
```

Then open:

`http://127.0.0.1:5000`

Do **not** use Live Server for this version. Flask serves the frontend and API together.

## Architecture
Frontend (HTML + CSS + JavaScript) → Flask REST API → Python → `locations.json`
