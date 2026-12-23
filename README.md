# Campus Compass

Smart campus navigation website for N G Patel Polytechnic.

## Current version: Live Server + Student/Admin Login

This version adds role-based login while keeping the existing campus map/design unchanged.

### Login credentials

**Student**
- Username: `student`
- Password: `student123`

**Admin**
- Username: `admin`
- Password: `admin123`

Students can use the campus features. The Admin menu is shown only after an administrator logs in.

### Run with VS Code Live Server

1. Extract the ZIP.
2. Open the `campus-compass` folder in VS Code.
3. Open `frontend/index.html`.
4. Right-click it and choose **Open with Live Server**.
5. The login screen will appear first.

No Python or Flask server is required for this login version.

> Note: Because this is a Live Server/front-end-only demo, credentials and session state are stored in the browser's localStorage. This is suitable for a college project/demo, not production security.

## Map graphics update

The Campus Map page now has illustrated buildings (tiled roofs, lit windows, doors, rooftop details), a striped playground with running track, a canteen awning, a parking lot with cars, a main-entrance gate, driving cars on the roads, trees and a flower garden. All zone positions and sizes are unchanged.

Everything on the map is clickable: buildings, the roads/roundabout, the walking pathway and the garden open a details panel, and the legend chips and "Quick jump" buttons do the same. Hover shows a tooltip, and the selected item is highlighted.
