import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import fs from 'fs';
import path from 'path';
import { generateSkeleton } from './generator';
import { compile } from './compiler';
import { MOCK_DB_QUESTIONS } from './db';
import { VisualModel, MachineModel, Skill } from './types';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json());

const DATA_DIR = path.join(__dirname, '../data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR);
}

// Endpoint: /generate
app.post('/generate', (req, res) => {
  try {
    const { skills, weights } = req.body; // Expect { skills: Skill[], weights: Record<string, number> }
    
    if (!skills || !Array.isArray(skills)) {
       res.status(400).json({ error: 'Invalid skills input' });
       return;
    }

    const visualModel = generateSkeleton({
      skills,
      weights: weights || {},
      dbQuestions: MOCK_DB_QUESTIONS
    });

    const machineModel = compile(visualModel);

    res.json({
      visual: visualModel,
      machine: machineModel
    });
  } catch (error) {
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

    const machineModel = compile(visual);
    res.json({ machine: machineModel });
  } catch (error) {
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
    
    const filePath = path.join(DATA_DIR, filename);
    const data = JSON.stringify({ visual, machine }, null, 2);
    
    fs.writeFileSync(filePath, data);
    
    res.json({ success: true, filename });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Save failed' });
  }
});

// Endpoint: /models (List models)
app.get('/models', (req, res) => {
  try {
    const files = fs.readdirSync(DATA_DIR).filter(f => f.endsWith('.json'));
    res.json({ files });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to list models' });
  }
});

// Endpoint: /model/:filename (Load model)
app.get('/model/:filename', (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(DATA_DIR, filename);
    
    if (!fs.existsSync(filePath)) {
       res.status(404).json({ error: 'Model not found' });
       return;
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(content);
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to load model' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
