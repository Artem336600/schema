"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const body_parser_1 = __importDefault(require("body-parser"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const generator_1 = require("./generator");
const compiler_1 = require("./compiler");
const db_1 = require("./db");
const app = (0, express_1.default)();
const PORT = 3001;
app.use((0, cors_1.default)());
app.use(body_parser_1.default.json());
const DATA_DIR = path_1.default.join(__dirname, '../data');
if (!fs_1.default.existsSync(DATA_DIR)) {
    fs_1.default.mkdirSync(DATA_DIR);
}
// Endpoint: /generate
app.post('/generate', (req, res) => {
    try {
        const { skills, weights } = req.body; // Expect { skills: Skill[], weights: Record<string, number> }
        if (!skills || !Array.isArray(skills)) {
            res.status(400).json({ error: 'Invalid skills input' });
            return;
        }
        const visualModel = (0, generator_1.generateSkeleton)({
            skills,
            weights: weights || {},
            dbQuestions: db_1.MOCK_DB_QUESTIONS
        });
        const machineModel = (0, compiler_1.compile)(visualModel);
        res.json({
            visual: visualModel,
            machine: machineModel
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Generation failed' });
    }
});
// Endpoint: /compile
app.post('/compile', (req, res) => {
    try {
        const { visual } = req.body;
        if (!visual) {
            res.status(400).json({ error: 'Missing visual model' });
            return;
        }
        const machineModel = (0, compiler_1.compile)(visual);
        res.json({ machine: machineModel });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Compilation failed' });
    }
});
// Endpoint: /save
app.post('/save', (req, res) => {
    try {
        const { visual, machine, version } = req.body;
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `model_${version || 'v1'}_${timestamp}.json`;
        const filePath = path_1.default.join(DATA_DIR, filename);
        const data = JSON.stringify({ visual, machine }, null, 2);
        fs_1.default.writeFileSync(filePath, data);
        res.json({ success: true, filename });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Save failed' });
    }
});
// Endpoint: /models (List models)
app.get('/models', (req, res) => {
    try {
        const files = fs_1.default.readdirSync(DATA_DIR).filter(f => f.endsWith('.json'));
        res.json({ files });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to list models' });
    }
});
// Endpoint: /model/:filename (Load model)
app.get('/model/:filename', (req, res) => {
    try {
        const { filename } = req.params;
        const filePath = path_1.default.join(DATA_DIR, filename);
        if (!fs_1.default.existsSync(filePath)) {
            res.status(404).json({ error: 'Model not found' });
            return;
        }
        const content = fs_1.default.readFileSync(filePath, 'utf-8');
        const data = JSON.parse(content);
        res.json(data);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to load model' });
    }
});
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
