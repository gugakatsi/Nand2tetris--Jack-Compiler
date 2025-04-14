const JackTokenizer = require("./JackTokenizer");

class JackAnalyzer {

    constructor(inputPath) {
        this.inputPathName = inputPath;
    }

    translate() {
        const tokenizer = new JackTokenizer(this.inputPathName);
        console.log('ARR: ', tokenizer.processedData);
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