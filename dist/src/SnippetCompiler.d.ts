import { PackageDefinition } from "./PackageInfo";
import { SnippetDiagnostic } from "./Compiler";
export type { SnippetDiagnostic } from "./Compiler";
export type SnippetCompilationResult = {
    readonly file: string;
    readonly index: number;
    readonly snippet: string;
    readonly linesWithErrors: number[];
    readonly error?: CompilationError | Error;
};
export declare class CompilationError extends Error {
    diagnosticCodes: number[];
    name: string;
    diagnosticText: string;
    diagnostics: SnippetDiagnostic[];
    constructor(diagnosticText: string, diagnostics?: SnippetDiagnostic[]);
}
export declare class SnippetCompiler {
    private readonly workingDirectory;
    private readonly packageDefinition;
    private readonly project?;
    constructor(workingDirectory: string, packageDefinition: PackageDefinition, project?: string | undefined);
    compileSnippets(documentationFiles: string[]): Promise<SnippetCompilationResult[]>;
    private extractAllCodeBlocks;
    private extractFileCodeBlocks;
    private sanitiseCodeBlock;
    private testCodeCompilation;
}
