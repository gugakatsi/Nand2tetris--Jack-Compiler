const { 
    SK_STATIC, 
    SK_FIELD, 
    SK_ARG,
    SK_VAR,
} = require("./TOKENS_TYPES");

class SymbolTable {

    constructor() {
        this.classSymbols = {};
        this.subroutineSymbols = {};

        this.symbols = {
            [SK_STATIC]: this.classSymbols,
            [SK_FIELD]: this.classSymbols,
            [SK_ARG]: this.subroutineSymbols,
            [SK_VAR]: this.subroutineSymbols
        };

        this.indexCounter = {
            [SK_STATIC]: 0,
            [SK_FIELD]: 0,
            [SK_ARG]: 0,
            [SK_VAR]: 0
        };
    }

    reset() {}

    symbolString(name, table) {
        let result = `symbol table ${name}:\n`;
        for (const [n, [t, k, i]] of Object.entries(table)) {
            result += `symbol name: ${n}, type: ${t}, kind: ${k}, index: ${i}\n`;
        }
        return result;
    }

    startSubroutine() {
        this.subroutineSymbols = {};

        // 🔁 Update references
        this.symbols[SK_ARG] = this.subroutineSymbols;
        this.symbols[SK_VAR] = this.subroutineSymbols;
    
        this.indexCounter[SK_ARG] = 0;
        this.indexCounter[SK_VAR] = 0;
    }

    /*
        name - str
        type - str
        kind - STATIC, FIELD, ARG, VAR
    */
    define(name, type, kind) {
        if (!this.symbols[kind]) {
            console.error(`[SymbolTable] Invalid kind in define():`, { name, type, kind });
            throw new Error(`[SymbolTable] No symbol table found for kind "${kind}"`);
        }
        console.log("DEFINE:", name, "=>", this.symbols[kind][name]);
        this.symbols[kind][name] = [type, kind, this.indexCounter[kind]];
        this.indexCounter[kind] += 1;
    }
    
    varCount(kind) {
        const table = this.symbols[kind];
        return Object.values(table).filter(([_, k]) => k === kind).length;
    }
    
    typeOf(name) {
        const [type, kind, index] = this.lookup(name);
        return type;
    }
    
    kindOf(name) {
        const [type, kind, index] = this.lookup(name);
        return kind;
    }
    
    indexOf(name) {
        const [type, kind, index] = this.lookup(name);
        return index;
    }
    
    lookup(name) {
        if (name in this.subroutineSymbols) {
            return this.subroutineSymbols[name];
        } else if (name in this.classSymbols) {
            return this.classSymbols[name];
        } else {
            console.warn(`[SymbolTable] Lookup failed for "${name}"`);
            return [null, null, null];
        }
    }

}

module.exports = SymbolTable;