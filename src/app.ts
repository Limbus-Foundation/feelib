
// COPYRIGHT (C) 2026 - YYYY AUTHOR_NAME 
// THIS FILE IS PART OF : PROJECT_NAME
// LINCESE - LICENSE_NAME

// APP ( MAIN RENDERER ) : 

import { UIBuilder } from "@limbusfoundation/uibuilder";
import { AnimationEngine } from "./scss/modules/animation-engine/animation-engine";

import leftEyeImage from "./assets/eye.png";
import rightEyeImage from "./assets/eye.png";
import noseImage from "./assets/nose.png";
import mouthImage from "./assets/mouth.png";

const feeLibContainer = document.getElementById("feelib-container")!;

export class FEELib {

	private canvas: ReturnType<typeof UIBuilder.custom>;
	private canvasHtml: HTMLCanvasElement;
	private engine: AnimationEngine;

	constructor(container: HTMLElement, width: number, height: number) {

		this.canvas = UIBuilder.custom({ tag: "canvas", attribute: { width, height } });
		this.canvasHtml = UIBuilder.html.parseHTMLElement(this.canvas) as HTMLCanvasElement;
		container.appendChild(this.canvasHtml);

		const context = this.canvasHtml.getContext("2d");
		if (!context) throw new Error("FEELib: contexto 2d indisponível");

		this.canvas.style({ border: "1px solid white" });

		this.engine = new AnimationEngine(this.canvasHtml, context);

	};

	public loadExpression = (expression: FEEExpression): void => this.engine.play(expression);

	public stop = (): void => this.engine.stop();

};

const expression = new FEELib(feeLibContainer, 300, 300);

// 1. HAPPY 
expression.loadExpression({
	mode: "IMAGE",
	repeat: -1,
	leftEye: {
		transform: { x: [60], y: [90, 86, 90, 86, 90], width: [55], height: [40, 36, 40, 36, 40] },
		render: { image: leftEyeImage }
	},
	rightEye: {
		transform: { x: [185], y: [90, 86, 90, 86, 90], width: [55], height: [40, 36, 40, 36, 40] },
		render: { image: rightEyeImage }
	},
	nose: {
		transform: { x: [138], y: [145], width: [24], height: [24] },
		render: { image: noseImage }
	},
	mouth: {
		transform: { x: [100], y: [200, 195, 200, 195, 200], width: [100, 110, 100, 110, 100], height: [25, 35, 25, 35, 25] },
		render: { image: mouthImage }
	}
});

// 2. SURPRISED 
setTimeout(() => {
	expression.loadExpression({
		mode: "IMAGE",
		repeat: -1,
		leftEye: {
			transform: { x: [55], y: [82], width: [65], height: [58] },
			render: { image: leftEyeImage }
		},
		rightEye: {
			transform: { x: [180], y: [82], width: [65], height: [58] },
			render: { image: rightEyeImage }
		},
		nose: {
			transform: { x: [138], y: [145], width: [24], height: [24] },
			render: { image: noseImage }
		},
		mouth: {
			transform: { x: [125], y: [205], width: [50], height: [55] },
			render: { image: mouthImage }
		}
	}); 
}, 5000);

// 3. SAD 
setTimeout(() => {
	expression.loadExpression({
		mode: "IMAGE",
		repeat: -1,
		leftEye: {
			transform: { x: [60], y: [100, 103, 100], width: [55], height: [30, 26, 30], rotation: [12] },
			render: { image: leftEyeImage }
		},
		rightEye: {
			transform: { x: [185], y: [100, 103, 100], width: [55], height: [30, 26, 30], rotation: [-12] },
			render: { image: rightEyeImage }
		},
		nose: {
			transform: { x: [138], y: [150], width: [24], height: [24] },
			render: { image: noseImage }
		},
		mouth: {
			transform: { x: [110], y: [220, 225, 220], width: [80], height: [18, 12, 18], rotation: [180] },
			render: { image: mouthImage }
		}
	});
}, 10000);

// 4. ANGRY
setTimeout(() => {
	expression.loadExpression({
		mode: "IMAGE",
		repeat: -1,
		leftEye: {
			transform: { x: [60, 58], y: [105, 108], width: [55], height: [25], rotation: [18] },
			render: { image: leftEyeImage }
		},
		rightEye: {
			transform: { x: [185, 187], y: [105, 108], width: [55], height: [25], rotation: [-18] },
			render: { image: rightEyeImage }
		},
		nose: {
			transform: { x: [138], y: [145], width: [24], height: [24] },
			render: { image: noseImage }
		},
		mouth: {
			transform: { x: [110], y: [215], width: [80], height: [12], rotation: [180] },
			render: { image: mouthImage }
		}
	});
}, 15000);

// 5. WINK
setTimeout(() => {
	expression.loadExpression({
		mode: "IMAGE", 
		repeat: -1,
		leftEye: {
			transform: { x: [60], y: [95, 110, 95], width: [55], height: [40, 8, 40], rotation: [0] },
			render: { image: leftEyeImage }
		},
		rightEye: {
			transform: { x: [185], y: [90], width: [55], height: [40] },
			render: { image: rightEyeImage }
		},
		nose: {
			transform: { x: [138], y: [145, 142, 145], width: [24], height: [24] },
			render: { image: noseImage }
		},
		mouth: {
			transform: { x: [110, 205, 110], y: [205], width: [80, 100, 80], height: [20, 30, 20] },
			render: { image: mouthImage }
		}
	});
}, 20000);