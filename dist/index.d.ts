import { SnippetCompilationResult } from "./src/SnippetCompiler";
export type { SnippetCompilationResult, CompilationError, } from "./src/SnippetCompiler";
export type CompileSnippetsArguments = string | string[] | {
    markdownFiles?: string[];
    project?: string;
};
export declare function compileSnippets(args?: CompileSnippetsArguments): Promise<SnippetCompilationResult[]>;
