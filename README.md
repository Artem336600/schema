# Windsurf Project 3 - Interview Modeler

This project implements a system for modeling interview flows, generating skeletons based on skills, and compiling visual models to machine-executable models.

## Structure

- `src/`: Backend source code (TypeScript).
  - `types.ts`: Data models (VisualNode, MachineNode, etc.).
  - `generator.ts`: Skeleton generator logic.
  - `compiler.ts`: Visual to Machine compiler.
  - `server.ts`: Express API server.
  - `db.ts`: Mock database of questions.
- `frontend/`: React frontend application.
  - `src/App.tsx`: Visual editor using React Flow.
  - `src/api.ts`: API client.

## Setup & Run

1.  **Install Dependencies**:
    ```bash
    npm install
    cd frontend && npm install
    ```

2.  **Build Backend**:
    ```bash
    npm run build
    ```

3.  **Run Backend**:
    ```bash
    npm start
    ```
    Server runs on `http://localhost:3001`.

4.  **Run Frontend**:
    ```bash
    cd frontend
    npm start
    ```
    Frontend runs on `http://localhost:3000`.

## Usage

1.  Open the Frontend (`http://localhost:3000`).
2.  Enter skills (e.g., "javascript, react") and weights.
3.  Click **Generate Skeleton**. This calls the API, creates a linear flow of questions and checks, and displays it in the editor.
4.  You can move nodes (visual update only for now).
5.  Click **Compile to Machine** to convert the current visual state back to the machine JSON format.
6.  The Machine JSON is displayed in the sidebar.
