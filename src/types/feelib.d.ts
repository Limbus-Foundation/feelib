// FEELIB DECLARION : 

declare global {

    type FEEMode =  "POLYGON" | "IMAGE";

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
            polygon?: number[];
        }
    }

    interface FEEExpression {
        mode : FEEMode;
        repeat : number;
        leftEye: FEEPart;
        rightEye: FEEPart;
        nose: FEEPart;
        mouth: FEEPart;
    }

}

export {};