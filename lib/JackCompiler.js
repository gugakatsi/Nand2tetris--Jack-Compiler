const fs = require('fs');
const path = require('path');

const JackTokenizer = require('./JackTokenizer');
const CompilationEngine = require('./CompilationEngine');

class JackCompiler {
    constructor(inputPath) {
        this.inputPath = inputPath;
    }

    compile() {
        const stat = fs.statSync(this.inputPath);

        if (stat.isFile() && this.inputPath.endsWith('.jack')) {
            this.compileFile(this.inputPath);
        } else if (stat.isDirectory()) {
            const files = fs.readdirSync(this.inputPath);
            for (const file of files) {
                if (file.endsWith('.jack')) {
                    const fullPath = path.join(this.inputPath, file);
                    this.compileFile(fullPath);
                }
            }
        } else {
            throw new Error("Input must be a .jack file or a directory containing .jack files.");
        }
    }

    compileFile(filePath) {
        const tokenizer = new JackTokenizer(filePath);
        tokenizer.tokenize(); // should populate `tokenizer.parsedTokens`

        const engine = new CompilationEngine(tokenizer.parsedTokens, filePath);
        engine.compileClass(); // kicks off the compilation
    }
}

const inputPath = process.argv[2];
if (!inputPath) {
    console.error("Usage: node JackCompiler.js <inputFile.jack | inputFolder>");
    process.exit(1);
}

try {
    const compiler = new JackCompiler(inputPath);
    compiler.compile();
} catch (err) {
    console.error("Compilation failed:");
    console.error(err.message);
    process.exit(1);
}