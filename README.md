# AMR Incident Reporting (Full Stack)

This workspace contains a minimal full-stack application for reporting AMR incidents.

## Backend (Express + MongoDB)

- Folder: `backend`
- Requirements: Node.js, MongoDB (local or Atlas)

Setup:
1. cd backend
2. npm install
3. (Optional) Create a `.env` with `MONGODB_URI` if you want a non-default DB
4. Start server: `npm run dev` (requires `nodemon`) or `npm start`

API:
- POST /incidents -> create an incident
- GET /incidents -> list incidents
- PATCH /incidents/:id/status -> update status (requires RCA when resolving)

## Frontend (React)

- Folder: `frontend`

Setup:
1. cd frontend
2. npm install
3. npm start

The UI includes a form to create incidents and a list view to update status.

## Notes
- Status transitions enforced: OPEN -> IN_PROGRESS -> RESOLVED
- Resolving requires `rca` to be provided
- No authentication

