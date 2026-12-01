"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createNativeCompiler = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const ERROR_CATEGORY = 1;
/**
 * A plain string literal would be resolved against the types of the compiler
 * that builds this package, which may predate these entry points.
 */
const importModule = async (specifier) => (await import(specifier));
const loadApi = async () => {
    try {
        return {
            sync: await importModule("typescript/sync"),
            fileSystem: await importModule("typescript/fs"),
        };
    }
    catch (error) {
        throw new Error("The installed version of TypeScript does not provide a compiler API. TypeScript 7.0 ships without one: use TypeScript 7.1 or later, or TypeScript 6 or earlier.", { cause: error });
    }
};
const findConfigFile = (searchPath, configName = "tsconfig.json") => {
    let directory = path_1.default.resolve(searchPath);
    for (;;) {
        const candidate = path_1.default.resolve(directory, configName);
        if (fs_1.default.existsSync(candidate)) {
            return candidate;
        }
        const parent = path_1.default.dirname(directory);
        if (parent === directory) {
            return undefined;
        }
        directory = parent;
    }
};
const renameFile = (diagnostic, fileName, displayName) => ({
    ...diagnostic,
    fileName: diagnostic.fileName === fileName ? displayName : diagnostic.fileName,
    relatedInformation: diagnostic.relatedInformation?.map((related) => renameFile(related, fileName, displayName)),
});
/** Compiles snippets with the API of TypeScript 7.1 and later. */
const createNativeCompiler = async ({ workingDirectory, packageRoot, project, }) => {
    const { sync, fileSystem } = await loadApi();
    const configFile = findConfigFile(packageRoot, project);
    if (!configFile) {
        throw new Error(`Unable to find TypeScript configuration file in ${packageRoot}`);
    }
    const api = new sync.API({ cwd: workingDirectory });
    let compilerOptions;
    try {
        const { config, error } = api.readConfigFile(configFile);
        if (error) {
            throw new Error(`Error reading tsconfig from ${configFile}: ${sync.formatDiagnostics([error], api)}`);
        }
        compilerOptions = api.parseJsonConfigFileContent(config, {
            configDirectory: packageRoot,
        }).options;
    }
    catch (error) {
        api.close();
        throw error;
    }
    const rootDirectory = typeof compilerOptions.rootDir === "string" ? compilerOptions.rootDir : "";
    return {
        compile: ({ code, type, displayName }) => {
            const id = process.hrtime.bigint().toString();
            const fileName = path_1.default.resolve(workingDirectory, rootDirectory, `block-${id}.${type}`);
            const snapshot = api.createSnapshot({
                fileSystem: fileSystem.createFileSystemLayer([[fileName, code]]),
                createPrograms: [
                    {
                        rootFiles: [fileName],
                        compilerOptions: {
                            ...compilerOptions,
                            noEmit: true,
                            declaration: false,
                            sourceMap: false,
                            incremental: false,
                            composite: false,
                            declarationMap: false,
                            noUnusedLocals: false,
                        },
                    },
                ],
            });
            try {
                const program = snapshot.operation.createdPrograms[0];
                /**
                 * Like the language service of older versions, only report on the
                 * snippet itself and not on the files that it imports.
                 */
                const diagnostics = [
                    ...program.getGlobalDiagnostics(),
                    ...program.getProgramDiagnostics(),
                    ...program.getSemanticDiagnostics(fileName),
                    ...program.getSyntacticDiagnostics(fileName),
                ];
                const hasError = diagnostics.some(({ category }) => category === ERROR_CATEGORY);
                if (!hasError) {
                    return {
                        hasError,
                        diagnostics: [],
                        diagnosticText: "",
                        linesWithErrors: [],
                    };
                }
                const linesWithErrors = new Set();
                diagnostics.forEach((diagnostic) => {
                    if (diagnostic.fileName === fileName && diagnostic.startPosition) {
                        linesWithErrors.add(diagnostic.startPosition.line + 1);
                    }
                });
                const renamedDiagnostics = diagnostics.map((diagnostic) => renameFile(diagnostic, fileName, displayName));
                const formatter = process.stdout.isTTY
                    ? sync.formatDiagnosticsWithColorAndContext
                    : sync.formatDiagnostics;
                return {
                    hasError,
                    diagnostics: renamedDiagnostics,
                    diagnosticText: formatter(renamedDiagnostics, {
                        getCanonicalFileName: (name) => name,
                        getCurrentDirectory: () => workingDirectory,
                        getNewLine: () => api.getNewLine(),
                    }),
                    linesWithErrors: [...linesWithErrors],
                };
            }
            finally {
                snapshot.dispose();
            }
        },
        dispose: () => api.close(),
    };
};
exports.createNativeCompiler = createNativeCompiler;
//# sourceMappingURL=NativeCompiler.js.map