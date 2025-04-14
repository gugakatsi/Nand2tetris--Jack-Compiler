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

class JackAnalyzer {
    constructor(inputPath) {
        this.inputPathName = inputPath;
    }

    translate() {
        const stat = fs.statSync(this.inputPathName);

        if (stat.isFile() && this.inputPathName.endsWith('.jack')) {
            this.tokenizeFile(this.inputPathName);
        } else if (stat.isDirectory()) {
            const files = fs.readdirSync(this.inputPathName);
            for (const file of files) {
                if (file.endsWith('.jack')) {
                    const fullPath = path.join(this.inputPathName, file);
                    this.tokenizeFile(fullPath);
                }
            }
        } else {
            throw new Error("Invalid input: must be a .jack file or folder containing .jack files");
        }
    }
    
    tokenizeFile(filePath) {
        const tokenizer = new JackTokenizer(filePath);
        tokenizer.openOutputStream();
        tokenizer.writeToOutput('<tokens>\n');

        while (tokenizer.hasMoreTokens()) {
            tokenizer.advance();
            tokenizer.tokenType();
            const type = tokenizer.currentTokenType;
            let content = '';

            switch (type) {
                case TYPE_KEYWORD:
                    content = `<keyword> ${tokenizer.currentToken} </keyword>`;
                    break;
                case TYPE_SYMBOL:
                    content = `<symbol> ${tokenizer.symbol()} </symbol>`;
                    break;
                case TYPE_IDENTIFIER:
                    content = `<identifier> ${tokenizer.identifier()} </identifier>`;
                    break;
                case TYPE_INT_CONST:
                    content = `<integerConstant> ${tokenizer.intVal()} </integerConstant>`;
                    break;
                case TYPE_STRING_CONST:
                    content = `<stringConstant> ${tokenizer.stringVal()} </stringConstant>`;
                    break;
            }

            tokenizer.writeToOutput(`  ${content}\n`);
        }

        tokenizer.writeToOutput('</tokens>\n');
        tokenizer.closeOutput();
    }

    buildASTxml() {
        // TODO: syntax analyzer pass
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

