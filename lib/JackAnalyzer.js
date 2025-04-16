const fs = require('fs');
const path = require('path');

const { 
    TYPE_KEYWORD,
    TYPE_SYMBOL,
    TYPE_IDENTIFIER,
    TYPE_INT_CONST,
    TYPE_STRING_CONST,
 } = require('./TOKENS_TYPES');

const JackTokenizer = require("./JackTokenizer");
const CompilationEngine = require('./CompilationEngine'); 

class JackAnalyzer {
    tokenizer;
    compilationEngine;

    constructor(inputPath) {
        this.inputPathName = inputPath;
    }

    translate() {
        const stat = fs.statSync(this.inputPathName);

        if (stat.isFile() && this.inputPathName.endsWith('.jack')) {
            this.tokenizeFile(this.inputPathName);
            this.buildASTxml(this.inputPathName);
        } else if (stat.isDirectory()) {
            const files = fs.readdirSync(this.inputPathName);
            for (const file of files) {
                if (file.endsWith('.jack')) {
                    const fullPath = path.join(this.inputPathName, file);
                    this.tokenizeFile(fullPath);
                    this.buildASTxml(fullPath);
                }
            }
        } else {
            throw new Error("Invalid input: must be a .jack file or folder containing .jack files");
        }
    }
    
    tokenizeFile(filePath) {
        this.tokenizer = new JackTokenizer(filePath);
        this.tokenizer.openOutputStream();
        this.tokenizer.writeToOutput('<tokens>\n');

        while (this.tokenizer.hasMoreTokens()) {
            this.tokenizer.advance();
            this.tokenizer.tokenType();
            const type = this.tokenizer.currentTokenType;
            let content = '';
            let val;

            switch (type) {
                case TYPE_KEYWORD:
                    content = `<keyword> ${this.tokenizer.currentToken} </keyword>`;
                    val = this.tokenizer.currentToken;
                    break;
                case TYPE_SYMBOL:
                    content = `<symbol> ${this.tokenizer.symbol()} </symbol>`;
                    val = this.tokenizer.symbol();
                    break;
                case TYPE_IDENTIFIER:
                    content = `<identifier> ${this.tokenizer.identifier()} </identifier>`;
                    val = this.tokenizer.identifier();
                    break;
                case TYPE_INT_CONST:
                    content = `<integerConstant> ${this.tokenizer.intVal()} </integerConstant>`;
                    val = this.tokenizer.intVal();
                    break;
                case TYPE_STRING_CONST:
                    content = `<stringConstant> ${this.tokenizer.stringVal()} </stringConstant>`;
                    val = this.tokenizer.stringVal();
                    break;
            }

            this.tokenizer.pushToParsedTokens(type, val);
            this.tokenizer.writeToOutput(`  ${content}\n`);
        }

        console.log(this.tokenizer.parsedTokens);

        this.tokenizer.writeToOutput('</tokens>\n');
        this.tokenizer.closeOutput();
    }

    buildASTxml(filePath) {
        this.compilationEngine = new CompilationEngine(this.tokenizer.parsedTokens, filePath);
        this.compilationEngine.compileClass();
    }
}

// Entry point
const inputPath = process.argv[2];
if (!inputPath) {
    console.error("Usage: node VMTranslator.js <inputfile.vm | inputfolder>");
    process.exit(1);
}

try {
    const translator = new JackAnalyzer(inputPath);
    translator.translate();
} catch (err) {
    console.error("Error:", err.message);
    process.exit(1);
}

