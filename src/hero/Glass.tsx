import { useEffect, useRef } from "react";
import fragment from "./studio.frag?raw";

export type Study = "a" | "b" | "c";
export type Optics = { x: number; y: number; progress: number };

export function Glass({
	study,
	optics,
}: {
	study: Study;
	optics: React.RefObject<Optics>;
}) {
	const surface = useRef<HTMLCanvasElement>(null);
	useEffect(() => {
		const canvas = surface.current;
		if (!canvas) return;
		const gl = canvas.getContext("webgl", {
			alpha: false,
			antialias: false,
			powerPreference: "low-power",
			depth: false,
		});
		if (!gl) {
			canvas.dataset.fallback = "webgl unavailable";
			return;
		}

		const shaders: WebGLShader[] = [];
		const program = gl.createProgram();
		const buffer = gl.createBuffer();
		if (!program || !buffer) {
			gl.deleteProgram(program);
			gl.deleteBuffer(buffer);
			canvas.dataset.fallback = "WebGL resources unavailable";
			return;
		}
		let frame = 0,
			previous = 0,
			visible = true;
		const motion = matchMedia("(prefers-reduced-motion: reduce)");
		const sample = { x: 0, y: 0, progress: 0 };
		const dispose = () => {
			cancelAnimationFrame(frame);
			gl.deleteBuffer(buffer);
			gl.deleteProgram(program);
			for (const shader of shaders) gl.deleteShader(shader);
		};
		const attach = (type: number, source: string) => {
			const shader = gl.createShader(type);
			if (!shader) {
				canvas.dataset.fallback = "Shader unavailable";
				return false;
			}
			shaders.push(shader);
			gl.shaderSource(shader, source);
			gl.compileShader(shader);
			if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
				canvas.dataset.fallback =
					gl.getShaderInfoLog(shader) || "Shader unavailable";
				return false;
			}
			gl.attachShader(program, shader);
			return true;
		};
		if (
			!attach(
				gl.VERTEX_SHADER,
				"attribute vec2 pos; void main(){gl_Position=vec4(pos,0.,1.);}",
			) ||
			!attach(gl.FRAGMENT_SHADER, fragment)
		) {
			dispose();
			return;
		}
		gl.linkProgram(program);
		if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
			canvas.dataset.fallback =
				gl.getProgramInfoLog(program) || "Program unavailable";
			dispose();
			return;
		}
		gl.useProgram(program);
		gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
		gl.bufferData(
			gl.ARRAY_BUFFER,
			new Float32Array([-1, -1, 3, -1, -1, 3]),
			gl.STATIC_DRAW,
		);
		const pos = gl.getAttribLocation(program, "pos");
		gl.enableVertexAttribArray(pos);
		gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
		const uniform = (name: string) => gl.getUniformLocation(program, name);
		const resolution = uniform("resolution"),
			pointer = uniform("pointer");
		const travel = uniform("travel"),
			phase = uniform("phase");
		gl.uniform1f(uniform("variant"), "abc".indexOf(study));
		const started = performance.now();
		const draw = (now: number) => {
			frame = 0;
			if (!visible || document.hidden || gl.isContextLost()) return;
			const reduced = motion.matches;
			if (now - previous >= (canvas.clientWidth < 650 ? 48 : 32) || reduced) {
				previous = now;
				const elapsed = (now - started) / 1000;
				for (const key of ["x", "y", "progress"] as const) {
					sample[key] +=
						((reduced ? 0 : optics.current[key]) - sample[key]) * 0.22;
				}
				gl.uniform2f(pointer, sample.x, sample.y);
				gl.uniform1f(travel, sample.progress);
				gl.uniform1f(phase, reduced ? 0 : Math.sin(elapsed * 0.38));
				gl.drawArrays(gl.TRIANGLES, 0, 3);
				if (!canvas.dataset.ready) canvas.dataset.ready = "true";
			}
			if (!reduced) frame = requestAnimationFrame(draw);
		};
		const resume = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(draw);
		};
		const resize = new ResizeObserver(() => {
			const scale = Math.min(
				1.4,
				window.devicePixelRatio,
				1080 / Math.max(canvas.clientWidth, canvas.clientHeight, 1),
			);
			canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
			canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
			gl.viewport(0, 0, canvas.width, canvas.height);
			gl.uniform2f(resolution, canvas.width, canvas.height);
			resume();
		});
		resize.observe(canvas);
		const observer = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			resume();
		});
		observer.observe(canvas);
		const lost = () => {
			delete canvas.dataset.ready;
			cancelAnimationFrame(frame);
		};
		canvas.addEventListener("webglcontextlost", lost);
		motion.addEventListener("change", resume);
		document.addEventListener("visibilitychange", resume);
		return () => {
			observer.disconnect();
			resize.disconnect();
			motion.removeEventListener("change", resume);
			document.removeEventListener("visibilitychange", resume);
			canvas.removeEventListener("webglcontextlost", lost);
			dispose();
		};
	}, [study, optics]);
	return (
		<div className="optical-field" aria-hidden="true">
			<img
				src={import.meta.env.BASE_URL + "hero/" + study + ".jpg"}
				alt=""
				fetchPriority="high"
				className="optical-poster"
			/>
			<canvas ref={surface} />
		</div>
	);
}
