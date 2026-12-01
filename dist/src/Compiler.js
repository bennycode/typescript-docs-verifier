"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCompiler = void 0;
const typescript_1 = __importDefault(require("typescript"));
const LegacyCompiler_1 = require("./LegacyCompiler");
const NativeCompiler_1 = require("./NativeCompiler");
/**
 * TypeScript 7 replaced the compiler API. Its main entry point only exports
 * the version, and the new API lives in separate entry points.
 */
const hasLegacyApi = () => typeof typescript_1.default.createLanguageService === "function";
const createCompiler = async (settings) => {
    if (hasLegacyApi()) {
        return (0, LegacyCompiler_1.createLegacyCompiler)(settings);
    }
    return await (0, NativeCompiler_1.createNativeCompiler)(settings);
};
exports.createCompiler = createCompiler;
//# sourceMappingURL=Compiler.js.map