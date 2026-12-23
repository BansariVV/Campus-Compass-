from flask import Flask, jsonify, request, send_from_directory
from pathlib import Path
import json
import os

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / 'frontend'
DATA_DIR = Path(__file__).resolve().parent / 'data'
DATA_FILE = DATA_DIR / 'locations.json'

app = Flask(__name__, static_folder=str(FRONTEND_DIR), static_url_path='')

DEFAULT_LOCATIONS = [
  {"id":"library","name":"Library","building":"Chemical","floor":"2nd Floor","category":"Library","description":"The campus library is located in the Chemical Building on the second floor."},
  {"id":"admin","name":"Administration Office","building":"Electrical","floor":"Ground Floor","category":"Administration","description":"Administration Office is located on the ground floor of the Electrical Building."},
  {"id":"principal","name":"Principal's Office","building":"Electrical","floor":"Ground Floor","category":"Principal Office","description":"Principal's Office is on the right side of the Electrical Building ground floor."},
  {"id":"electrical","name":"Electrical Department","building":"Electrical","floor":"Multiple Floors","category":"Department Office","description":"Electrical Department facilities are located in the Electrical Building."},
  {"id":"mechanical","name":"Mechanical Department","building":"Mechanical","floor":"Multiple Floors","category":"Department Office","description":"Mechanical Department facilities are located in the Mechanical Building."},
  {"id":"chemical","name":"Chemical Department","building":"Chemical","floor":"Multiple Floors","category":"Department Office","description":"Chemical Department facilities are located in the Chemical Building."},
  {"id":"elabs","name":"Electrical Labs","building":"Electrical","floor":"2nd Floor","category":"Laboratory","description":"Electrical laboratories are on the second floor of the Electrical Building."},
  {"id":"mlabs","name":"Mechanical Labs","building":"Mechanical","floor":"2nd Floor","category":"Laboratory","description":"Mechanical laboratories are in the Mechanical Building."},
  {"id":"clabs","name":"Chemical Labs","building":"Chemical","floor":"Ground Floor","category":"Laboratory","description":"Chemical laboratories are located on the ground floor of the Chemical Building."},
  {"id":"classrooms","name":"Classrooms","building":"Electrical","floor":"1st Floor","category":"Classroom","description":"Classrooms are located on the first floor of the Electrical Building."},
  {"id":"washrooms","name":"Washrooms","building":"Chemical","floor":"Ground Floor","category":"Washroom","description":"Washrooms are on the ground floor/right-side area and follow the campus department layout."},
  {"id":"parking","name":"Parking","building":"Campus","floor":"Ground Level","category":"Parking","description":"Campus parking is located near the main campus access area."},
  {"id":"medical","name":"Medical Room","building":"Electrical","floor":"Ground Floor","category":"Medical Room","description":"The medical room is available on the Electrical Building ground floor."},
  {"id":"entrance","name":"Main Entrance","building":"Campus","floor":"Ground Level","category":"Other","description":"The main entrance is the primary campus entry point."}
]

def ensure_data():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not DATA_FILE.exists():
        DATA_FILE.write_text(json.dumps(DEFAULT_LOCATIONS, indent=2), encoding='utf-8')

def read_locations():
    ensure_data()
    return json.loads(DATA_FILE.read_text(encoding='utf-8'))

def write_locations(locations):
    ensure_data()
    DATA_FILE.write_text(json.dumps(locations, indent=2), encoding='utf-8')

@app.get('/api/health')
def health():
    return jsonify({"status": "ok", "service": "Campus Compass Flask Backend"})

@app.get('/api/locations')
def get_locations():
    return jsonify(read_locations())

@app.post('/api/locations')
def add_location():
    data = request.get_json(silent=True)
    if not data or not data.get('name') or not data.get('building') or not data.get('floor'):
        return jsonify({"error": "Name, building and floor are required"}), 400
    locations = read_locations()
    locations.append(data)
    write_locations(locations)
    return jsonify(data), 201

@app.put('/api/locations')
def replace_locations():
    data = request.get_json(silent=True)
    if not isinstance(data, list):
        return jsonify({"error": "Expected an array of locations"}), 400
    write_locations(data)
    return jsonify(data)

@app.put('/api/locations/<location_id>')
def update_location(location_id):
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "JSON body is required"}), 400
    locations = read_locations()
    for i, location in enumerate(locations):
        if location.get('id') == location_id:
            data['id'] = location_id
            locations[i] = data
            write_locations(locations)
            return jsonify(data)
    return jsonify({"error": "Location not found"}), 404

@app.delete('/api/locations/<location_id>')
def delete_location(location_id):
    locations = read_locations()
    updated = [x for x in locations if x.get('id') != location_id]
    if len(updated) == len(locations):
        return jsonify({"error": "Location not found"}), 404
    write_locations(updated)
    return jsonify({"message": "Location deleted"})

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def frontend(path):
    requested = FRONTEND_DIR / path if path else FRONTEND_DIR / 'index.html'
    if requested.is_file():
        return send_from_directory(FRONTEND_DIR, path if path else 'index.html')
    return send_from_directory(FRONTEND_DIR, 'index.html')

if __name__ == '__main__':
    ensure_data()
    port = int(os.environ.get('PORT', 5000))
    app.run(host='127.0.0.1', port=port, debug=True)
