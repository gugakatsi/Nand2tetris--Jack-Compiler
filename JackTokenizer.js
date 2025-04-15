const path = require('path');
const fs = require('fs');

const { 
    TYPE_KEYWORD,
    TYPE_SYMBOL,
    TYPE_IDENTIFIER,
    TYPE_INT_CONST,
    TYPE_STRING_CONST,

    KEYW_CLASS,
    KEYW_METHOD,
    KEYW_FUNCTION,
    KEYW_CONSTRUCTOR,
    KEYW_INT,
    KEYW_BOOLEAN,
    KEYW_CHAR,
    KEYW_VOID,
    KEYW_VAR,
    KEYW_STATIC,
    KEYW_FIELD,
    KEYW_LET,
    KEYW_DO,
    KEYW_IF,
    KEYW_ELSE,
    KEYW_WHILE,
    KEYW_RETURN,
    KEYW_TRUE,
    KEYW_FALSE,
    KEYW_NULL,
    KEYW_THIS,
 } = require('./TOKENS_TYPES');

class JackTokenizer {
    inputFileName;
    outputFileName;
    outputStream;

    rawData = [];
    processedData = [];
    tokens = [];
    parsedTokens = []; // { key, value, line }

    line = 0;
    currentToken = null;
    currentTokenType = null;

    keywordType = [
        'class', 'constructor', 'function', 'method', 'field', 'static', 'var', 'int', 'char', 'boolean',
        'void', 'true', 'false', 'null', 'this', 'let', 'do', 'if', 'else', 'while', 'return'
    ];
    symbolType = [
        '{', '}', '(', ')', '[', ']', '.', ',', ';', '+', '-', '*', '/', '&', '|', '<', '>', '=', '~',
        '&lt;', '&gt;', '&amp;'
    ];
    keywordMap = {
        'class': KEYW_CLASS,
        'method': KEYW_METHOD,
        'function': KEYW_FUNCTION,
        'constructor': KEYW_CONSTRUCTOR,
        'int': KEYW_INT,
        'boolean': KEYW_BOOLEAN,
        'char': KEYW_CHAR,
        'void': KEYW_VOID,
        'var': KEYW_VAR,
        'static': KEYW_STATIC,
        'field': KEYW_FIELD,
        'let': KEYW_LET,
        'do': KEYW_DO,
        'if': KEYW_IF,
        'else': KEYW_ELSE,
        'while': KEYW_WHILE,
        'return': KEYW_RETURN,
        'true': KEYW_TRUE,
        'false': KEYW_FALSE,
        'null': KEYW_NULL,
        'this': KEYW_THIS,
    };

    // REGEXES
    stringRegex = /"[^"\n]*"/g;
    integerRegex = /^-?\d+$/;
    tokenRegex = '';
    commentRegex = '';

    constructor(inputFileName) {
        this.inputFileName = inputFileName;
        this.outputFileName = this.getOutputFileName(inputFileName);

        this.readFromInputFile();
    }

    readFromInputFile() {
        // TODO read .jack file -> remove any comments if any (multiline or inline) -> stores as tokens (ignore whitespaces and comments overall);
        // output will be pure tokens array (which will be sorted out later ofc)
        const rawCode = fs.readFileSync(this.inputFileName, 'utf8');

        // Remove multi-line comments: /* ... */
        let cleaned = rawCode.replace(/\/\*[\s\S]*?\*\//g, '');
    
        // Remove single-line comments: // ...
        cleaned = cleaned.replace(/\/\/.*$/gm, '');
    
        // Remove leading/trailing whitespace and normalize spacing
        cleaned = cleaned.trim();
    
        // Basic tokenization — will be refined in a real tokenizer
        const tokenRegex = /[{}()\[\].,;+\-*/&|<>=~]|\w+|"[^"\n]*"/g;
        const tokens = cleaned.match(tokenRegex) || [];
    
        this.processedData = tokens; 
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
        return `${baseName}T.xml`;
    }

    pushToParsedTokens(tok, val) {
        this.parsedTokens.push({ token: tok, value: val });
    }
    
    hasMoreTokens() {
        return ((this.line) < this.processedData.length);
    }

    advance() {
        if (!this.hasMoreTokens()) return;
        this.currentToken = this.processedData[this.line];
        this.line = this.line + 1;
    }

    tokenType() {
        if (this.keywordType.indexOf(this.currentToken) != -1) {
            this.currentTokenType = TYPE_KEYWORD;
            return TYPE_KEYWORD;
        }

        if (this.symbolType.indexOf(this.currentToken) != -1) {
            this.currentTokenType = TYPE_SYMBOL;
            return TYPE_SYMBOL;
        }

        const isIntegerConst = this.isIntConst(this.currentToken);
        if (isIntegerConst) {
            this.currentTokenType = TYPE_INT_CONST;
            return TYPE_INT_CONST;
        }

        const isStringConst = this.isStrConst(this.currentToken);
        if (isStringConst) {
            this.currentTokenType = TYPE_STRING_CONST;
            return TYPE_STRING_CONST;
        }

        const isIdentifier = this.isIdentifier(this.currentToken);
        if (isIdentifier) {
            this.currentTokenType = TYPE_IDENTIFIER;
            return TYPE_IDENTIFIER;
        }

        throw new Error(`Unknown token type for token: ${this.currentToken}`);
    }

    keyword() {
        if (this.currentTokenType != TYPE_KEYWORD) {
            throw Error('Error keyword() called with non keyword ttype: ' + this.currentTokenType);
        }
        const k = this.keywordMap[this.currentToken];
        if (!k) throw Error('Unkown keyword type -> ' + this.currentToken);
        return k;
    }

    symbol() {
        if (this.currentTokenType != TYPE_SYMBOL) {
            throw Error('Error symbol() called with non symbol type: ' + this.currentTokenType);
        }

        return this.currentToken;
        
        switch (this.currentToken) {
            case '<': return '&lt;';
            case '>': return '&gt;';
            case '&': return '&amp;';
            default:  return this.currentToken;
        }
    }

    identifier() {
        if (this.currentTokenType != TYPE_IDENTIFIER) {
            throw Error('Error identifier() called with non identifier type: ' + this.currentTokenType);
        }
        return this.currentToken;
    }

    intVal() {
        if (this.currentTokenType != TYPE_INT_CONST) {
            throw Error('Error intVal() called with non intConst type: ' + this.currentTokenType);
        }
        return parseInt(this.currentToken, 10);
    }

    stringVal() {
        if (this.currentTokenType != TYPE_STRING_CONST) {
            throw Error('Error intVal() called with non strConst type: ' + this.currentTokenType);
        }
        return this.currentToken.slice(1, -1);
    }

    isIdentifier(token) {
        return /^[A-Za-z_][A-Za-z0-9_]*$/.test(token);
    }

    isIntConst(token) {
        return /^-?\d+$/.test(token);
    }

    isStrConst(token) {
        return /"[^"\n]*"/g.test(token);
    }

}

module.exports = JackTokenizer;