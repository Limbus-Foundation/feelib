// FEELIB DECLARATION :

declare global {

	type FEEMode = "POLYGON" | "IMAGE";

	type FEEPolygon = number[] | number[][];

	// UMA CURVA POR ARESTA : [c1x, c1y, c2x, c2y] OU [] PARA RETA
	type FEEBezier = number[][] | number[][][];

	interface FEETransform {
		x: number[];
		y: number[];
		width: number[];
		height: number[];
		rotation?: number[];
		radius?: number[];
	}

	interface FEEPart {
		transform: FEETransform;
		render: {
			image?: string;
			polygon?: FEEPolygon;
			radius?: FEEPolygon;
			bezier?: FEEBezier;
		}
	}

	interface FEEExpression {
		mode: FEEMode;
		speed?: number;
		color?: string;
		repeat: number;
		leftEye: FEEPart;
		rightEye: FEEPart;
		nose: FEEPart;
		mouth: FEEPart;
	}

}

export {};