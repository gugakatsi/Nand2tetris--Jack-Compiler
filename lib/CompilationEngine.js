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
    SEGMENTS,
 } = require('./TOKENS_TYPES');

const SymbolTable = require('./SymbolTable');
const VMWriter = require('./VMWriter');

class CompilationEngine {
    inputFileName;
    outputFileName;
    outputStream;
    debugStr;

    tokens = []; // { key, value, line }
    currentToken = null;
    tokenIndex = 0;

    parsedRules = [];

    currentClass;
    currentSubroutine;

    constructor(tokens, inputFileName, outputFileName) {
        this.tokens = tokens;
        this.inputFileName = inputFileName;
        this.outputFileName = this.getOutputFileName(inputFileName);
        this.symbols = new SymbolTable();
        this.vm = new VMWriter(inputFileName);
        this.openOutputStream();
    }
    
    escapeXML(val) {
        return String(val)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    openOutputStream() {
        this.outputStream = fs.createWriteStream(this.outputFileName);
    }

    writeToOutput(content) {
        this.debugStr += (content + '\n');
        this.outputStream.write(content);
    }

    closeOutput() {
        if (this.outputStream) {
            this.outputStream.end();
        }
        this.vm.closeOutput();
    }

    getOutputFileName(filename) {
        const baseName = path.basename(filename, path.extname(filename));
        return `${baseName}.xml`;
    }

    vmFunctionName() {
        return `${this.currentClass}.${this.currentSubroutine}`;
    }

    vmPushVariable(name) {
        const [type, kind, index] = this.symbols.lookup(name);
        this.vm.writePush(SEGMENTS[kind], index);
    }

    vmPopVariable(name) {
        const [type, kind, index] = this.symbols.lookup(name);
        this.vm.writePop(SEGMENTS[kind], index);
    }

    hasMoreTokens() {
        return this.tokens.length > 0;
    }
    
    getNextToken() {
        if (!this.hasMoreTokens()) return;
        this.currentToken = this.tokens.shift();
        this.tokenIndex = this.tokenIndex + 1;
    }

    peekNextToken() {
        if (!this.hasMoreTokens()) return;
        return this.tokens[0];
    }

    advance() {
        this.getNextToken();    
        return this.currentToken;
    }

    isToken(tok, val = null) {
        const nextToken = this.peekNextToken(); 
        if (!val) return nextToken.token === tok;
        return nextToken.token === tok && nextToken.value === val;
    }

    isKeyword(keywords) {
        const token = this.peekNextToken();
        return token.token === TYPE_KEYWORD && keywords.indexOf(token.value) !== -1;
    }

    isSym(symbols) {
        const token = this.peekNextToken();
        return token.token === TYPE_SYMBOL && symbols.indexOf(token.value) !== -1;
    }

    // Mapped XML TAG probably?
    // And Escape(val)
    writeTerminal(tok, val) {
        this.writeToOutput(`<${tok}>${this.escapeXML(val)}</${tok}>`);
    } 

    startNonTerminal(rule) {
        this.writeToOutput(`<${rule}>`);
        this.parsedRules.unshift(rule);
    }

    endNonTerminal() {
        const rule = this.parsedRules.shift();
        this.writeToOutput(`</${rule}>`);
    }

    require(tok, val = null) {
        const token = this.advance();
    
        const expectedType = tok;
        const expectedValue = val;
        const actualType = token.token;
        const actualValue = token.value;
    
        const isMismatch = (
            actualType !== expectedType ||
            ((expectedType === TYPE_KEYWORD || expectedType === TYPE_SYMBOL) && expectedValue !== actualValue)
        );
    
        if (isMismatch) {
            console.log('STRING SO FAR', this.debugStr);

            console.error(`\n[SYNTAX ERROR] Unexpected token at index ${this.tokenIndex - 1}`);
            console.error(`→ Expected: <${expectedType}> ${expectedValue ?? '(any)'}`);
            console.error(`→ Found:    <${actualType}> ${actualValue}`);
            console.error(`→ Next: <${JSON.stringify(this.tokens.shift())}>`);
            console.error(`→ Context:  ${JSON.stringify(token)}\n`);
            throw new Error(`Syntax error: expected <${expectedType}> "${expectedValue}", but got <${actualType}> "${actualValue}"`);
        }
        
        return actualValue;
    }

    // Compiler routines
    compileClass() {
        this.startNonTerminal('class');
        this.require(TYPE_KEYWORD, KEYW_CLASS);
        const className = this.require(TYPE_IDENTIFIER);
        this.require(TYPE_SYMBOL, '{');
        while (this.isClassVarDec()) {
            this.compileClassVarDec();
        }
        while (this.isSubroutine()) {
            console.log('INDEX > ', this.tokenIndex);
            this.compileSubroutine();
        }
        this.require(TYPE_SYMBOL, '}');
        this.endNonTerminal();
    }

    isClassVarDec() {
        return this.isToken(TYPE_KEYWORD, KEYW_STATIC) || this.isToken(TYPE_KEYWORD, KEYW_FIELD);
    }

    compileClassVarDec() {
        this.startNonTerminal('classVarDec');
        const tkn = this.advance(); // static | field
        this.compileDec();
        this.endNonTerminal();
    }

    compileDec() {
        this.compileType();
        this.compileVarName();
        while (this.isToken(TYPE_SYMBOL, ',')) {
            this.require(TYPE_SYMBOL, ',');
            this.compileVarName();
        }
        this.require(TYPE_SYMBOL, ';');
    }

    // FIXME: probably add isInt, isTr isBool checks isID
    isType() {
        const tok = this.peekNextToken();
        return (
            (tok.token === TYPE_KEYWORD && 
                (tok.value === KEYW_INT || tok.value === KEYW_CHAR || tok.value === KEYW_BOOLEAN)
            ) || 
            (tok.token === TYPE_IDENTIFIER)
        );
    }
    
    compileType() {
        if (this.isType()) {
            return this.advance();
        } else{
            throw Error('Required TYPE but but no at' + this.tokenIndex);
        }
    }

    compileVoidOrType() {
        if (this.isToken(TYPE_KEYWORD, KEYW_VOID)) {
            return this.advance();
        } else {
            return this.compileType();
        }
    }

    isVarName() {
        return this.isToken(TYPE_IDENTIFIER);
    }

    compileVarName() {
        this.require(TYPE_IDENTIFIER);
    }

    isSubroutine() {
        const { token, value } = this.peekNextToken();
        return token === TYPE_KEYWORD && 
               (value === KEYW_CONSTRUCTOR || value === KEYW_FUNCTION || value === KEYW_METHOD);
    }

    compileSubroutine() {
        this.startNonTerminal('subroutineDec');
        const token = this.advance();
        this.compileVoidOrType();
        this.compileVarName();
        this.require(TYPE_SYMBOL, '(');
        this.compileParameterList();
        this.require(TYPE_SYMBOL, ')');
        this.compileSubroutineBody();
        this.endNonTerminal();
    }

    compileParameterList() {
        this.startNonTerminal('parameterList');
        this.compileParameter();
        while (this.isToken(TYPE_SYMBOL, ',')) {
            this.advance();
            this.compileParameter();
        }
        this.endNonTerminal();
    }

    compileParameter() {
        if (this.isType()) {
            this.compileType();
            this.compileVarName();
        }
    }

    compileSubroutineBody() {
        this.startNonTerminal('subroutineBody');
        this.require(TYPE_SYMBOL, '{');
        while (this.isVarDec()) {
            this.compileVarDec();
        }
        this.compileStatements();
        this.require(TYPE_SYMBOL, '}');
        console.log('SUBROUTINE ', this.tokens[this.tokenIndex], 'at ', this.tokenIndex);
        this.endNonTerminal();
    }
    
    isVarDec() {
        return this.isToken(TYPE_KEYWORD, KEYW_VAR);
    }

    compileVarDec() {
        this.startNonTerminal('varDec');
        this.require(TYPE_KEYWORD, KEYW_VAR);
        this.compileDec();
        this.endNonTerminal();
    }

    compileStatements() {
        this.startNonTerminal('statements');
        while (this.isStatement()) {
            this.compileStatement();
        }
        this.endNonTerminal();
    }

    isStatement() {
        return this.isDo() || this.isLet() || this.isIf() || this.isWhile() || this.isReturn();
    }

    compileStatement() {
        if (this.isDo()) {
            this.compileDo();
        } else if (this.isLet()) {
            this.compileLet();
        } else if (this.isIf()) {
            this.compileIf();
        } else if (this.isWhile()) {
            this.compileWhile();
        } else if (this.isReturn()) {
            this.compileReturn();
        }
    }

    isLet() {
        return this.isToken(TYPE_KEYWORD, KEYW_LET);
    }

    compileLet() {
        this.startNonTerminal('letStatement');
        this.require(TYPE_KEYWORD, KEYW_LET);
        this.compileVarName();
        if (this.isToken(TYPE_SYMBOL, '[')) {
            this.advance();
            this.compileExpression();
            this.require(TYPE_SYMBOL, ']');
        }
        this.require(TYPE_SYMBOL, '=');
        this.compileExpression();
        this.require(TYPE_SYMBOL, ';');
        this.endNonTerminal();
    }

    isIf() {
        return this.isToken(TYPE_KEYWORD, KEYW_IF);
    }

    compileIf() {
        this.startNonTerminal('ifStatement');
        this.require(TYPE_KEYWORD, KEYW_IF);
        this.compileCondExpressionStatements();
        
        if (this.isToken(TYPE_KEYWORD, KEYW_ELSE)) {
            this.advance(); // consume 'else'
            this.require(TYPE_SYMBOL, '{');
            this.compileStatements();
            this.require(TYPE_SYMBOL, '}');
        }
    
        this.endNonTerminal();
    }

    isWhile() {
        return this.isToken(TYPE_KEYWORD, KEYW_WHILE);
    }
    
    compileWhile() {
        this.startNonTerminal('whileStatement');
        this.require(TYPE_KEYWORD, KEYW_WHILE);
        this.compileCondExpressionStatements();
        this.endNonTerminal();
    }

    isDo() {
        return this.isToken(TYPE_KEYWORD, KEYW_DO);
    }

    compileDo() {
        this.startNonTerminal('doStatement');
        this.require(TYPE_KEYWORD, KEYW_DO);
        this.require(TYPE_IDENTIFIER);
        this.compileSubroutineCall();
        this.require(TYPE_SYMBOL, ';');
        this.endNonTerminal();
    }

    isReturn() {
        return this.isToken(TYPE_KEYWORD, KEYW_RETURN);
    }

    compileReturn() {
        console.log("MY SHARE", this.tokenIndex);

        this.startNonTerminal('returnStatement');
        this.require(TYPE_KEYWORD, KEYW_RETURN);
    
        if (!this.isToken(TYPE_SYMBOL, ';')) {
            this.compileExpression();
        }
    
        this.require(TYPE_SYMBOL, ';');
        this.endNonTerminal();
    }

    compileCondExpressionStatements() {
        this.require(TYPE_SYMBOL, '(');
        this.compileExpression();
        this.require(TYPE_SYMBOL, ')');
        this.require(TYPE_SYMBOL, '{');
        this.compileStatements();
        this.require(TYPE_SYMBOL, '}');
    }

    compileExpression() {
        if (!this.isTerm()) {
            return;
        }
    
        this.startNonTerminal('expression');
        this.compileTerm();
    
        while (this.isOp()) {
            this.advance();
            this.compileTerm();
        }
    
        this.endNonTerminal();
    }

    isTerm() {
        return this.isToken(TYPE_INT_CONST) ||
            this.isToken(TYPE_STRING_CONST) ||
            this.isKeywordConstant() ||
            this.isVarName() ||
            this.isToken(TYPE_SYMBOL, '(') ||
            this.isUnaryOp();
    }

    compileTerm() {
        this.startNonTerminal('term');

        if (this.isToken(TYPE_INT_CONST) || this.isToken(TYPE_STRING_CONST) || this.isKeywordConstant()) {
            this.advance();
        } else if (this.isToken(TYPE_SYMBOL, '(')) {
            this.advance();
            this.compileExpression();
            this.require(TYPE_SYMBOL, ')');
        } else if (this.isUnaryOp()) {
            this.advance();
            this.compileTerm();
        } else if (this.isVarName()) {
            this.advance();
    
            if (this.isToken(TYPE_SYMBOL, '[')) {
                this.compileArraySubscript();
            } else if (this.isToken(TYPE_SYMBOL, '(') || this.isToken(TYPE_SYMBOL, '.')) {
                this.compileSubroutineCall();
            }
        }
    
        this.endNonTerminal();
    }

    compileArraySubscript() {
        this.require(TYPE_SYMBOL, '[');
        this.compileExpression();
        this.require(TYPE_SYMBOL, ']');
    }

    compileSubroutineCall() {
        if (this.isToken(TYPE_SYMBOL, '.')) {
            this.advance();
            this.require(TYPE_IDENTIFIER); // the subroutine name after the dot
        }
        
        this.require(TYPE_SYMBOL, '(');
        this.compileExpressionList();
        this.require(TYPE_SYMBOL, ')');
    }

    isKeywordConstant() {
        const tok = this.peekNextToken();
        return tok.token === TYPE_KEYWORD && [KEYW_TRUE, KEYW_FALSE, KEYW_NULL, KEYW_THIS].includes(tok.value);
    }

    isUnaryOp() {
        return this.isToken(TYPE_SYMBOL, '-') || this.isToken(TYPE_SYMBOL, '~');
    }

    isOp() {
        const tok = this.peekNextToken();
        return tok.token === TYPE_SYMBOL && '+-*/&|<>=.'.includes(tok.value);
    }

    compileExpressionList() {
        this.startNonTerminal('expressionList');

        this.compileExpression();
        while (this.isToken(TYPE_SYMBOL, ',')) {
            this.advance();
            this.compileExpression();
        }
    
        this.endNonTerminal();
    }


}

module.exports = CompilationEngine;