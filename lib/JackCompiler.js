class JackCompiler {
    
    constructor() {}

    compile() {}

    analyze() {}

}

// Entry point
const inputPath = process.argv[2];
if (!inputPath) {
    console.error("Usage: node JackCompiler.js <inputfile.vm | inputfolder>");
    process.exit(1);
}

try {
    const translator = new JackAnalyzer(inputPath);
    translator.translate();
} catch (err) {
    console.error("Error:", err.message);
    process.exit(1);
}
