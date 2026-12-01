import type { Compiler, CompilerSettings } from "./Compiler";
/** Compiles snippets with the language service of TypeScript 4.7 to 6. */
export declare const createLegacyCompiler: ({ workingDirectory, packageRoot, project, }: CompilerSettings) => Compiler;
