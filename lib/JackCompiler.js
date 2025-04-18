const fs = require('fs');
const path = require('path');

const JackAnalyzer = require('./JackAnalyzer');

class JackCompiler {
    constructor(inputPath) {
        this.inputPath = inputPath;
        this.analyzer = new JackAnalyzer(inputPath);
    }

    compile() {
        this.analyzer.translate(); // Tokenizes and builds AST
    }
}

// Entry point
const inputPath = process.argv[2];
if (!inputPath) {
    console.error("Usage: node JackCompiler.js <inputfile.jack | inputfolder>");
    process.exit(1);
}

try {
    const compiler = new JackCompiler(inputPath);
    compiler.compile();
} catch (err) {
    console.error("Error:", err.message);
    process.exit(1);
}
