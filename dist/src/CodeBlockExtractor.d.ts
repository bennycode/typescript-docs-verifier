export declare const CodeBlockExtractor: {
    extract: (markdownFilePath: string) => Promise<{
        code: string;
        type: "tsx" | "ts";
    }[]>;
    readFile: (path: string) => Promise<string>;
    extractCodeBlocksFromMarkdown: (markdown: string) => {
        code: string;
        type: "tsx" | "ts";
    }[];
};
