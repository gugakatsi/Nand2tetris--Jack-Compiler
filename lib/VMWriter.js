const path = require('path');
const fs = require('fs');

class VMWriter {
    outputFileName;
    outputStream;

    constructor(outputFile) {
        this.outputFileName = this.getOutputFileName(outputFile);
        this.openOutputStream();
    }

    openOutputStream() {
        this.outputStream = fs.createWriteStream(this.outputFileName);
    }

    writeToOutput(content) {
        this.outputStream.write(content);
    }

    closeOutput() {
        if (this.outputStream) {
            this.outputStream.end();
        }
    }

    getOutputFileName(filename) {
        const baseName = path.basename(filename, path.extname(filename));
        return `${baseName}.vm`;
    }

    writeVmCmd(codeStr) {
        this.writeToOutput(`${codeStr}\n`);
    }

    writePush(segment, index) {
        const code = `push ${segment} ${index}`;
        this.writeVmCmd(code);
    }

    writePop(segment, index) {
        const code = `pop ${segment} ${index}`;
        this.writeVmCmd(code);
    }

    writeArithmetic(command) {
        const code = command;
        this.writeVmCmd(code);
    }

    writeLabel(label) {
        const code = `label ${label}`;
        this.writeVmCmd(code);
    }

    writeGoto(label) {
        const code = `goto ${label}`;
        this.writeVmCmd(code);
    }

    writeIf(label) {
        const code = `if-goto ${label}`;
        this.writeVmCmd(code);
    }

    writeCall(name, nArgs) {
        const code = `call ${name} ${nArgs}`;
        this.writeVmCmd(code);
    }

    writeFunction(name, nVars) {
        const code = `function ${name} ${nVars}`;
        this.writeVmCmd(code);
    }

    writeReturn() {
        const code = 'return';
        this.writeVmCmd(code);
    }

    // HELPERS
    pushConstant(val) {
        this.writePush('constant', val);
    }

    pushArg(val) {
        this.writePush('argument', val);
    }

    pushThisPtr() {
        this.writePush('pointer', 0);
    }

    popThisPtr() {
        this.writePop('pointer', 0);
    }

    pushThatPtr() {
        this.writePush('pointer', 1);
    }

    popThatPtr() {
        this.writePop('pointer', 1);
    }

    pushThat() {
        this.writePush('that', 0);
    }

    popThat() {
        this.writePop('that', 0);
    }

    pushTemp(tempNum) {
        this.writePush('temp', tempNum);
    }

    popTemp(tempNum) {
        this.writePop('temp', tempNum);
    }

    close() {
        if (this.outputStream) {
            this.outputStream.end();
        }
    }

}

module.exports = VMWriter;