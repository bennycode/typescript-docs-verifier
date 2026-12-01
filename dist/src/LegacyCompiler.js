"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createLegacyCompiler = void 0;
const fs_1 = __importDefault(require("fs"));
const typescript_1 = __importDefault(require("typescript"));
const CodeCompiler_1 = require("./CodeCompiler");
const loadTypeScriptConfig = (packageRoot, project) => {
    const configFile = typescript_1.default.findConfigFile(packageRoot, (...args) => typescript_1.default.sys.fileExists(...args), project);
    if (!configFile) {
        throw new Error(`Unable to find TypeScript configuration file in ${packageRoot}`);
    }
    const fileContents = fs_1.default.readFileSync(configFile, "utf-8");
    const result = typescript_1.default.parseConfigFileTextToJson(configFile, fileContents);
    if (result.error) {
        throw new Error(`Error reading tsconfig from ${configFile}: ${typescript_1.default.flattenDiagnosticMessageText(result.error.messageText, typescript_1.default.sys.newLine)}`);
    }
    return typescript_1.default.parseJsonConfigFileContent(result.config, {
        fileExists: (...args) => typescript_1.default.sys.fileExists(...args),
        readDirectory: (...args) => typescript_1.default.sys.readDirectory(...args),
        readFile: (...args) => typescript_1.default.sys.readFile(...args),
        useCaseSensitiveFileNames: typescript_1.default.sys.useCaseSensitiveFileNames,
    }, packageRoot);
};
/** Compiles snippets with the language service of TypeScript 4.7 to 6. */
const createLegacyCompiler = ({ workingDirectory, packageRoot, project, }) => {
    const compilerOptions = loadTypeScriptConfig(packageRoot, project).options;
    return {
        compile: ({ code, type, displayName }) => {
            const { hasError, diagnostics } = (0, CodeCompiler_1.compile)({
                compilerOptions,
                workingDirectory,
                code,
                type,
            });
            if (!hasError) {
                return {
                    hasError,
                    diagnostics: [],
                    diagnosticText: "",
                    linesWithErrors: [],
                };
            }
            const linesWithErrors = new Set();
            const enrichedDiagnostics = diagnostics.map((diagnostic) => {
                if (typeof diagnostic.start !== "undefined") {
                    const startLine = [...code.substring(0, diagnostic.start)].filter((char) => char === typescript_1.default.sys.newLine).length + 1;
                    linesWithErrors.add(startLine);
                }
                return {
                    ...diagnostic,
                    file: diagnostic.file
                        ? {
                            ...diagnostic.file,
                            fileName: displayName,
                        }
                        : undefined,
                };
            });
            const formatter = process.stdout.isTTY
                ? typescript_1.default.formatDiagnosticsWithColorAndContext
                : typescript_1.default.formatDiagnostics;
            const diagnosticText = formatter(enrichedDiagnostics, {
                getCanonicalFileName: (fileName) => fileName,
                getCurrentDirectory: () => workingDirectory,
                getNewLine: () => typescript_1.default.sys.newLine,
            });
            return {
                hasError,
                diagnostics: enrichedDiagnostics,
                diagnosticText,
                linesWithErrors: [...linesWithErrors],
            };
        },
        dispose: () => { },
    };
};
exports.createLegacyCompiler = createLegacyCompiler;
//# sourceMappingURL=LegacyCompiler.js.map