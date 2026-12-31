// COPYRIGHT (C) 2026 - 2026 LIMBUS FOUNDATION / RHYAN EDUARDO 
// THIS FILE IS PART OF : FEELIB - FACIAL EXPRESSION ENGINE
// LINCESE - MIT
// APP ( MAIN RENDERER ) : 
import { UIBuilder } from "@limbusfoundation/uibuilder";
import { AnimationEngine } from "./modules/animation-engine/animation-engine";
// const feeLibContainer = document.getElementById("feelib-container")!;
export class FEELib {
    canvas;
    canvasHtml;
    engine;
    expressionList = [];
    constructor(container, width, height) {
        this.canvas = UIBuilder.custom({ tag: "canvas", attribute: { width, height } });
        this.canvasHtml = UIBuilder.html.parseHTMLElement(this.canvas);
        container.appendChild(this.canvasHtml);
        const context = this.canvasHtml.getContext("2d");
        if (!context)
            throw new Error("FEELib: cannot find 2d context!");
        this.engine = new AnimationEngine(this.canvasHtml, context);
    }
    ;
    cacheExpression = (expression) => {
        if (!expression.name) {
            throw new Error("FEELib: cannot cache an expression without a name");
        }
        ;
        const hasExpression = this.expressionList.some(e => e.name === expression.name);
        if (hasExpression) {
            console.warn(`FEELib: expression "${expression.name}" is already cached`);
            return;
        }
        ;
        this.expressionList.push(expression);
    };
    clearExpressionCache = (name) => {
        if (name) {
            const expressionId = this.expressionList.findIndex(e => e.name === name);
            if (expressionId !== -1)
                this.expressionList.splice(expressionId, 1);
            return;
        }
        ;
        this.expressionList.length = 0;
    };
    loadExpressionFromCache = (name) => {
        const findedExpression = this.expressionList.find(e => e.name === name);
        if (findedExpression) {
            this.engine.play(findedExpression);
        }
        else {
            console.warn("Cannot find the expression");
        }
        ;
    };
    loadExpression = (expression) => {
        this.engine.play(expression);
        return expression;
    };
    stop = () => this.engine.stop();
}
;
//# sourceMappingURL=app.js.map