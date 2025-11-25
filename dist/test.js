"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const generator_1 = require("./generator");
const compiler_1 = require("./compiler");
const db_1 = require("./db");
const skills = [
    { id: 'javascript', name: 'JavaScript' },
    { id: 'react', name: 'React' }
];
const weights = {
    'javascript': 1.0,
    'react': 0.8
};
console.log('--- Testing Generator ---');
const visualModel = (0, generator_1.generateSkeleton)({
    skills,
    weights,
    dbQuestions: db_1.MOCK_DB_QUESTIONS,
    maxQuestionsPerSkill: 2
});
console.log(`Generated ${visualModel.nodes.length} nodes and ${visualModel.edges.length} edges.`);
visualModel.nodes.forEach(n => console.log(`Node: ${n.title} (${n.type})`));
console.log('\n--- Testing Compiler ---');
const machineModel = (0, compiler_1.compile)(visualModel);
console.log(`Start Node: ${machineModel.startNodeId}`);
Object.values(machineModel.nodes).forEach(n => {
    console.log(`Machine Node: ${n.id} (${n.kind}) -> Transitions: ${n.transitions.length}`);
});
