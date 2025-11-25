import { generateSkeleton } from './generator';
import { compile } from './compiler';
import { MOCK_DB_QUESTIONS } from './db';
import { Skill } from './types';

const skills: Skill[] = [
    { id: 'javascript', name: 'JavaScript' },
    { id: 'react', name: 'React' }
];

const weights = {
    'javascript': 1.0,
    'react': 0.8
};

console.log('--- Testing Generator ---');
const visualModel = generateSkeleton({
    skills,
    weights,
    dbQuestions: MOCK_DB_QUESTIONS,
    maxQuestionsPerSkill: 2
});

console.log(`Generated ${visualModel.nodes.length} nodes and ${visualModel.edges.length} edges.`);
visualModel.nodes.forEach(n => console.log(`Node: ${n.title} (${n.type})`));

console.log('\n--- Testing Compiler ---');
const machineModel = compile(visualModel);
console.log(`Start Node: ${machineModel.startNodeId}`);
Object.values(machineModel.nodes).forEach(n => {
    console.log(`Machine Node: ${n.id} (${n.kind}) -> Transitions: ${n.transitions.length}`);
});
