"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SnippetCompiler = exports.CompilationError = void 0;
const CodeBlockExtractor_1 = require("./CodeBlockExtractor");
const LocalImportSubstituter_1 = require("./LocalImportSubstituter");
const Compiler_1 = require("./Compiler");
class CompilationError extends Error {
    diagnosticCodes;
    name;
    diagnosticText;
    diagnostics;
    constructor(diagnosticText, diagnostics) {
        super(diagnosticText);
        this.name = this.constructor.name;
        this.diagnosticText = diagnosticText;
        this.diagnosticCodes = diagnostics?.map(({ code }) => code) ?? [];
        this.diagnostics = diagnostics ?? [];
    }
}
exports.CompilationError = CompilationError;
class SnippetCompiler {
    workingDirectory;
    packageDefinition;
    project;
    constructor(workingDirectory, packageDefinition, project) {
        this.workingDirectory = workingDirectory;
        this.packageDefinition = packageDefinition;
        this.project = project;
    }
    async compileSnippets(documentationFiles) {
        const results = [];
        const compiler = await (0, Compiler_1.createCompiler)({
            workingDirectory: this.workingDirectory,
            packageRoot: this.packageDefinition.packageRoot,
            project: this.project,
        });
        try {
            const examples = await this.extractAllCodeBlocks(documentationFiles);
            for (const example of examples) {
                const result = this.testCodeCompilation(compiler, example);
                results.push(result);
                // Yield to event loop
                await new Promise((resolve) => setImmediate(resolve));
            }
        }
        finally {
            compiler.dispose();
        }
        return results;
    }
    async extractAllCodeBlocks(documentationFiles) {
        const importSubstituter = new LocalImportSubstituter_1.LocalImportSubstituter(this.packageDefinition);
        const codeBlocks = await Promise.all(documentationFiles.map(async (file) => await this.extractFileCodeBlocks(file, importSubstituter)));
        return codeBlocks.flat();
    }
    async extractFileCodeBlocks(file, importSubstituter) {
        const blocks = await CodeBlockExtractor_1.CodeBlockExtractor.extract(file);
        return blocks.map(({ code, type }, index) => {
            return {
                file,
                type,
                snippet: code,
                index: index + 1,
                sanitisedCode: this.sanitiseCodeBlock(importSubstituter, code),
            };
        });
    }
    sanitiseCodeBlock(importSubstituter, block) {
        const localisedBlock = importSubstituter.substituteLocalPackageImports(block);
        return localisedBlock;
    }
    testCodeCompilation(compiler, example) {
        try {
            const { hasError, diagnostics, diagnosticText, linesWithErrors } = compiler.compile({
                code: example.sanitisedCode,
                type: example.type,
                displayName: `${example.file} → Code Block ${example.index}`,
            });
            if (!hasError) {
                return {
                    snippet: example.snippet,
                    file: example.file,
                    index: example.index,
                    linesWithErrors: [],
                };
            }
            const error = new CompilationError(`⨯ Unable to compile TypeScript:\n${diagnosticText}`, diagnostics);
            return {
                snippet: example.snippet,
                file: example.file,
                error: error,
                index: example.index,
                linesWithErrors,
            };
        }
        catch (rawError) {
            const error = rawError instanceof Error ? rawError : new Error(String(rawError));
            return {
                snippet: example.snippet,
                error: error,
                linesWithErrors: [],
                file: example.file,
                index: example.index,
            };
        }
    }
}
exports.SnippetCompiler = SnippetCompiler;
//# sourceMappingURL=SnippetCompiler.js.map