import { useEffect, useRef, useState } from "react";
import { projects } from "./data";
const base = import.meta.env.BASE_URL;
const pdf = base + "bryan-lopez-resume.pdf";
type Page = {
	getViewport: (v: { scale: number }) => { width: number; height: number };
	render: (v: object) => { promise: Promise<void>; cancel: () => void };
};
type Resume = { numPages: number; getPage: (n: number) => Promise<Page> };
function CV() {
	const [doc, setDoc] = useState<Resume>(),
		[page, setPage] = useState(1),
		[zoom, setZoom] = useState(100),
		[status, setStatus] = useState("Loading CV…");
	const canvas = useRef<HTMLCanvasElement>(null);
	useEffect(() => {
		let live = true;
		let task: { destroy: () => void } | undefined;
		async function load() {
			const lib = await import(/* @vite-ignore */ base + "pdfjs/pdf.mjs");
			if (!live) return;
			lib.GlobalWorkerOptions.workerSrc = base + "pdfjs/pdf.worker.mjs";
			const loading = lib.getDocument(pdf);
			task = loading;
			const result = await loading.promise;
			if (live) setDoc(result);
		}
		load().catch(() => {
			if (live) setStatus("Unable to load CV. Use Open PDF below.");
		});
		return () => {
			live = false;
			task?.destroy();
		};
	}, []);
	useEffect(() => {
		if (!doc) return;
		let live = true,
			job: ReturnType<Page["render"]> | undefined;
		setStatus("Loading page…");
		doc
			.getPage(page)
			.then(async (p) => {
				if (!live) return;
				const viewport = p.getViewport({ scale: (1.7 * zoom) / 100 });
				const c = canvas.current;
				if (!c) return;
				c.width = viewport.width;
				c.height = viewport.height;
				job = p.render({
					canvas: c,
					canvasContext: c.getContext("2d"),
					viewport,
				});
				await job.promise;
				if (live) setStatus("");
			})
			.catch(() => {
				if (live) setStatus("Unable to display page. Use Open PDF.");
			});
		return () => {
			live = false;
			job?.cancel();
		};
	}, [doc, page, zoom]);
	return (
		<>
			<h2 id="title">
				Curriculum <em>vitae.</em>
			</h2>
			<div className="controls">
				<button
					type="button"
					disabled={page <= 1}
					onClick={() => setPage(page - 1)}
				>
					Previous
				</button>
				<span aria-live="polite">
					{page} / {doc?.numPages || "…"}
				</span>
				<button
					type="button"
					disabled={!doc || page >= doc.numPages}
					onClick={() => setPage(page + 1)}
				>
					Next
				</button>
				<button
					type="button"
					aria-label="Zoom out"
					disabled={zoom <= 60}
					onClick={() => setZoom(zoom - 20)}
				>
					−
				</button>
				{zoom}%
				<button
					type="button"
					aria-label="Zoom in"
					disabled={zoom >= 200}
					onClick={() => setZoom(zoom + 20)}
				>
					+
				</button>
				<a href={pdf} download>
					Download PDF
				</a>
				<a href={pdf} target="_blank" rel="noreferrer">
					Open PDF ↗
				</a>
			</div>
			<div role="status">{status}</div>
			<div className="paper">
				<canvas
					ref={canvas}
					style={{ width: zoom + "%" }}
					aria-label={"CV page " + page + ". Open PDF for document access."}
				/>
			</div>
		</>
	);
}
export function Viewer({
	initial,
	close,
}: {
	initial: number;
	close: () => void;
}) {
	const dialog = useRef<HTMLDialogElement>(null);
	const [index, setIndex] = useState(initial),
		[image, setImage] = useState(0),
		[large, setLarge] = useState(false),
		[expanded, setExpanded] = useState(false);
	const p = projects[index];
	const gallery =
		index === 7 ? ["7.jpg", "portfolio.jpg"] : [index + ".jpg", null];
	useEffect(() => {
		const d = dialog.current;
		if (!d) return;
		const trigger = document.activeElement;
		const sync = () => setExpanded(!!document.fullscreenElement);
		document.addEventListener("fullscreenchange", sync);
		d.showModal();
		return () => {
			document.removeEventListener("fullscreenchange", sync);
			if (trigger instanceof HTMLElement) trigger.dataset.restoring = "true";
			d.close();
			if (trigger instanceof HTMLElement)
				trigger.focus({ preventScroll: true });
			if (trigger instanceof HTMLElement) delete trigger.dataset.restoring;
		};
	}, []);
	function dismiss() {
		if (document.fullscreenElement)
			void document.exitFullscreen().catch(() => setExpanded(false));
		const d = dialog.current;
		if (!d) return;
		if (large) {
			setLarge(false);
			return;
		}
		if (d.matches(".leaving")) return;
		d.classList.add("leaving");
		Promise.allSettled(d.getAnimations().map((a) => a.finished)).then(close);
	}
	function change(delta: number) {
		setIndex((index + delta + projects.length) % projects.length);
		setImage(0);
		if (dialog.current) dialog.current.scrollTop = 0;
		dialog.current
			?.querySelector<HTMLElement>(".close")
			?.focus({ preventScroll: true });
	}
	return (
		<dialog
			ref={dialog}
			className={expanded ? "expanded" : ""}
			aria-labelledby="title"
			onCancel={(e) => {
				e.preventDefault();
				dismiss();
			}}
			onKeyDown={(e) => {
				if (p && ["ArrowRight", "ArrowLeft"].includes(e.key)) {
					e.preventDefault();
					setImage(1 - image);
				}
			}}
		>
			<div className="viewer-shell">
				<div className="bar">
					<img className="logo" src={base + "brand/mark.png"} alt="PRISM" />
					{!p && (
						<button
							type="button"
							onClick={async () => {
								if (document.fullscreenElement) {
									await document
										.exitFullscreen()
										.catch(() => setExpanded(!!document.fullscreenElement));
									if (document.fullscreenElement) return;
									setExpanded(false);
								} else if (expanded) setExpanded(false);
								else {
									setExpanded(true);
									try {
										await dialog.current
											?.querySelector(".viewer-shell")
											?.requestFullscreen();
									} catch {
										/* Full-window mode stays available. */
									}
								}
							}}
						>
							{expanded ? "Restore" : "Fullscreen"}
						</button>
					)}
					<button type="button" className="close" onClick={dismiss}>
						{large ? "Reduce image" : "Close"} ×
					</button>
				</div>
				{p ? (
					<div className="case" key={index}>
						<small>
							0{index + 1} / {p.category}
						</small>
						<h2 id="title">{p.title}</h2>
						<p>{p.summary}</p>
						<div className={large ? "gallery enlarged" : "gallery"}>
							<button
								type="button"
								className="frame"
								onClick={() => {
									setLarge(!large);
									if (dialog.current) dialog.current.scrollTop = 0;
								}}
								aria-label={large ? "Reduce image" : "Enlarge image"}
							>
								{gallery[image] ? (
									<img
										key={image}
										src={base + "work/" + gallery[image]}
										alt={
											p.title +
											(index === 7
												? " website screenshot"
												: " illustration from Portfolio V1")
										}
									/>
								) : (
									<span className="flow">
										{p.flow.map((v) => (
											<span key={v}>{v}</span>
										))}
									</span>
								)}
							</button>
							<div className="controls">
								<button
									type="button"
									aria-label="Previous image"
									onClick={() => setImage(1 - image)}
								>
									←
								</button>
								<span aria-live="polite">
									{image + 1} / 2 ·{" "}
									{index === 7
										? image
											? "Projects"
											: "Homepage"
										: image
											? "Workflow"
											: "V1 illustration"}
								</span>
								<button
									type="button"
									aria-label="Next image"
									onClick={() => setImage(1 - image)}
								>
									→
								</button>
								<button
									type="button"
									onClick={() => {
										setLarge(!large);
										if (dialog.current) dialog.current.scrollTop = 0;
									}}
								>
									{large ? "Reduce" : "Enlarge"}
								</button>
							</div>
						</div>
						{!large && (
							<>
								<div className="facts">
									{[
										["Overview", p.overview],
										["My contribution", p.contribution],
										["Implementation", p.implementation],
										["Technology", p.stack.join(" · ")],
									].map(([label, value]) => (
										<article key={label}>
											<h3>{label}</h3>
											<p>{value}</p>
										</article>
									))}
								</div>
								{p.link && (
									<a href={p.link} target="_blank" rel="noreferrer">
										Visit Portfolio V1 ↗
									</a>
								)}
								<div className="controls">
									<button type="button" onClick={() => change(-1)}>
										← Previous project
									</button>
									<button type="button" onClick={() => change(1)}>
										Next project →
									</button>
								</div>
							</>
						)}
					</div>
				) : (
					<div className="cv">
						<CV />
					</div>
				)}
			</div>
		</dialog>
	);
}
