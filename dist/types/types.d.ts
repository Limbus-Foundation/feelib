export type FEEMode = "POLYGON" | "IMAGE";
export type FEEPolygon = number[] | number[][];
export type FEEBezier = number[][] | number[][][];
export interface FEETransform {
    x: number[];
    y: number[];
    width: number[];
    height: number[];
    rotation?: number[];
    radius?: number[];
}
export interface FEEPart {
    transform: FEETransform;
    render: {
        image?: string;
        polygon?: FEEPolygon;
        radius?: FEEPolygon;
        bezier?: FEEBezier;
    };
}
export interface FEEExpression {
    mode: FEEMode;
    name?: string;
    speed?: number;
    color?: string;
    repeat: number;
    leftEye: FEEPart;
    rightEye: FEEPart;
    nose: FEEPart;
    mouth: FEEPart;
}
