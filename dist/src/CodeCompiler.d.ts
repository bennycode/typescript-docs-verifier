import ts from "typescript";
export declare const compile: ({ compilerOptions, workingDirectory, code, type, }: {
    compilerOptions: ts.CompilerOptions;
    workingDirectory: string;
    code: string;
    type: "ts" | "tsx";
}) => {
    hasError: boolean;
    diagnostics: ReadonlyArray<ts.Diagnostic>;
};
