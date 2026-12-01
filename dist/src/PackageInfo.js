"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.PackageInfo = void 0;
const path = __importStar(require("path"));
const promises_1 = require("fs/promises");
const searchParentsForPackage = async (currentPath) => {
    try {
        await (0, promises_1.readFile)(path.join(currentPath, "package.json"));
        return currentPath;
    }
    catch {
        const parentPath = path.dirname(currentPath);
        if (parentPath === currentPath) {
            throw new Error("Failed to find package.json — are you running this inside a NodeJS project?");
        }
        return await searchParentsForPackage(parentPath);
    }
};
exports.PackageInfo = {
    read: async () => {
        const packageRoot = await searchParentsForPackage(process.cwd());
        const packageJsonPath = path.join(packageRoot, "package.json");
        const contents = await (0, promises_1.readFile)(packageJsonPath, "utf-8");
        const packageInfo = JSON.parse(contents);
        return {
            name: packageInfo.name,
            main: packageInfo.main,
            exports: packageInfo.exports,
            packageRoot,
        };
    },
};
//# sourceMappingURL=PackageInfo.js.map