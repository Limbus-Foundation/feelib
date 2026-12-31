// ANIMATION ENGINE [CLASS] :

import type {
    FEEMode,
    FEEPart,
    FEEExpression,
    FEEPolygon,
    FEEBezier
} from "../../types/types.js";

type FEEPartName = "leftEye" | "rightEye" | "nose" | "mouth" | "head";
type FEERender = FEEPart["render"];

interface FEEPose {
	x: number;
	y: number;
	width: number;
	height: number;
	rotation: number;
	radius: number;
};

const PART_NAMES: FEEPartName[] = ["head", "leftEye", "rightEye", "nose", "mouth"];
const KEYFRAME_DURATION = 400;
const DEFAULT_POSE: FEEPose = { x: 0, y: 0, width: 0, height: 0, rotation: 0, radius: 0 };

export class AnimationEngine {

	private readonly canvas: HTMLCanvasElement;
	private readonly context: CanvasRenderingContext2D;

	private expression: FEEExpression | null = null;

	private poses = new Map<FEEPartName, FEEPose>();
	private fromPoses = new Map<FEEPartName, FEEPose>();
	private images = new Map<string, HTMLImageElement>();

	private frameId: number | null = null;
	private startTime: number | null = null;

	constructor(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) {
		this.canvas = canvas;
		this.context = context;
	};

	public play = (expression: FEEExpression): void => {

		this.stop();

		this.expression = expression;
		this.fromPoses = new Map(this.poses);
		this.poses.clear();
		this.startTime = null;

		this.frameId = requestAnimationFrame(this.animate);

	};

	public stop = (): void => {

		if (this.frameId !== null) cancelAnimationFrame(this.frameId);
		this.frameId = null;

	};

	private lerp = (start: number, end: number, amount: number): number => start + (end - start) * amount;

	private ease = (amount: number): number => amount * amount * (3 - 2 * amount);

	private lerpPose = (start: FEEPose, end: FEEPose, amount: number): FEEPose => ({
		x: this.lerp(start.x, end.x, amount),
		y: this.lerp(start.y, end.y, amount),
		width: this.lerp(start.width, end.width, amount),
		height: this.lerp(start.height, end.height, amount),
		rotation: this.lerp(start.rotation, end.rotation, amount),
		radius: this.lerp(start.radius, end.radius, amount)
	});

	private keyframe = (track: number[] | undefined, index: number, fallback: number): number => {
		if (!track || track.length === 0) return fallback;
		return track[Math.min(index, track.length - 1)];
	};

	private poseAt = (part: FEEPart, index: number): FEEPose => {

		const { x, y, width, height, rotation, radius } = part.transform;

		return {
			x: this.keyframe(x, index, DEFAULT_POSE.x),
			y: this.keyframe(y, index, DEFAULT_POSE.y),
			width: this.keyframe(width, index, DEFAULT_POSE.width),
			height: this.keyframe(height, index, DEFAULT_POSE.height),
			rotation: this.keyframe(rotation, index, DEFAULT_POSE.rotation),
			radius: this.keyframe(radius, index, DEFAULT_POSE.radius)
		};

	};

	private isFrames = (polygon: FEEPolygon): polygon is number[][] => {
		return Array.isArray(polygon[0]);
	};

	private countSegments = (expression: FEEExpression): number => {

		let longest = 1;

		for (const name of PART_NAMES) {

			const part = expression[name];
			if (!part) continue;

			const transform = part.transform;
			const polygon = part.render.polygon;

			const polygonLength = polygon && this.isFrames(polygon) ? polygon.length : 1;
			const radius = part.render.radius;
			const radiusLength = radius && this.isFrames(radius) ? radius.length : 1;
			const bezier = part.render.bezier;
			const bezierLength = bezier && this.isBezierFrames(bezier) ? bezier.length : 1;

			longest = Math.max(
				longest,
				transform.x.length,
				transform.y.length,
				transform.width.length,
				transform.height.length,
				transform.rotation?.length ?? 0,
				transform.radius?.length ?? 0,
				polygonLength,
				radiusLength,
				bezierLength
			);

		};

		return longest - 1;

	};

	private frameAt = (track: FEEPolygon | undefined, index: number): number[] => {

		if (!track || track.length === 0) return [];
		if (!this.isFrames(track)) return track;

		return track[Math.min(index, track.length - 1)];

	};

	private isBezierFrames = (bezier: FEEBezier): bezier is number[][][] => {
		return bezier.some(item => Array.isArray(item[0]));
	};

	private curvesAt = (render: FEERender, index: number): number[][] => {

		const bezier = render.bezier;
		if (!bezier || bezier.length === 0) return [];
		if (!this.isBezierFrames(bezier)) return bezier;

		return bezier[Math.min(index, bezier.length - 1)];

	};

	private isCurved = (curve: number[] | undefined): boolean => curve !== undefined && curve.length === 4;

	private controlsAt = (render: FEERender, index: number, points: number[]): number[] => {

		const curves = this.curvesAt(render, index);
		const controls: number[] = [];

		for (let edge = 0; edge < points.length / 2; edge++) {

			const curve = curves[edge];

			if (this.isCurved(curve)) {
				controls.push(...curve);
				continue;
			};

			const next = (edge * 2 + 2) % points.length;
			const [x, y, nextX, nextY] = [points[edge * 2], points[edge * 2 + 1], points[next], points[next + 1]];

			controls.push(this.lerp(x, nextX, 1 / 3), this.lerp(y, nextY, 1 / 3), this.lerp(x, nextX, 2 / 3), this.lerp(y, nextY, 2 / 3));

		};

		return controls;

	};

	private cornersAt = (render: FEERender, index: number, count: number, globalRadius: number): number[] => {

		const radius = this.frameAt(render.radius, index);
		const curves = this.curvesAt(render, index);

		return Array.from({ length: count }, (_, corner) => {
			if (this.isCurved(curves[corner]) || this.isCurved(curves[(corner - 1 + count) % count])) return 0;
			return radius[corner] >= 0 ? radius[corner] : globalRadius;
		});

	};

	private lerpPolygon = (start: number[], end: number[], amount: number): number[] => {

		if (start.length !== end.length) return start;

		return start.map((point, index) => this.lerp(point, end[index], amount));

	};

	private animate = (time: number): void => {

		const expression = this.expression;
		if (!expression) return;

		this.startTime ??= time;

		const duration = expression.speed || KEYFRAME_DURATION;
		const segments = this.countSegments(expression);
		const cycle = segments * duration;

		const elapsed = time - this.startTime;
		const transition = this.fromPoses.size > 0 ? duration : 0;
		const timeline = Math.max(elapsed - transition, 0);

		const total = expression.repeat < 0 ? Infinity : cycle * (expression.repeat + 1);
		const finished = elapsed >= transition && (cycle === 0 || timeline >= total);

		let position = 0;
		if (cycle > 0) position = finished ? segments : (timeline % cycle) / duration;

		const index = Math.floor(position);
		const amount = this.ease(position - index);

		for (const name of PART_NAMES) {

			const part = expression[name];
			if (!part) continue;

			let pose = this.lerpPose(this.poseAt(part, index), this.poseAt(part, index + 1), amount);

			const from = this.fromPoses.get(name);
			if (from && elapsed < transition) pose = this.lerpPose(from, this.poseAt(part, 0), this.ease(elapsed / transition));

			this.poses.set(name, pose);

		};

		this.draw(index, amount);

		this.frameId = finished ? null : requestAnimationFrame(this.animate);

	};

	private hasShape = (mode: FEEMode, render: FEERender, pose: FEEPose): boolean => {
		if (pose.width <= 0 || pose.height <= 0) return false;
		if (mode === "POLYGON") return !!render.polygon?.length;

		const image = this.images.get(render.image ?? "");
		return !!image && image.complete && image.naturalWidth > 0;
	};

	private draw = (index: number, amount: number): void => {

		const expression = this.expression;
		if (!expression) return;

		this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);

		let cut = false;

		for (const name of PART_NAMES) {

			const part = expression[name];
			const pose = this.poses.get(name);
			if (!part || !pose) continue;

			this.drawPart(expression.mode, part.render, pose, index, amount, cut);

			if (name === "head") cut = this.hasShape(expression.mode, part.render, pose);

		};

	};

	private drawPart = (mode: FEEMode, render: FEERender, pose: FEEPose, index: number, amount: number, cut: boolean): void => {

		this.context.save();

		if (cut) this.context.globalCompositeOperation = "destination-out";

		this.context.translate(pose.x + pose.width / 2, pose.y + pose.height / 2);
		this.context.rotate(pose.rotation * Math.PI / 180);
		this.context.translate(-pose.width / 2, -pose.height / 2);

		if (mode === "IMAGE") this.drawImage(render, pose);
		if (mode === "POLYGON") this.drawPolygon(render, pose, index, amount);

		this.context.restore();

	};

	private drawImage = (render: FEERender, pose: FEEPose): void => {

		if (!render.image) return;

		let image = this.images.get(render.image);

		if (!image) {
			image = new Image();
			image.onload = () => this.draw(0, 0);
			image.src = render.image;
			this.images.set(render.image, image);
		};

		if (image.complete && image.naturalWidth > 0) this.context.drawImage(image, 0, 0, pose.width, pose.height);

	};

	private tracePath = (vertices: [number, number][], radii: number[], controls: number[]): void => {

		const count = vertices.length;
		if (count < 2) return;

		const corners = vertices.map((current, i) => this.limitRadius(vertices[(i - 1 + count) % count], current, vertices[(i + 1) % count], radii[i]));

		this.context.beginPath();

		const [startX, startY] = this.cornerEdge(vertices, corners, 0, 1);
		this.context.moveTo(startX, startY);

		for (let i = 0; i < count; i++) {

			const next = (i + 1) % count;
			const [endX, endY] = this.cornerEdge(vertices, corners, next, i);
			const [c1x, c1y, c2x, c2y] = controls.slice(i * 4, i * 4 + 4);

			if (this.isStraight(vertices[i], vertices[next], c1x, c1y) && this.isStraight(vertices[i], vertices[next], c2x, c2y)) this.context.lineTo(endX, endY);
			else this.context.bezierCurveTo(c1x, c1y, c2x, c2y, endX, endY);

			if (corners[next] > 0) {
				const [outX, outY] = this.cornerEdge(vertices, corners, next, (next + 1) % count);
				this.context.arcTo(vertices[next][0], vertices[next][1], outX, outY, corners[next]);
			};

		};

		this.context.closePath();

	};

	private cornerEdge = (vertices: [number, number][], corners: number[], corner: number, neighbor: number): [number, number] => {

		const [x, y] = vertices[corner];
		if (corners[corner] <= 0) return [x, y];

		const count = vertices.length;
		const previous = vertices[(corner - 1 + count) % count];
		const next = vertices[(corner + 1) % count];
		const angle = this.angleBetween(previous, vertices[corner], next);
		const length = Math.hypot(vertices[neighbor][0] - x, vertices[neighbor][1] - y);
		const amount = corners[corner] / Math.tan(angle / 2) / length;

		return [this.lerp(x, vertices[neighbor][0], amount), this.lerp(y, vertices[neighbor][1], amount)];

	};

	private isStraight = (start: [number, number], end: [number, number], x: number, y: number): boolean => {
		return Math.abs((end[0] - start[0]) * (y - start[1]) - (end[1] - start[1]) * (x - start[0])) < 0.01;
	};

	private angleBetween = (previous: [number, number], current: [number, number], next: [number, number]): number => {

		const ax = previous[0] - current[0];
		const ay = previous[1] - current[1];
		const bx = next[0] - current[0];
		const by = next[1] - current[1];

		return Math.acos(Math.max(-1, Math.min(1, (ax * bx + ay * by) / (Math.hypot(ax, ay) * Math.hypot(bx, by)))));

	};

	private limitRadius = (previous: [number, number], current: [number, number], next: [number, number], radius: number): number => {

		const ax = previous[0] - current[0];
		const ay = previous[1] - current[1];
		const bx = next[0] - current[0];
		const by = next[1] - current[1];

		const lengthA = Math.hypot(ax, ay);
		const lengthB = Math.hypot(bx, by);

		if (lengthA === 0 || lengthB === 0) return 0;

		const angle = this.angleBetween(previous, current, next);

		return Math.max(0, Math.min(radius, Math.min(lengthA, lengthB) / 2 * Math.tan(angle / 2)));

	};

	private drawPolygon = (render: FEERender, pose: FEEPose, index: number, amount: number): void => {

		const start = this.frameAt(render.polygon, index);
		const end = this.frameAt(render.polygon, index + 1);

		if (start.length < (render.bezier ? 4 : 6) || end.length !== start.length) return;

		const points = this.lerpPolygon(start, end, amount);
		const vertices: [number, number][] = [];

		for (let i = 0; i + 1 < points.length; i += 2) {
			vertices.push([points[i] * pose.width, points[i + 1] * pose.height]);
		};

		const count = vertices.length;
		const radii = this.lerpPolygon(this.cornersAt(render, index, count, pose.radius), this.cornersAt(render, index + 1, count, pose.radius), amount);

		const controls = this.lerpPolygon(this.controlsAt(render, index, start), this.controlsAt(render, index + 1, end), amount);

		this.tracePath(vertices, radii, controls.map((value, i) => value * (i % 2 === 0 ? pose.width : pose.height)));

		// this.context.fillStyle = this.expression?.color || "white";
		// this.context.fill();

		this.context.fillStyle = this.context.globalCompositeOperation === "destination-out" ? "black" : this.expression?.color || "white";
		this.context.fill();

	};

};