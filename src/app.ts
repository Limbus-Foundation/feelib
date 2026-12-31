// COPYRIGHT (C) 2026 - 2026 LIMBUS FOUNDATION / RHYAN EDUARDO 
// THIS FILE IS PART OF : FEELIB - FACIAL EXPRESSION ENGINE
// LINCESE - MIT

// APP ( MAIN RENDERER ) : 

import { UIBuilder } from "@limbusfoundation/uibuilder";
import { AnimationEngine } from "./modules/animation-engine/animation-engine";
import type { FEEExpression } from "./types/types";

// const feeLibContainer = document.getElementById("feelib-container")!;

export class FEELib {

	private canvas: ReturnType<typeof UIBuilder.custom>;
	private canvasHtml: HTMLCanvasElement;
	private engine: AnimationEngine;
    private expressionList : FEEExpression[] = [];

	constructor(container: HTMLElement, width: number, height: number) {

		this.canvas = UIBuilder.custom({ tag: "canvas", attribute: { width, height } });
		this.canvasHtml = UIBuilder.html.parseHTMLElement(this.canvas) as HTMLCanvasElement;
		container.appendChild(this.canvasHtml);

		const context = this.canvasHtml.getContext("2d");
		if (!context) throw new Error("FEELib: cannot find 2d context!");

		this.engine = new AnimationEngine(this.canvasHtml, context);

	};

    public cacheExpression = (expression: FEEExpression): void => {

        if(!expression.name) {
            throw new Error("FEELib: cannot cache an expression without a name");
        };

        const hasExpression = this.expressionList.some(e => e.name === expression.name);

        if(hasExpression) {
            console.warn(`FEELib: expression "${expression.name}" is already cached`);
            return;
        };

        this.expressionList.push(expression);
    };

    public clearExpressionCache = ( name ? : string ) : void => {

        if(name) {
            const expressionId = this.expressionList.findIndex(e => e.name === name);

            if(expressionId !== -1) this.expressionList.splice(expressionId, 1);

            return;
        };

        this.expressionList.length = 0;
    };

    public loadExpressionFromCache = ( name : string ) : void => {

        const findedExpression = this.expressionList.find( e => e.name === name);

        if(findedExpression){
            this.engine.play(findedExpression);
        }else{
            console.warn("Cannot find the expression");
        };

    };

	public loadExpression = (expression: FEEExpression): FEEExpression => {
        this.engine.play(expression);
        return expression;
    };

	public stop = (): void => this.engine.stop();

};

export type * from "./types/types.js";