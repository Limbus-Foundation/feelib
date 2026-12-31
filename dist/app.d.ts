import type { FEEExpression } from "./types/types";
export declare class FEELib {
    private canvas;
    private canvasHtml;
    private engine;
    private expressionList;
    constructor(container: HTMLElement, width: number, height: number);
    cacheExpression: (expression: FEEExpression) => void;
    clearExpressionCache: (name?: string) => void;
    loadExpressionFromCache: (name: string) => void;
    loadExpression: (expression: FEEExpression) => FEEExpression;
    stop: () => void;
}
export type * from "./types/types.js";
