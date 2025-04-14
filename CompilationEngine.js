class CompilationEngine {
    inputFileName;
    outputFileName;
    outputStream;

    tokens = []; // { key, value, line }
    currentToken = null;
    tokenIndex = 0;

    constructor(tokens, inputFileName, outputFileName) {
        this.tokens = tokens;
        this.inputFileName = inputFileName;
        this.outputFileName = this.getOutputFileName(inputFileName);
    }

    openOutputStream() {
        this.outputStream = fs.createWriteStream(this.outputFileName);
    }

    writeToOutput() {
        this.outputStream.write(content);
    }

    closeOutput() {
        if (this.outputStream) {
            this.outputStream.end();
        }
    }

    getOutputFileName(filename) {
        const baseName = path.basename(filename, path.extname(filename));
        return `${baseName}.xml`;
    }

    hasMoreTokens() {
        return (this.tokenIndex < this.tokens.length);
    }

    getNextToken() {
        if (!this.hasMoreTokens()) return;
        this.currentToken = this.tokens[this.tokenIndex];
        this.tokenIndex = this.tokenIndex + 1;
    }

    // Compiler routines

    compileClass() {
        
    }

    compileClassVarDec() {}

    compileSubroutine() {}

    compileParameterList() {}

    compileSubroutineBody() {}

    compileVarDec() {}

    compileStatements() {}

    compileLet() {}

    compileIf() {}

    compileWhile() {}

    compileDo() {}

    compileReturn() {}

    compileExpression() {}

    compileTerm() {}

    compileExpressionList() {}


}

module.exports = CompilationEngine;