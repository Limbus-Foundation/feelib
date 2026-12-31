
<img width="100%" alt="Feelib Banner" src="https://github.com/user-attachments/assets/71c9a2e5-f1a2-4017-aa7a-c6d8652707a7" />

# Feelib · Facial Expression Engine

**Procedural Facial Animation Engine for JavaScript / TypeScript.**

Feelib is a lightweight facial animation engine designed to create expressive digital characters using Canvas 2D.

It provides a declarative API for defining, interpolating and animating facial expressions through customizable facial parts, geometric shapes and Bézier curves.

Feelib focuses on procedural animation primitives rather than predefined character designs or expressions.

<img width="100%" alt="bot-expressions" src="https://github.com/user-attachments/assets/94179f9c-84f6-4336-a951-38e736b12a84" />

---

# Installation

```bash
npm install @limbusfoundation/feelib
```

# Getting Started

Create a Feelib instance by providing a container element and the canvas dimensions.

```typescript
import { FEELib } from "@limbusfoundation/feelib";

const container = document.getElementById("character")!;

const face = new FEELib(container, 300, 300);
```

Feelib automatically creates and mounts a Canvas 2D element inside the provided container.

---

# API

| Method | Param | Description |
| --- | --- | --- |
| `constructor()` | `container, width, height` | Creates a facial animation instance. |
| `loadExpression()` | `expression: FEEExpression` | Loads and plays an expression. |
| `cacheExpression()` | `expression: FEEExpression` | Stores an expression for later use. |
| `loadExpressionFromCache()` | `name: string` | Plays a previously cached expression. |
| `clearExpressionCache()` | `name?: string` | Removes one or all cached expressions. |
| `stop()` | — | Stops the current animation. |

---

# Expressions

Expressions are declarative objects describing the character's facial configuration and animation.

Each expression defines its animation mode, playback settings and facial parts.

```typescript
const expression = new FEELib(feeLibContainer, 300, 300);

const roundEye = [0.5, 0, 0.5, 1];
const heartEye = [0.5, 0.25, 0.5, 1];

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
```

## Expression Properties

| Property | Type | Description |
| --- | --- | --- |
| `mode` | `FEEMode` | Defines the rendering mode. |
| `name` | `string` | Optional expression identifier. |
| `speed` | `number` | Duration of each animation segment in milliseconds. |
| `color` | `string` | Expression rendering color. |
| `repeat` | `number` | Defines how many times the animation repeats. |

### Animation Repeat

The `repeat` property controls expression playback:

| Value | Behavior |
| --- | --- |
| `-1` | Repeats indefinitely. |
| `0` | Plays once. |
| `1` | Plays twice. |

---

# Facial Parts

Every expression contains four facial parts:

- `leftEye`
- `rightEye`
- `nose`
- `mouth`

Each part is composed of two main properties:

```typescript
{
    transform: {},
    render: {}
}
```

## Transform

The `transform` property defines the position, dimensions and optional geometric transformations of a facial part.

| Property | Type | Description |
| --- | --- | --- |
| `x` | `number[]` | Horizontal position keyframes. |
| `y` | `number[]` | Vertical position keyframes. |
| `width` | `number[]` | Width keyframes. |
| `height` | `number[]` | Height keyframes. |
| `rotation` | `number[]` | Rotation keyframes. |
| `radius` | `number[]` | Optional radius keyframes. |

Each array represents a sequence of animation keyframes.

```typescript
transform: {
    x: [60, 65, 60],
    y: [80],
    width: [50],
    height: [40, 30, 40],
    rotation: [0, 10, 0]
}
```

Values are interpolated during playback.

---

# Rendering

The `render` property defines the visual representation of a facial part.

Feelib supports different rendering primitives through the expression mode.

## Polygon

Polygon geometry is defined using normalized coordinates.

```typescript
render: {
    polygon: [
        0.5, 0,
        1, 1,
        0, 1
    ]
}
```

Coordinates range from `0` to `1` and are scaled according to the part's dimensions.

Polygon geometry can also contain multiple keyframes for shape morphing.

```typescript
render: {
    polygon: [
        [
            0.5, 0,
            1, 1,
            0, 1
        ],
        [
            0.5, 0.2,
            1, 0.8,
            0, 0.8
        ]
    ]
}
```

Polygon morphing interpolates corresponding vertices between keyframes.

For consistent morphing, polygon keyframes must contain the same number and order of vertices.

## Bézier Curves

Feelib supports Bézier curve controls for defining curved polygon edges.

Each edge can contain control points:

```typescript
render: {
    bezier: [
        [0.25, 0.1, 0.75, 0.1],
        [],
        [0.25, 0.9, 0.75, 0.9],
        []
    ]
}
```

An empty array represents a straight edge.

Bézier controls can also be animated through multiple keyframes.

## Corner Radius

Polygon corners can have individual radius values.

```typescript
render: {
    polygon: [
        0, 0,
        1, 0,
        1, 1,
        0, 1
    ],
    radius: [0.1, 0.1, 0.1, 0.1]
}
```

Radius values can also be defined as animation keyframes.

---

# Animation Engine

Feelib uses `requestAnimationFrame` to drive its animation loop.

Expression properties are interpolated over time, allowing facial parts to smoothly transition between their defined keyframes.

The engine supports:

- Position interpolation.
- Dimension interpolation.
- Rotation interpolation.
- Polygon morphing.
- Bézier curve interpolation.
- Individual corner radius animation.
- Expression repetition.
- Animation playback control.

---

# Expression Cache

Expressions can be cached and reused without redefining their configuration.

```typescript
face.cacheExpression(happyExpression);

face.cacheExpression(sadExpression);
```

Load a cached expression:

```typescript
face.loadExpressionFromCache("happy");
```

Remove a specific expression:

```typescript
face.clearExpressionCache("happy");
```

Clear the entire cache:

```typescript
face.clearExpressionCache();
```

Expressions must have a `name` to be cached.

---

# Playback Control

Start an expression:

```typescript
face.loadExpression(happyExpression);
```

Stop the current animation:

```typescript
face.stop();
```

Expressions can be loaded directly or retrieved from the expression cache.

---

# TypeScript Support

Feelib provides exported TypeScript types for building custom expressions.

```typescript
import {
    FEELib,
    type FEEExpression,
    type FEEPart,
    type FEETransform,
    type FEEMode,
    type FEEPolygon,
    type FEEBezier
} from "@limbusfoundation/feelib";
```

| Type | Description |
| --- | --- |
| `FEEMode` | Available rendering modes. |
| `FEEExpression` | Complete facial expression definition. |
| `FEEPart` | Facial part configuration. |
| `FEETransform` | Facial part transformation properties. |
| `FEEPolygon` | Polygon geometry and keyframes. |
| `FEEBezier` | Bézier curve control points and keyframes. |

---

# Example

### `index.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Feelib Example</title>
</head>
<body>
    <div id="character"></div>
    <script type="module" src="./index.js"></script>
</body>
</html>
```

### `index.ts`

```typescript
import { FEELib } from "@limbusfoundation/feelib";

const container = document.getElementById("character")!;

const face = new FEELib(container, 300, 300);

// DEFINE EXPRESSIONS HERE

face.loadExpression(happyExpression);
```

---

# License (MIT)

Copyright (c) 2026 Limbus Foundation & Community

Copyright (c) 2026 Rhyan Eduardo Ferreira

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
