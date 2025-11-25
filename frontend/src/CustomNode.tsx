import React, { memo } from 'react';
import { Handle, Position, useReactFlow } from 'reactflow';

// Helper for shape styles
const getShapeStyle = (shape: string | undefined, background: string) => {
  const baseStyle = {
    background: background || '#282c34',
    color: '#fff',
    border: 'none',
    minWidth: '150px',
    minHeight: '60px',
    display: 'flex',
    flexDirection: 'column' as const,
    justifyContent: 'center',
    alignItems: 'center',
    padding: '10px',
    fontSize: '12px',
    textAlign: 'center' as const,
    boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
  };

  switch (shape) {
    case 'circle':
      return {
        ...baseStyle,
        borderRadius: '50%',
        width: '120px',
        height: '120px',
        minWidth: 'unset',
        minHeight: 'unset',
        padding: '20px'
      };
    case 'diamond':
      return {
        ...baseStyle,
        transform: 'rotate(45deg)',
        width: '120px',
        height: '120px',
        minWidth: 'unset',
        minHeight: 'unset',
        borderRadius: '4px'
      };
    case 'cloud':
      return {
        ...baseStyle,
        borderRadius: '50px',
        border: '2px solid rgba(255,255,255,0.2)'
      };
    default: // rectangle
      return {
        ...baseStyle,
        borderRadius: '4px'
      };
  }
};

const CustomNode = ({ id, data }: any) => {
  const { setNodes } = useReactFlow();
  const shape = data.shape || 'rectangle';

  const onChange = (evt: any) => {
    const { name, value } = evt.target;
    setNodes((nodes) =>
      nodes.map((node) => {
        if (node.id === id) {
          return {
            ...node,
            data: {
              ...node.data,
              [name]: value,
            },
          };
        }
        return node;
      })
    );
  };

  const nodeStyle = getShapeStyle(shape, data.background);
  
  // For diamond, we need to counter-rotate content
  const contentStyle = shape === 'diamond' 
    ? { transform: 'rotate(-45deg)', width: '100%', display: 'flex', flexDirection: 'column' as const, alignItems: 'center' } 
    : { width: '100%' };

  return (
    <div style={nodeStyle}>
      {/* Handles on all 4 sides for flexibility */}
      <Handle type="target" position={Position.Top} style={{ background: '#fff' }} />
      <Handle type="source" position={Position.Top} id="t" style={{ background: '#fff', left: '70%' }} />
      
      <Handle type="target" position={Position.Right} style={{ background: '#fff' }} />
      <Handle type="source" position={Position.Right} id="r" style={{ background: '#fff', top: '70%' }} />
      
      <Handle type="target" position={Position.Bottom} style={{ background: '#fff' }} />
      <Handle type="source" position={Position.Bottom} id="b" style={{ background: '#fff', left: '30%' }} />
      
      <Handle type="target" position={Position.Left} style={{ background: '#fff' }} />
      <Handle type="source" position={Position.Left} id="l" style={{ background: '#fff', top: '30%' }} />

      <div style={contentStyle}>
        <input 
            className="nodrag"
            name="title" 
            value={data.title || ''} 
            onChange={onChange} 
            placeholder="Title"
            style={{ 
                background: 'transparent', 
                border: 'none', 
                color: '#fff', 
                fontWeight: 'bold', 
                textAlign: 'center',
                width: '100%',
                outline: 'none',
                marginBottom: '4px'
            }} 
        />
        
        {shape !== 'circle' && (
            <textarea 
                className="nodrag"
                name="content" 
                value={data.content || ''} 
                onChange={onChange} 
                placeholder="Content..."
                style={{ 
                    background: 'transparent', 
                    border: 'none', 
                    color: '#ddd', 
                    textAlign: 'center', 
                    width: '100%',
                    outline: 'none',
                    fontSize: '10px',
                    resize: 'none',
                    fontFamily: 'inherit'
                }} 
                rows={2}
            />
        )}
      </div>
    </div>
  );
};

export default memo(CustomNode);

