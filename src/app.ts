// COPYRIGHT (C) 2026 - 2026 LIMBUS FOUNDATION / RHYAN EDUARDO 
// THIS FILE IS PART OF : FEELIB - FACIAL EXPRESSION ENGINE
// LINCESE - MIT

// APP ( MAIN RENDERER ) : 

import { UIBuilder } from "@limbusfoundation/uibuilder";
import { AnimationEngine } from "./modules/animation-engine/animation-engine";
import type { FEEExpression } from "./types/types";

const feeLibContainer = document.getElementById("feelib-container")!;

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

const expression = new FEELib(feeLibContainer, 300, 300);

// OLHOS : PONTO DE CIMA E PONTO DE BAIXO
const roundEye = [0.5, 0, 0.5, 1];
const heartEye = [0.5, 0.25, 0.5, 1];

// CURVA DA DIREITA (DESCENDO) E CURVA DA ESQUERDA (SUBINDO)
const roundCurve = [[1.17, 0, 1.17, 1], [-0.17, 1, -0.17, 0]];
const heartCurve = [[0.85, -0.2, 1.3, 0.45], [-0.3, 0.45, 0.15, -0.2]];

const eyePolygon = [roundEye, heartEye, heartEye, heartEye, roundEye];
const eyeBezier = [roundCurve, heartCurve, heartCurve, heartCurve, roundCurve];

const softSmile = [[0.25, 0.4, 0.75, 0.4], [0.75, 0.8, 0.25, 0.8]];
const bigSmile = [[0.25, 0.3, 0.75, 0.3], [0.8, 1.35, 0.2, 1.35]];
const openSmile = [[0.25, 0.4, 0.75, 0.4], [0.8, 1.25, 0.2, 1.25]];

expression.loadExpression({
	mode: "POLYGON",
	repeat: -1,
	color: "#FF4D8D",
	speed: 400,

	leftEye: {
		transform: { x: [48, 41, 48, 41, 48], y: [90, 83, 90, 83, 90], width: [82, 96, 82, 96, 82], height: [90, 104, 90, 104, 90], rotation: [-8] },
		render: { polygon: eyePolygon, bezier: eyeBezier }
	},

	rightEye: {
		transform: { x: [170, 163, 170, 163, 170], y: [75, 68, 75, 68, 75], width: [82, 96, 82, 96, 82], height: [110, 124, 110, 124, 110], rotation: [8] },
		render: { polygon: eyePolygon, bezier: eyeBezier }
	},

	nose: {
		transform: { x: [138], y: [192, 189, 192, 189, 192], width: [24], height: [14], radius: [4] },
		render: { polygon: [0, 0, 1, 0, 0.5, 1] }
	},

	mouth: {
		transform: { x: [105, 80, 85, 80, 105], y: [220, 215, 217, 215, 220], width: [90, 140, 130, 140, 90], height: [30, 55, 48, 55, 30] },
		render: {
			polygon: [0, 0, 1, 0],
			bezier: [softSmile, bigSmile, openSmile, bigSmile, softSmile]
		}
	}
});