// Constants for token types
const TYPE_KEYWORD = 'keyword';
const TYPE_SYMBOL = 'symbol';
const TYPE_IDENTIFIER = 'identifier';
const TYPE_INT_CONST = 'integerConstant';
const TYPE_STRING_CONST = 'stringConstant';    

// Constants for specific keywords
const KEYW_CLASS = 'class';
const KEYW_METHOD = 'method';
const KEYW_FUNCTION = 'function';
const KEYW_CONSTRUCTOR = 'constructor';
const KEYW_INT = 'int';
const KEYW_BOOLEAN = 'boolean';
const KEYW_CHAR = 'char';
const KEYW_VOID = 'void';
const KEYW_VAR = 'var';
const KEYW_STATIC = 'static';
const KEYW_FIELD = 'field';
const KEYW_LET = 'let';
const KEYW_DO = 'do';
const KEYW_IF = 'if';
const KEYW_ELSE = 'else';
const KEYW_WHILE = 'while';
const KEYW_RETURN = 'return';
const KEYW_TRUE = 'true';
const KEYW_FALSE = 'false';
const KEYW_NULL = 'null';
const KEYW_THIS = 'this';

// XML tags
const XML_CLASS = 'class';
const XML_CLASS_VAR_DEC = 'classVarDec';
const XML_SUBROUTINE_DEC = 'subroutineDec';
const XML_PARAMETER_LIST = 'parameterList';
const XML_SUBROUTINE_BODY = 'subroutineBody';
const XML_STATEMENTS = 'statements';

const XML_LET_STATEMENT = 'letStatement';
const XML_IF_STATEMENT = 'ifStatement';
const XML_DO_STATEMENT = 'doStatement';
const XML_RETURN_STATEMENT = 'returnStatement';
const XML_WHILE_STATEMENT = 'whileStatement'; // not present in example, but part of the language

const XML_EXPRESSION = 'expression';
const XML_TERM = 'term';
const XML_EXPRESSION_LIST = 'expressionList';

const XML_KEYWORD = 'keyword';
const XML_SYMBOL = 'symbol';
const XML_IDENTIFIER = 'identifier';
const XML_INTEGER_CONSTANT = 'integerConstant';
const XML_STRING_CONSTANT = 'stringConstant'; // not present in example, but part of the language

const VM_PRIMITIVE_CMDS = {
    '+': 'add',
    '-': 'sub',
    '*': 'call Math.multiply 2',
    '/': 'call Math.divide 2',
    '<': 'lt',
    '>': 'gt',
    '=': 'eq',
    '&': 'and',
    '|': 'or',
};
const VM_UNARY_CMDS = {
    '-': 'neg',
    '~': 'not',
};
//  Temporary registers
const TEMP_RETURN = 0;     // Use temp 0 for popping an unused return value
const TEMP_ARRAY = 1;      // Use temp 1 for temporarily saving value to assign to array

// Symbol kinds
const SK_STATIC   = 0
const SK_FIELD    = 1
const SK_ARG      = 2
const SK_VAR      = 3
const SK_NONE     = 4

// Convert keywords to symbol kinds
const KEYWORDS = [KEYW_CLASS, KEYW_METHOD, KEYW_FUNCTION, KEYW_CONSTRUCTOR, KEYW_INT, KEYW_BOOLEAN,
    KEYW_CHAR, KEYW_VOID, KEYW_VAR, KEYW_STATIC, KEYW_FIELD, KEYW_LET, KEYW_DO, KEYW_IF,
    KEYW_ELSE, KEYW_WHILE, KEYW_RETURN, KEYW_TRUE, KEYW_FALSE, KEYW_NULL, KEYW_THIS];

const KWD_TO_KIND = {
    [KEYW_STATIC]: SK_STATIC, 
    [KEYW_FIELD]: SK_FIELD
}

const SEGMENTS = {
    [SK_STATIC]: 'static',
    [SK_FIELD]: 'this',
    [SK_ARG]: 'argument',
    [SK_VAR]: 'local',
    None: 'ERROR',
};

// Export constants for use in other files
module.exports = {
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
    TEMP_RETURN,
    TEMP_ARRAY,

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

    XML_CLASS,
    XML_CLASS_VAR_DEC,
    XML_SUBROUTINE_DEC,
    XML_PARAMETER_LIST,
    XML_SUBROUTINE_BODY,
    XML_STATEMENTS,
    
    XML_LET_STATEMENT,
    XML_IF_STATEMENT,
    XML_DO_STATEMENT,
    XML_RETURN_STATEMENT,
    XML_WHILE_STATEMENT,
  
    XML_EXPRESSION,
    XML_TERM,
    XML_EXPRESSION_LIST,
  
    XML_KEYWORD,
    XML_SYMBOL,
    XML_IDENTIFIER,
    XML_INTEGER_CONSTANT,
    XML_STRING_CONSTANT,
};
