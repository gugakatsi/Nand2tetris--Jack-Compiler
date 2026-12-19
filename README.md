# Jack Compiler

A compiler for the Jack programming language, implemented from scratch in JavaScript as part of my exploration of computer architecture, programming languages, and compiler design through Nand2Tetris.

The compiler translates high-level, object-oriented Jack programs into stack-based virtual machine instructions without external dependencies.

## Features

- Lexical analysis and token classification
- Recursive descent parsing
- Syntax-directed code generation
- Class and subroutine symbol tables
- Variable scope resolution
- Memory segment mapping
- Constructor and method compilation
- Object memory allocation
- Implicit method receivers
- Arithmetic and logical expressions
- Array access and assignment
- String construction
- Conditional branching
- While loops
- Subroutine calls
- VM instruction generation
- Single-file and directory compilation
- XML token output
- Zero external dependencies

## Architecture

The compiler is divided into several modules:

| Module | Responsibility |
|---|---|
| `JackCompiler.js` | Command-line entry point |
| `JackAnalyzer.js` | File discovery and compilation orchestration |
| `JackTokenizer.js` | Lexical analysis and token classification |
| `CompilationEngine.js` | Recursive descent parsing and code generation |
| `SymbolTable.js` | Scoped variable resolution and memory segment mapping |
| `VMWriter.js` | Virtual machine instruction generation |
| `TOKENS_TYPES.js` | Language definitions and instruction mappings |

## Compilation Pipeline

```text
Jack Source Code
       |
       v
    Tokenizer
       |
       v
Compilation Engine <--> Symbol Table
       |
       v
    VM Writer
       |
       v
Hack VM Instructions
```

The compiler uses syntax-directed translation, generating virtual machine instructions directly during recursive descent parsing.

## Usage

Requires Node.js.

Compile a single Jack file:

```bash
node lib/JackCompiler.js Seven/Main.jack
```

Compile all Jack files in a directory:

```bash
node lib/JackCompiler.js gugay-Tetris
```

Generated VM and XML files are written to the current working directory.

## Example

Jack source:

```java
class Main {
    function void main() {
        var int result;

        let result = 2 + 3;
        do Output.printInt(result);

        return;
    }
}
```

Generated VM instructions:

```text
function Main.main 1
push constant 2
push constant 3
add
pop local 0
push local 0
call Output.printInt 1
pop temp 0
push constant 0
return
```

## Example Programs

The compiler has been exercised against programs including:

- Seven
- ConvertToBin
- Square
- Average
- Pong
- ArrayTest
- ComplexArrays
- Tetris

The Tetris example is a separate game implementation written in Jack, containing 15 source files.

## Project Goals

- Understand the internal architecture of compilers.
- Implement lexical analysis and recursive descent parsing.
- Explore symbol tables and variable scopes.
- Understand stack-based virtual machines.
- Translate object-oriented abstractions into memory operations.
- Implement control flow and expression code generation.
- Explore the relationship between high-level programming languages and computer hardware.

## Technology Stack

- JavaScript
- Node.js
- Jack programming language
- Hack virtual machine
- Nand2Tetris

## Project Status

This is an educational compiler developed in 2025.

The core compilation pipeline is implemented. Comprehensive semantic validation, improved lexical analysis, automated regression testing, and complete XML syntax tree generation remain areas for improvement.
