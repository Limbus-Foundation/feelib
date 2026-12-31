// ANIMATION ENGINE [CLASS] :

type FEEPartName = Exclude<keyof FEEExpression, "mode" | "repeat">;
type FEERender = FEEPart["render"];

interface FEEPose {
	x: number;
	y: number;
	width: number;
	height: number;
	rotation: number;
	radius: number;
};

const PART_NAMES: FEEPartName[] = ["leftEye", "rightEye", "nose", "mouth"];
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

	private countSegments = (expression: FEEExpression): number => {

		let longest = 1;

		for (const name of PART_NAMES) {
			const transform = expression[name]?.transform;
			if (!transform) continue;
			longest = Math.max(longest, transform.x.length, transform.y.length, transform.width.length, transform.height.length, transform.rotation?.length ?? 0, transform.radius?.length ?? 0);
		};

		return longest - 1;

	};

	private animate = (time: number): void => {

		const expression = this.expression;
		if (!expression) return;

		this.startTime ??= time;

		const duration = KEYFRAME_DURATION;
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

		this.draw();

		this.frameId = finished ? null : requestAnimationFrame(this.animate);

	};

	private draw = (): void => {

		const expression = this.expression;
		if (!expression) return;

		this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);

		for (const name of PART_NAMES) {
			const part = expression[name];
			const pose = this.poses.get(name);
			if (part && pose) this.drawPart(expression.mode, part.render, pose);
		};

	};

	private drawPart = (mode: FEEMode, render: FEERender, pose: FEEPose): void => {

		this.context.save();

		this.context.translate(pose.x + pose.width / 2, pose.y + pose.height / 2);
		this.context.rotate(pose.rotation * Math.PI / 180);
		this.context.translate(-pose.width / 2, -pose.height / 2);

		if (mode === "IMAGE") this.drawImage(render, pose);
		if (mode === "POLYGON") this.drawPolygon(render, pose);

		this.context.restore();

	};

	private drawImage = (render: FEERender, pose: FEEPose): void => {

		if (!render.image) return;

		let image = this.images.get(render.image);

		if (!image) {
			image = new Image();
			image.onload = () => this.draw();
			image.src = render.image;
			this.images.set(render.image, image);
		};

		if (image.complete && image.naturalWidth > 0) this.context.drawImage(image, 0, 0, pose.width, pose.height);

	};

	private tracePath = (vertices: [number, number][], radius: number): void => {

		const count = vertices.length;
		const [firstX, firstY] = vertices[0];
		const [lastX, lastY] = vertices[count - 1];

		this.context.beginPath();
		this.context.moveTo((lastX + firstX) / 2, (lastY + firstY) / 2);

		for (let i = 0; i < count; i++) {
			const current = vertices[i];
			const next = vertices[(i + 1) % count];
			const previous = vertices[(i - 1 + count) % count];
			this.context.arcTo(current[0], current[1], next[0], next[1], this.limitRadius(previous, current, next, radius));
		};

		this.context.closePath();

	};

	private limitRadius = (previous: [number, number], current: [number, number], next: [number, number], radius: number): number => {

		const ax = previous[0] - current[0];
		const ay = previous[1] - current[1];
		const bx = next[0] - current[0];
		const by = next[1] - current[1];
		const lengthA = Math.hypot(ax, ay);
		const lengthB = Math.hypot(bx, by);

		if (lengthA === 0 || lengthB === 0) return 0;

		const angle = Math.acos(Math.max(-1, Math.min(1, (ax * bx + ay * by) / (lengthA * lengthB))));

		return Math.max(0, Math.min(radius, Math.min(lengthA, lengthB) / 2 * Math.tan(angle / 2)));

	};

	private drawPolygon = (render: FEERender, pose: FEEPose): void => {

		const points = render.polygon;
		if (!points || points.length < 6) return;

		const vertices: [number, number][] = [];
		for (let i = 0; i + 1 < points.length; i += 2) vertices.push([points[i] * pose.width, points[i + 1] * pose.height]);

		this.tracePath(vertices, pose.radius);

		this.context.fillStyle = "white";
		this.context.fill();

	};

};