import { useEffect, useRef } from "react";
import { Glass, type Study, type Optics } from "./Glass";
import "./study.css";

const studies = {
	a: "Cinematic Glass",
	b: "Editorial Engineering",
	c: "Immersive PRISM",
};

export function MagneticLink({
	href,
	children,
}: {
	href: string;
	children: React.ReactNode;
}) {
	return (
		<a
			className="magnetic-link"
			href={href}
			onPointerMove={(event) => {
				if (
					event.pointerType !== "mouse" ||
					matchMedia("(prefers-reduced-motion: reduce)").matches
				)
					return;
				const el = event.currentTarget,
					rect = el.getBoundingClientRect();
				el.style.setProperty(
					"--mx",
					(event.clientX - rect.left - rect.width / 2) * 0.12 + "px",
				);
				el.style.setProperty(
					"--my",
					(event.clientY - rect.top - rect.height / 2) * 0.22 + "px",
				);
			}}
			onPointerLeave={(event) => {
				event.currentTarget.style.removeProperty("--mx");
				event.currentTarget.style.removeProperty("--my");
			}}
		>
			<span>{children}</span>
		</a>
	);
}

function Ruling() {
	return (
		<svg
			className="study-ruling"
			aria-hidden="true"
			viewBox="0 0 600 600"
			fill="none"
		>
			<g stroke="currentColor" strokeWidth=".7">
				<path d="M0 300H600M300 0V600M60 60l480 480M60 540L540 60" />
				<circle cx="300" cy="300" r="230" />
				<circle cx="300" cy="300" r="218" strokeDasharray="1 8" />
				<path
					d="M70 300a230 230 0 0 1 460 0M300 70a230 230 0 0 1 0 460"
					strokeWidth="1.8"
				/>
				<path d="M62 292v16m-8-8h16m460-8v16m-8-8h16M292 70h16m-8-8v16M292 530h16m-8-8v16" />
			</g>
		</svg>
	);
}
export function StudyHero({ study }: { study: Study }) {
	const root = useRef<HTMLElement>(null);
	const optics = useRef<Optics>({ x: 0, y: 0, progress: 0 });
	useEffect(() => {
		const el = root.current;
		if (!el) return;
		const motion = matchMedia("(prefers-reduced-motion: reduce)");
		let frame = 0;
		const measure = () => {
			frame = 0;
			const rect = el.getBoundingClientRect(),
				height = el.clientHeight;
			const p = Math.max(
				0,
				Math.min(1, -rect.top / Math.max(1, height - innerHeight * 0.64)),
			);
			optics.current.progress = motion.matches ? 0 : p;
			el.style.setProperty("--travel", String(optics.current.progress));
			el.dataset.inView = String(rect.bottom > 84 && rect.top < innerHeight);
		};
		function enqueue() {
			if (!frame) frame = requestAnimationFrame(measure);
		}
		measure();
		window.addEventListener("scroll", enqueue, { passive: true });
		window.addEventListener("resize", enqueue);
		motion.addEventListener("change", enqueue);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", enqueue);
			window.removeEventListener("resize", enqueue);
			motion.removeEventListener("change", enqueue);
		};
	}, []);
	return (
		<section
			id="home"
			className={"study study-" + study}
			ref={root}
			aria-label={studies[study]}
			onPointerMove={(event) => {
				if (event.pointerType !== "mouse") return;
				const rect = event.currentTarget.getBoundingClientRect();
				optics.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
				optics.current.y = 1 - (event.clientY / window.innerHeight) * 2;
			}}
			onPointerLeave={() => {
				optics.current.x = 0;
				optics.current.y = 0;
			}}
		>
			<div className="study-stage">
				<div className="study-environment">
					<Glass study={study} optics={optics} />
					{study === "b" && <Ruling />}
				</div>
				<div className="study-signature">
					<i />
					Bryan Lopez
				</div>
				<h1 aria-label="Clarity in design. Precision in engineering.">
					<span className="phrase phrase-one">
						<span className="line">
							<span>
								Clarity <small>in</small>
							</span>
						</span>{" "}
						<span className="line">
							<em>design.</em>
						</span>
					</span>{" "}
					<span className="phrase phrase-two">
						<span className="line">
							<span>
								Precision <small>in</small>
							</span>
						</span>{" "}
						<span className="line">
							<em>engineering.</em>
						</span>
					</span>
				</h1>
				{study === "b" && (
					<div className="specimen-caption" aria-hidden="true">
						Fig. 01 <i /> Optical section
					</div>
				)}
				<div className="study-foot">
					<p>
						I turn business needs into software and guide technical teams from
						planning to release.
					</p>
					<MagneticLink href="#work">
						Explore my work <b>↗</b>
					</MagneticLink>
					<a
						className="study-next"
						href="#about"
						aria-label="Continue to About"
					>
						Scroll <i>↓</i>
					</a>
				</div>
			</div>
		</section>
	);
}
