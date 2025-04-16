class SymbolTable {

    constructor() {}

    reset() {}

    /*
        name - str
        type - str
        kind - STATIC, FIELD, ARG, VAR
    */
    define(name, type, kind) {}
    
    varCount(kind) {}

    kindOf(name) {}

    typeOf(name) {}

    indexOf(name) {}

}

module.exports = SymbolTable;