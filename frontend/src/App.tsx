import React, { useState, useCallback, useMemo } from 'react';
import ReactFlow, { 
  addEdge, 
  Background, 
  Controls, 
  Connection, 
  Edge, 
  Node,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
  Panel
} from 'reactflow';
import 'reactflow/dist/style.css';
import { api } from './api';
import CustomNode from './CustomNode';
import './App.css';

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

function Flow() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  
  const [skillsInput, setSkillsInput] = useState('javascript, react');
  const [weightsInput, setWeightsInput] = useState('{"javascript": 1, "react": 0.8}');
  const [machineJson, setMachineJson] = useState<string>('');
  const [saveStatus, setSaveStatus] = useState('');
  const [savedFiles, setSavedFiles] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useState('');

  const nodeTypes = useMemo(() => ({ custom: CustomNode }), []);

  const onConnect = useCallback((params: Connection) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  const fetchModels = async () => {
    try {
        const data = await api.listModels();
        setSavedFiles(data.files);
        if (data.files.length > 0) setSelectedFile(data.files[0]);
    } catch (err) {
        console.error(err);
    }
  };

  // Helper to map node type to visual style
  const getVisualProps = (type: string) => {
    switch (type) {
        case 'condition': 
            return { shape: 'diamond', background: '#4caf50' }; // Green diamond
        case 'question':
            return { shape: 'rectangle', background: '#2196f3' }; // Blue rect
        case 'instruction':
            return { shape: 'rectangle', background: '#9c27b0' }; // Purple rect
        case 'start':
        case 'end':
            return { shape: 'circle', background: '#e91e63' }; // Pink circle
        default:
            return { shape: 'rectangle', background: '#555' };
    }
  };

  const handleGenerate = async () => {
    try {
      const skillsList = skillsInput.split(',').map(s => {
        const id = s.trim().toLowerCase();
        return { id, name: s.trim() };
      });
      const weights = JSON.parse(weightsInput);

      const data = await api.generate(skillsList, weights);
      
      const rfNodes = data.visual.nodes.map((n: any) => {
        // Auto-detect start/end for better styling
        let type = n.type;
        if (n.title === 'Start' || n.title === 'End') type = 'start';
        
        const { shape, background } = getVisualProps(type);

        return {
            id: n.id,
            type: 'custom',
            position: n.position,
            data: { 
                title: n.title,
                content: n.content,
                originalType: n.type,
                shape,
                background
            }
        };
      });

      const rfEdges = data.visual.edges.map((e: any) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.label,
        style: { stroke: '#fff', strokeWidth: 2 },
        labelStyle: { fill: '#fff' }
      }));

      setNodes(rfNodes);
      setEdges(rfEdges);
      setMachineJson(JSON.stringify(data.machine, null, 2));
      setSaveStatus('Generated new skeleton');

    } catch (err) {
      console.error(err);
      alert('Error generating skeleton');
    }
  };

  // ... (handleCompile, handleSave, handleLoad same as before, just update mapping if needed)

  const handleLoad = async () => {
    if (!selectedFile) return;
    try {
        const data = await api.loadModel(selectedFile);
        
        if (data.visual) {
             const rfNodes = data.visual.nodes.map((n: any) => {
                const { shape, background } = getVisualProps(n.data?.originalType || n.type);
                return {
                    id: n.id,
                    type: 'custom',
                    position: n.position,
                    data: { 
                        title: n.title,
                        content: n.content,
                        originalType: n.type,
                        shape: n.data?.shape || shape,
                        background: n.data?.background || background
                    }
                };
              });
        
              const rfEdges = data.visual.edges.map((e: any) => ({
                id: e.id,
                source: e.source,
                target: e.target,
                label: e.label,
                style: { stroke: '#fff', strokeWidth: 2 },
                labelStyle: { fill: '#fff' }
              }));
        
              setNodes(rfNodes);
              setEdges(rfEdges);
              setMachineJson(JSON.stringify(data.machine, null, 2));
              setSaveStatus(`Loaded ${selectedFile}`);
        }
    } catch (err) {
        console.error(err);
        alert('Error loading model');
    }
  };

  const addNode = (type: string) => {
    const id = `manual-${nodes.length + 1}`;
    const { shape, background } = getVisualProps(type);
    
    const newNode: Node = {
        id,
        position: { x: 250, y: 250 }, // Center-ish
        type: 'custom',
        data: { 
            title: 'New ' + type, 
            content: 'Description', 
            originalType: type,
            shape,
            background
        }
    };
    setNodes((nds) => nds.concat(newNode));
  };

  return (
    <div className="App" style={{ display: 'flex', height: '100vh', background: '#1e1e1e', color: '#fff' }}>
      <div style={{ 
          width: '300px', 
          padding: '20px', 
          borderRight: '1px solid #333', 
          background: '#252526', 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '15px', 
          overflowY: 'auto' 
      }}>
        <h3>Generator</h3>
        {/* Inputs... */}
        <div>
          <label>Skills:</label>
          <input value={skillsInput} onChange={e => setSkillsInput(e.target.value)} style={{ width: '100%', background: '#333', color: '#fff', border: '1px solid #555' }} />
        </div>
        <div>
          <label>Weights:</label>
          <textarea value={weightsInput} onChange={e => setWeightsInput(e.target.value)} style={{ width: '100%', height: '60px', background: '#333', color: '#fff', border: '1px solid #555' }} />
        </div>
        <button onClick={handleGenerate}>Generate Skeleton</button>
        
        <hr style={{ borderColor: '#444' }} />
        
        <h3>Add Node</h3>
        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
            <button onClick={() => addNode('instruction')} style={{ background: '#9c27b0' }}>Inst</button>
            <button onClick={() => addNode('question')} style={{ background: '#2196f3' }}>Quest</button>
            <button onClick={() => addNode('condition')} style={{ background: '#4caf50' }}>Cond</button>
            <button onClick={() => addNode('start')} style={{ background: '#e91e63' }}>Start/End</button>
        </div>

        <hr style={{ borderColor: '#444' }} />
        
        <h3>Actions</h3>
        <button onClick={handleCompile}>Compile</button>
        <button onClick={handleSave}>Save</button>
        
        <hr style={{ borderColor: '#444' }} />
        
        <h3>Load Model</h3>
        <button onClick={fetchModels}>Refresh List</button>
        {savedFiles.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <select 
                    value={selectedFile} 
                    onChange={e => setSelectedFile(e.target.value)} 
                    style={{ width: '100%', background: '#333', color: '#fff', border: '1px solid #555' }}
                >
                    {savedFiles.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
                <button onClick={handleLoad}>Load Selected</button>
            </div>
        )}

        {saveStatus && <div style={{ fontSize: '12px', color: '#4caf50' }}>{saveStatus}</div>}

        <hr style={{ borderColor: '#444' }} />
        
        <h3>Machine JSON</h3>
        <textarea 
            value={machineJson} 
            readOnly 
            style={{ width: '100%', height: '300px', fontSize: '12px', background: '#1e1e1e', color: '#0f0', border: '1px solid #333', fontFamily: 'monospace' }} 
        />
      </div>
      
      <div style={{ flex: 1 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          style={{ background: '#121212' }}
        >
          <Background color="#333" gap={16} />
          <Controls style={{ filter: 'invert(1)' }} />
          <Panel position="top-right" style={{ color: '#fff', background: 'rgba(0,0,0,0.5)', padding: '10px', borderRadius: '5px' }}>
             Drag from any side (Top/Bottom/Left/Right) to connect.
          </Panel>
        </ReactFlow>
      </div>
    </div>
  );
}

export default function App() {
    return (
        <ReactFlowProvider>
            <Flow />
        </ReactFlowProvider>
    );
}
