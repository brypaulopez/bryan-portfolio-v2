import { useEffect, useState, useRef } from "react";
import { StudyHero, MagneticLink } from "./hero/StudyHero";
import { activeHero } from "./hero/config";
import { projects } from "./data";
import { Viewer } from "./Viewer";
const base = import.meta.env.BASE_URL;
const chapters = [
	"Home",
	"About",
	"Work",
	"Capabilities",
	"Process",
	"Experience",
	"Contact",
];
const phases = [
	[
		"Discover",
		"I trace the user’s workflow and agree with stakeholders on the problem to solve.",
		"Requirements",
	],
	[
		"Architect",
		"I map how data moves between services and identify dependencies before we commit to a plan.",
		"System design",
	],
	[
		"Develop",
		"I build in small increments and test the full path from interface to API to device.",
		"Integration",
	],
	[
		"Deliver",
		"I coordinate the release, check it against the requirements and use feedback to plan the next change.",
		"Release",
	],
];
const skills = [
	[
		"Full-stack development",
		"I connect the interface people use to the services and data behind it.",
		"React · TypeScript · PHP · CodeIgniter · MySQL",
	],
	[
		"Mobile and desktop",
		"I build applications that work with physical devices, from display players to receipt printers.",
		"Kotlin · Ionic · Electron · Bluetooth · RabbitMQ",
	],
	[
		"Technical project management",
		"I turn business priorities into a delivery plan.",
		"I clarify requirements with clients, sequence dependencies and coordinate handoffs between teams.",
	],
	[
		"Integration debugging",
		"I isolate faults where software and hardware meet.",
		"For a missing receipt, that means checking the print request, Bluetooth connection and printer separately.",
	],
];
const roles = [
	[
		"Freelance",
		"Independent work",
		"Digital projects",
		"My freelance work brings together hands-on development and the project planning skills I use to guide delivery.",
	],
	[
		"My Biz Niche",
		"Jul – Sep 2026",
		"Project Manager",
		"I coordinated timelines and handoffs across web development, SEO and paid search teams for client projects.",
	],
	[
		"Seer AI",
		"Jan – Jul 2026",
		"Project Manager",
		"I coordinated parcel research and GIS projects, translating stakeholder requests into tasks for research and engineering teams.",
	],
	[
		"Clibase Technology",
		"Jan – Mar 2026",
		"Software Engineer",
		"I worked on Android and mobile point-of-sale applications and investigated Bluetooth receipt printing issues.",
	],
	[
		"TEO",
		"Jul 2024 – Jan 2026",
		"Software Developer → Senior Software Developer",
		"I built web, mobile and desktop applications and worked on mapping and environmental monitoring systems. I progressed to Senior Software Developer in May 2025.",
	],
];
const pad = (n: number) => String(n + 1).padStart(2, "0");
const clamp = (x: number) => Math.min(1, Math.max(0, x));
function useJourney() {
	const [active, setActive] = useState(0),
		[slide, setSlide] = useState(0),
		[phase, setPhase] = useState(0);
	useEffect(() => {
		const sections = Array.from(
			document.querySelectorAll<HTMLElement>("main>section"),
		);
		const rail = document.querySelector<HTMLElement>(".rail");
		let raf = 0;
		function measure() {
			raf = 0;
			let current = 0;
			const height = window.visualViewport?.height ?? innerHeight;
			for (const [i, s] of sections.entries()) {
				const rect = s.getBoundingClientRect();
				if (rect.top <= height * 0.38) current = i;
				if (rect.bottom < 0 || rect.top > height) continue;
				const progress = clamp((height - rect.top) / (height + rect.height));
				s.style.setProperty("--p", String(progress));
				s.classList.toggle("lit", rect.top < height * 0.86);
				if (s.id === "work" || s.id === "process") {
					// Measure the actual sticky travel. Mobile browser chrome changes
					// the visual viewport independently of the stable stage height.
					const stage = s.firstElementChild;
					if (!stage) continue;
					const range =
						getComputedStyle(stage).position === "sticky"
							? rect.height - stage.getBoundingClientRect().height
							: 0;
					const ratio = range > 0 ? clamp(-rect.top / range) : 0;
					s.style.setProperty("--scrub", String(ratio));
					if (s.id === "work") {
						// Use untransformed layout coordinates so the previous scroll frame
						// cannot change the distance we measure.
						if (!rail) continue;
						const last = rail.lastElementChild;
						const first = rail.firstElementChild;
						if (
							!(first instanceof HTMLElement) ||
							!(last instanceof HTMLElement)
						)
							continue;
						const distance = Math.max(
							0,
							last.offsetLeft -
								first.offsetLeft +
								last.offsetWidth -
								rail.clientWidth,
						);
						rail.style.setProperty("--shift", -distance * ratio + "px");
						setSlide(Math.round(ratio * (projects.length - 1)));
					} else
						setPhase(
							range > 0
								? Math.min(phases.length - 1, Math.floor(ratio * phases.length))
								: -1,
						);
				}
			}
			setActive(current);
			document.documentElement.style.setProperty(
				"--progress",
				String(
					clamp(
						scrollY /
							Math.max(1, document.documentElement.scrollHeight - height),
					),
				),
			);
		}
		function request() {
			if (!raf) raf = requestAnimationFrame(measure);
		}
		function light(e: PointerEvent) {
			if (e.pointerType !== "mouse") return;
			const el = (e.target as Element).closest<HTMLElement>(".reflect");
			if (!el) return;
			const r = el.getBoundingClientRect();
			el.style.setProperty("--x", e.clientX - r.left + "px");
			el.style.setProperty("--y", e.clientY - r.top + "px");
		}
		const observer = new ResizeObserver(request);
		for (const section of sections) observer.observe(section);
		// The browser may resolve the fragment before React mounts the chapters.
		// Respect native history restoration and anyone who has already scrolled.
		const hash = location.hash;
		const target = sections.find((section) => "#" + section.id === hash);
		if (target && !window.scrollY) {
			target.scrollIntoView({ behavior: "instant" });
		}
		measure();
		window.addEventListener("scroll", request, { passive: true });
		window.addEventListener("resize", request);
		window.visualViewport?.addEventListener("resize", request);
		document.addEventListener("pointermove", light);
		return () => {
			cancelAnimationFrame(raf);
			observer.disconnect();
			window.removeEventListener("scroll", request);
			window.removeEventListener("resize", request);
			window.visualViewport?.removeEventListener("resize", request);
			document.removeEventListener("pointermove", light);
		};
	}, []);
	return { active, slide, phase };
}
function Network({ step }: { step: number }) {
	return (
		<svg className="network" viewBox="0 0 480 330" aria-hidden="true">
			<defs>
				<pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">
					<circle cx="2" cy="2" r=".9" fill="#8ec5ff" opacity=".35" />
				</pattern>
			</defs>
			<rect width="480" height="330" fill="url(#dots)" />
			{[45, 86, 131].map((r) => (
				<circle
					key={r}
					cx="240"
					cy="165"
					r={r}
					strokeDasharray="3 7"
					opacity=".52"
				/>
			))}
			<g className="scan">
				<path d="M240 165V34A131 131 0 0 1 350 94Z" fill="#8ec5ff19" />
			</g>
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<g key={i} transform={"rotate(" + i * 60 + " 240 165)"}>
					<path className="wire" pathLength="1" d="M240 165V54L336 109" />
					<rect
						x="230"
						y="44"
						width="20"
						height="20"
						rx="4"
						fill={step >= 2 ? "#87d8ff" : "#102843"}
					/>
				</g>
			))}
			<circle cx="240" cy="165" r="42" fill="#10233d" />
			<path
				strokeWidth="3"
				d={
					[
						"M250 174l14 14M254 160a18 18 0 1 1-36 0a18 18 0 1 1 36 0",
						"M210 155l30-15 30 15-30 15zM210 168l30 15 30-15M210 180l30 15 30-15",
						"M225 150l-15 15 15 15M255 150l15 15-15 15M246 143l-12 44",
						"M217 166l16 16 30-35",
					][step]
				}
			/>
		</svg>
	);
}
function workTo(i: number, instant = false) {
	const s = document.getElementById("work");
	if (
		!s?.firstElementChild ||
		getComputedStyle(s.firstElementChild).position !== "sticky"
	)
		return;
	window.scrollTo({
		top:
			s.offsetTop +
			((s.offsetHeight - innerHeight) * i) / (projects.length - 1),
		behavior: instant ? "instant" : "smooth",
	});
}
export function App() {
	const { active, slide, phase } = useJourney();
	const [menu, setMenu] = useState(false),
		[viewer, setViewer] = useState<number | null>(null);
	const [skill, setSkill] = useState("React");
	const toggle = useRef<HTMLButtonElement>(null);
	useEffect(() => {
		if (!menu) return;
		function handleEscape(event: KeyboardEvent) {
			if (event.key === "Escape") {
				setMenu(false);
				toggle.current?.focus();
			}
		}
		function hide() {
			setMenu(false);
		}
		window.addEventListener("keydown", handleEscape);
		window.addEventListener("hashchange", hide);
		function outside(e: Event) {
			if (e.target instanceof Element && !e.target.closest(".mast")) hide();
		}
		document.addEventListener("focusin", outside);
		document.addEventListener("pointerdown", outside);
		return () => {
			window.removeEventListener("keydown", handleEscape);
			window.removeEventListener("hashchange", hide);
			document.removeEventListener("focusin", outside);
			document.removeEventListener("pointerdown", outside);
		};
	}, [menu]);
	return (
		<>
			<a className="skip" href="#main">
				Skip to content
			</a>
			<header
				className={"mast " + (menu ? "open " : "") + (active ? "solid" : "")}
			>
				<a href="#home">
					<img className="logo" src={base + "brand/mark.png"} alt="PRISM" />
				</a>
				<button
					type="button"
					ref={toggle}
					className="toggle"
					aria-expanded={menu}
					aria-controls="chapters"
					onClick={() => setMenu(!menu)}
				>
					{menu ? "Close ×" : "Menu ☰"}
				</button>
				<nav id="chapters" aria-label="Chapters">
					{chapters.map((title, i) => (
						<a
							key={title}
							aria-current={i === active ? "location" : undefined}
							onClick={() => setMenu(false)}
							href={"#" + title.toLowerCase()}
						>
							{title}
						</a>
					))}
				</nav>
				<a className="talk" href="#contact">
					Get in touch ↗
				</a>
			</header>
			<main id="main">
				<StudyHero study={activeHero} />
				<section id="about" className="chapter about reflect">
					<div>
						<small>02 / About</small>
						<h2>
							More than
							<br />
							<em>just code.</em>
						</h2>
					</div>
					<div className="layers" aria-hidden="true">
						<i />
						<i />
						<i />
					</div>
					<div className="intro">
						<p>
							I’m Bryan Paulo Lopez, a software engineer and technical project
							manager. I start with the business problem and the people who face
							it.
						</p>
						<p>
							I work with clients to define requirements, design how systems fit
							together and build the software. I also coordinate the people and
							decisions that get it into use.
						</p>
						<a href="#experience">My journey ↗</a>
					</div>
				</section>
				<section id="work">
					<div className="stage">
						<div className="work-title">
							<div>
								<small>03 / Selected work</small>
								<h2>
									Featured <em>projects.</em>
								</h2>
							</div>
							<div className="numbers">
								{projects.map((p, i) => (
									<button
										type="button"
										key={p.title}
										aria-label={"Show " + p.title}
										aria-current={i === slide}
										onClick={() => workTo(i)}
									>
										{pad(i)}
									</button>
								))}
							</div>
						</div>
						<div className="rail">
							{projects.map((p, i) => (
								<button
									type="button"
									key={p.title}
									className="exhibit reflect"
									style={{ "--position": i } as React.CSSProperties}
									onFocus={(e) => {
										if (
											e.target.matches(":focus-visible") &&
											!e.currentTarget.dataset.restoring &&
											!document.querySelector("dialog")
										)
											workTo(i, true);
									}}
									onClick={() => setViewer(i)}
									aria-label={"View " + p.title + " case study"}
								>
									<span className="visual">
										<img
											loading="lazy"
											src={base + "work/" + i + ".jpg"}
											alt=""
										/>
										<small>
											{i === 7
												? "Portfolio V1 · Home"
												: "V1 project illustration"}
										</small>
									</span>
									<span className="caption">
										<small>
											{pad(i)} / {p.category}
										</small>
										<strong>{p.title} ↗</strong>
										{p.summary}
									</span>
								</button>
							))}
						</div>
						<div className="meter" />
					</div>
				</section>
				<section id="capabilities" className="chapter split">
					<div>
						<small>04 / Capabilities</small>
						<h2>
							What <em>I do.</em>
						</h2>
					</div>
					<div>
						{skills.map(([title, short, long], i) => (
							<details key={title} className="reflect">
								<summary>
									<svg viewBox="0 0 48 48" aria-hidden="true">
										<path
											d={
												[
													"M15 10L2 24l13 14m18-28l13 14-13 14M29 4L19 44",
													"M4 8H34V34H4ZM14 40h12M35 18h10v24H31v-8",
													"M3 15l21-11 21 11-21 11zM3 24l21 11 21-11M3 33l21 11 21-11",
													"M40 40L30 30M34 19a15 15 0 1 1-30 0 15 15 0 1 1 30 0",
												][i]
											}
										/>
									</svg>
									{title}
								</summary>
								<p>{short}</p>
								<p>{long}</p>
							</details>
						))}
					</div>
				</section>
				<section id="process">
					<div className="stage">
						<small>05 / Engineering process</small>
						<h2>
							From idea to <em>deployment.</em>
						</h2>
						<div className="console">
							<Network step={Math.max(0, phase)} />
							<div className="steps">
								{phases.map(([title, desc, label], i) => (
									<article
										key={title}
										aria-current={phase === i ? "step" : undefined}
										className={phase === i ? "current" : ""}
									>
										<h3>
											{pad(i)}　{title}
										</h3>
										<small>{label}</small>
										<p>{desc}</p>
									</article>
								))}
							</div>
						</div>
						<div className="meter" />
					</div>
				</section>
				<section id="experience" className="chapter split">
					<div>
						<small>06 / Experience</small>
						<h2>
							My <em>journey.</em>
						</h2>
						<button
							type="button"
							className="pill"
							onClick={() => setViewer(-1)}
						>
							View my CV ↗
						</button>
						<div className="stack">
							<small>Skills in practice</small>
							{["React", "Kotlin", "Electron", "Ionic", "PHP"].map((item) => (
								<button
									type="button"
									key={item}
									aria-pressed={skill === item}
									onClick={() => setSkill(item)}
								>
									{item}
								</button>
							))}
							<p aria-live="polite">
								{projects
									.filter((item) => item.stack.includes(skill))
									.map((item) => item.title)
									.join(" · ")}
							</p>
						</div>
					</div>
					<div className="timeline">
						{roles.map(([name, date, title, desc]) => (
							<details key={name}>
								<summary>
									<span>
										<small>{date}</small>
										{name}
										<span>{title}</span>
									</span>
								</summary>
								<p>{desc}</p>
							</details>
						))}
					</div>
				</section>
				<section id="contact" className="chapter closing reflect">
					<div>
						<small>07 / Contact</small>
						<h2>
							Let’s build
							<br />
							something
							<br />
							<em>together.</em>
						</h2>
						<p>
							Starting a product or untangling an existing system? Tell me what
							needs to change and who it matters to.
						</p>
						<div className="links">
							<MagneticLink href="mailto:brypaulopez@gmail.com">
								Email me ↗
							</MagneticLink>
							<a href="https://github.com/brypaulopez">GitHub ↗</a>
							<a href="https://www.linkedin.com/in/bryan-paulo-lopez-20a683303/">
								LinkedIn ↗
							</a>
						</div>
					</div>
					<div className="closing-art">
						<img
							loading="lazy"
							src={base + "brand/glass.png"}
							alt="PRISM Glass"
						/>
					</div>
				</section>
			</main>
			<footer>
				<img className="logo" src={base + "brand/mark.png"} alt="PRISM" />©
				Bryan Lopez<a href="#home">Back to top ↑</a>
			</footer>
			{viewer !== null && (
				<Viewer initial={viewer} close={() => setViewer(null)} />
			)}
		</>
	);
}
