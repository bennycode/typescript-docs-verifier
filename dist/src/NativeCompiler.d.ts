import type { Compiler, CompilerSettings } from "./Compiler";
/** Compiles snippets with the API of TypeScript 7.1 and later. */
export declare const createNativeCompiler: ({ workingDirectory, packageRoot, project, }: CompilerSettings) => Promise<Compiler>;
