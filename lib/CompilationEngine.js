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

    KEYWORDS,
    SK_STATIC,
    SK_FIELD,
    SK_ARG,
    SK_VAR,
    SK_NONE,
    KWD_TO_KIND,
    SEGMENTS,

    VM_PRIMITIVE_CMDS,
    VM_UNARY_CMDS,
    TEMP_RETURN,
    TEMP_ARRAY,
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
    labelCounter = 0;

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
        // console.log('PUSH', { name, type, kind, index });
        console.log('SEGMETN FOR ', kind, ' = ', SEGMENTS[kind], 'NAME', name);
        this.vm.writePush(SEGMENTS[kind], index);
    }

    vmPopVariable(name) {
        const [type, kind, index] = this.symbols.lookup(name);
        // console.log('POP', { name, type, kind, index });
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
        this.require(TYPE_KEYWORD, KEYW_CLASS);
        this.compileClassName(); 
        this.require(TYPE_SYMBOL, '{');
        while (this.isClassVarDec()) {
            this.compileClassVarDec();
        }
        while (this.isSubroutine()) {
            this.compileSubroutine();
        }
        this.require(TYPE_SYMBOL, '}');
    }

    compileClassName() {
        this.currentClass = this.compileVarName(); // TODO
    }

    isClassVarDec() {
        return this.isKeyword([KEYW_STATIC, KEYW_FIELD]);
    }

    compileClassVarDec() {
        const tkn = this.advance(); // static | field
        this.compileDec(KWD_TO_KIND[tkn.value]);
    }

    compileDec(kind) {
        const type = this.compileType();
        const name = this.compileVarName();
        this.symbols.define(name, type, kind);
        while (this.isSym([','])) {
            // FIXME: missing require I think
            this.advance();
            const name = this.compileVarName();
            this.symbols.define(name, type, kind);
        }
        this.require(TYPE_SYMBOL, ';');
    }

    isType() {
        return this.isToken(TYPE_IDENTIFIER) || this.isKeyword([KEYW_INT, KEYW_CHAR, KEYW_BOOLEAN]);
    }
    
    compileType() {
        if (this.isType()) {
            return this.advance().value;
        } else {
            const { token, value } = this.peekNextToken();
            throw new Error('ERROR COMPILING TYPE AT ' + this.tokenIndex); // TODO make this more verbose
        }
    }

    compileVoidOrType() { // FIXME: maybe .token
        if (this.isKeyword([KEYW_VOID])) {
            return this.advance().value;
        } else {
            return this.compileType();
        }
    }

    isVarName() {
        return this.isToken(TYPE_IDENTIFIER);
    }

    compileVarName() {
        return this.require(TYPE_IDENTIFIER);
    }

    isSubroutine() {
        return this.isKeyword([KEYW_CONSTRUCTOR, KEYW_FUNCTION, KEYW_METHOD]);
    }

    compileSubroutine() {
        const tkn = this.advance(); // constructor | function | method
        const type = this.compileVoidOrType();
        this.compileSubroutineName(); // sets this.currentSubroutine or similar

        this.symbols.startSubroutine();

        if (tkn.token === KEYW_METHOD) {
            this.symbols.define('this', this.currentClass, SK_ARG);
        }

        this.require(TYPE_SYMBOL, '(');
        this.compileParameterList();
        this.require(TYPE_SYMBOL, ')');
        this.compileSubroutineBody(tkn.value);
    }

    compileSubroutineName() {
        this.currentSubroutine = this.compileVarName(); 
    }

    compileParameterList() {
        if (this.isType()) {
            this.compileParameter();
            while (this.isSym([','])) {
                this.advance();
                this.compileParameter();
            }
        }
    }
    
    compileParameter() {
        if (this.isType()) {
            const type = this.compileType();
            const name = this.compileVarName();
            this.symbols.define(name, type, SK_ARG);
        }
    }

    compileSubroutineBody(keyw) {
        this.require(TYPE_SYMBOL, '{');
        while (this.isVarDec()) {
            this.compileVarDec();
        }
        this.writeFunctionDeclaration(keyw);
        this.compileStatements();
        this.require(TYPE_SYMBOL, '}');
    }

    writeFunctionDeclaration(keyw) {
        this.vm.writeFunction(this.vmFunctionName(), this.symbols.varCount(SK_VAR));
        this.loadThisPointer(keyw);
    }

    loadThisPointer(keyw) {
        console.log('LOAD POINTER FOR', keyw);
        if (keyw === KEYW_METHOD) {
            this.vm.pushArg(0);
            this.vm.popThisPtr(); // set up 'this' pointer to point to object instance
        } else if (keyw === KEYW_CONSTRUCTOR) {
            this.vm.pushConstant(this.symbols.varCount(SK_FIELD)); // object size
            this.vm.writeCall("Memory.alloc", 1);
            this.vm.popThisPtr(); // set up 'this' pointer to point to allocated memory
        }
    }
    
    isVarDec() {
        return this.isKeyword([KEYW_VAR]);
    }
    
    // varDec: 'var' type varName (',' varName)* ';'
    compileVarDec() {
        this.require(TYPE_KEYWORD, KEYW_VAR);
        return this.compileDec(SK_VAR);
    }

    compileStatements() {
        while (this.isStatement()) {
            this.compileStatement();
        }
    }
    
    isStatement() {
        return (
            this.isLet() ||
            this.isIf() ||
            this.isWhile() ||
            this.isDo() ||
            this.isReturn()
        );
    }

    compileStatement() {
        if (this.isLet()) {
            this.compileLet();
        } else if (this.isIf()) {
            this.compileIf();
        } else if (this.isWhile()) {
            this.compileWhile();
        } else if (this.isDo()) {
            this.compileDo();
        } else if (this.isReturn()) {
            this.compileReturn();
        }
    }
    
    isLet() {
        return this.isKeyword([KEYW_LET]);
    }

    compileLet() {
        this.require(TYPE_KEYWORD, KEYW_LET);
        const name = this.compileVarName();
        const subscript = this.isSym(['[']);
    
        if (subscript) {
            this.compileBasePlusIndex(name); // calculate base + index
        }
    
        this.require(TYPE_SYMBOL, '=');
        this.compileExpression(); // evaluate right-hand side
        this.require(TYPE_SYMBOL, ';');
    
        if (subscript) {
            this.popArrayElement(); // *(base + index) = expr
        } else {
            this.vmPopVariable(name); // pop value directly into variable
        }
    }

    // ('[' expression ']')?
    compileBasePlusIndex(name) {
        this.vmPushVariable(name);            // push array ptr onto stack
        this.advance();                       // consume '['
        this.compileExpression();            // push index onto stack
        this.require(TYPE_SYMBOL, ']');
        this.vm.writeVmCmd('add');       // base + index
    }

    popArrayElement() {
        this.vm.popTemp(TEMP_ARRAY);         // Pop expr value to temp register
        this.vm.popThatPointer();            // Pop base+index into 'that' register
        this.vm.pushTemp(TEMP_ARRAY);        // Push expr back onto stack
        this.vm.popThat();                   // *(base + index) = expr
    }

    isIf() {
        return this.isKeyword([KEYW_IF]);
    }

    compileIf() {
        this.require(TYPE_KEYWORD, KEYW_IF);
        const endLabel = this.newLabel();
    
        this.compileCondExpressionStatements(endLabel); // VM code for condition and if-body
    
        if (this.isKeyword([KEYW_ELSE])) {
            this.advance(); // consume 'else'
            this.require(TYPE_SYMBOL, '{');
            this.compileStatements(); // VM code for else-body
            this.require(TYPE_SYMBOL, '}');
        }
    
        this.vm.writeLabel(endLabel); // place end label
    }
    
    isWhile() {
        return this.isKeyword([KEYW_WHILE]);
    }
    
    compileWhile() {
        this.require(TYPE_KEYWORD, KEYW_WHILE);
        const topLabel = this.newLabel();
        this.vm.writeLabel(topLabel); // loop entry
        this.compileCondExpressionStatements(topLabel); // evaluate condition and body
    }

    newLabel() {
        this.labelCounter += 1;
        return `${this.currentClass}_${this.labelCounter}`;
    }

    isDo() {
        return this.isKeyword([KEYW_DO]);
    }
    
    // doStatement: 'do' subroutineCall ';'
    compileDo() {
        this.require(TYPE_KEYWORD, KEYW_DO);
        const name = this.require(TYPE_IDENTIFIER); // subroutine or object name
        this.compileSubroutineCall(name); // compile VM code for the call
        this.vm.popTemp(TEMP_RETURN); // discard the return value
        this.require(TYPE_SYMBOL, ';');
    }
    
    isReturn() {
        return this.isKeyword([KEYW_RETURN]);
    }

  // returnStatement: 'return' expression? ';'
    compileReturn() {
        this.require(TYPE_KEYWORD, KEYW_RETURN);

        if (!this.isSym([';'])) {
            this.compileExpression(); // Compile return expression if any
        } else {
            this.vm.pushConstant(0); // If no return value, return 0
        }

        this.require(TYPE_SYMBOL, ';');
        this.vm.writeReturn(); // Emit return VM instruction
    }

    compileCondExpressionStatements(label) {
        this.require(TYPE_SYMBOL, '(');
        this.compileExpression();
        this.require(TYPE_SYMBOL, ')');
    
        this.vm.writeVmCmd('not'); // ~(cond)
    
        const notifLabel = this.newLabel();
        this.vm.writeIf(notifLabel); // if-goto notifLabel
    
        this.require(TYPE_SYMBOL, '{');
        this.compileStatements(); // compile the block
        this.require(TYPE_SYMBOL, '}');
    
        this.vm.writeGoto(label);        // goto label (end or loop top)
        this.vm.writeLabel(notifLabel);  // place notif label
    }

    // expression: term (op term)*
    compileExpression() {
        this.compileTerm(); // First term

        // Handle binary operations
        while (this.isOp()) {
            const opToken = this.advance(); // operator symbol
            this.compileTerm(); // next term
            this.vm.writeVmCmd(VM_PRIMITIVE_CMDS[opToken.value]); // FIXME: should include unary ops?
        }
    }

    isTerm() {
        return (
            this.isConst() ||
            this.isVarName() ||
            this.isSym(['(']) ||
            this.isUnaryOp()
        );
    }

    // term: integerConstant | stringConstant | keywordConstant | varName
    //     | varName '[' expression ']' | subroutineCall | '(' expression ')'
    //     | unaryOp term
    compileTerm() {
        if (this.isConst()) {
            this.compileConst();
        } else if (this.isSym(['('])) {
            this.advance();
            this.compileExpression(); // VM code to evaluate expression
            this.require(TYPE_SYMBOL, ')');
        } else if (this.isUnaryOp()) {
            const { value: op } = this.advance(); // operator
            this.compileTerm();
            this.vm.writeVmCmd(VM_UNARY_CMDS[op]); // op command
        } else if (this.isVarName()) {
            const { value: name } = this.advance();
            if (this.isSym(['['])) {
                this.compileArraySubscript(name); // VM code for array[index]
            } else if (this.isSym(['(', '.'])) {
                this.compileSubroutineCall(name); // subroutine call
            } else {
                this.vmPushVariable(name); // push variable onto stack
            }
        }
    }

    isConst() {
        return (
            this.isToken(TYPE_INT_CONST) || // T_NUM
            this.isToken(TYPE_STRING_CONST) || // T_STR
            this.isKeywordConstant()
        );
    }
    
    isKeywordConstant() {
        return this.isKeyword([KEYW_TRUE, KEYW_FALSE, KEYW_NULL, KEYW_THIS]);
    }
    
    isOp() {
        return this.isSym(['+', '-', '*', '/', '&', '|', '<', '>', '=']);
    }
    
    isUnaryOp() {
        return this.isSym(['-', '~']);
    }

    compileConst() {
        const { token, value } = this.advance();
    
        if (token === TYPE_INT_CONST) {
            this.vm.pushConstant(value); // push constant val
        } else if (token === TYPE_STRING_CONST) {
            this.writeStringConstInit(value); // initialize string & push str addr
        } else if (token === TYPE_KEYWORD) {
            this.compileKeywordConst(value); // push TRUE, FALSE, NULL, THIS
        }
    }
    
    writeStringConstInit(str) {
        this.vm.pushConstant(str.length);
        this.vm.writeCall('String.new', 1); // String.new(len)
    
        for (let i = 0; i < str.length; i++) {
            this.vm.pushConstant(str.charCodeAt(i)); // FIXME maybe not same
            this.vm.writeCall('String.appendChar', 2);
        }
    }
    
    compileKeywordConst(keyw) {
        if (keyw === KEYW_THIS) {
            this.vm.pushThisPtr();
        } else if (keyw === KEYW_TRUE) {
            this.vm.pushConstant(1);
            this.vm.writeVmCmd('neg'); // -1
        } else {
            // false or null
            this.vm.pushConstant(0);
        }
    }

    // '[' expression ']'
    compileArraySubscript(name) {
        this.vmPushVariable(name);               // push array base address onto stack
        this.require(TYPE_SYMBOL, '[');
        this.compileExpression();                // push index onto stack
        this.require(TYPE_SYMBOL, ']');
        this.vm.writeVmCmd('add');           // compute base + index
        this.vm.popThatPointer();                // pop result into 'that' pointer
        this.vm.pushThat();                      // push *(base + index) onto stack
    }

    // subroutineCall: subroutineName '(' expressionList ')'
    //               | (className | varName) '.' subroutineName '(' expressionList ')'
    compileSubroutineCall(name) {
        const [type, kind, index] = this.symbols.lookup(name);

        let numArgs = 0;

        if (this.isSym(['.'])) {
            // Handle (className | varName).subroutine()
            [numArgs, name] = this.compileDottedSubroutineCall(name, type);
        } else {
            // Method call on current object (implied this)
            numArgs = 1;
            this.vm.pushThisPtr();
            name = `${this.currentClass}.${name}`;
        }

        this.require(TYPE_SYMBOL, '(');
        numArgs += this.compileExpressionList(); // push arguments
        this.require(TYPE_SYMBOL, ')');

        this.vm.writeCall(name, numArgs);
    }

    compileDottedSubroutineCall(name, type) {
        let numArgs = 0;
        const objName = name;
        this.advance(); // consume '.'
        name = this.compileVarName(); // subroutine name
    
        if (this.isBuiltinType(type)) {
            throw new Error('Cannot use "." operator on built-in type');
        } else if (type === null) {
            // Static call: ClassName.subroutine
            name = `${objName}.${name}`;
        } else {
            // Method call on an object
            numArgs = 1;
            this.vmPushVariable(objName); // push object pointer
            name = `${this.symbols.typeOf(objName)}.${name}`;
        }
    
        return [numArgs, name];
    }
    
    isBuiltinType(type) {
        return [KEYW_INT, KEYW_CHAR, KEYW_BOOLEAN, KEYW_VOID].includes(type);
    }

    // expressionList: (expression (',' expression)*)?
    compileExpressionList() {
        let numArgs = 0;

        if (this.isTerm()) {
            this.compileExpression();
            numArgs = 1;

            while (this.isSym([','])) {
                this.advance(); // consume ','
                this.compileExpression();
                numArgs += 1;
            }
        }

        return numArgs;
    }

}

module.exports = CompilationEngine;