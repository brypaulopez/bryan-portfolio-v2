import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { productionHero } from "./src/hero/default.ts";

const base = "/bryan-portfolio-v2/";
export default defineConfig({
	base,
	plugins: [
		react(),
		{
			name: "preload-production-poster",
			apply: "build",
			transformIndexHtml() {
				return [
					{
						tag: "link",
						attrs: {
							rel: "preload",
							as: "image",
							fetchpriority: "high",
							href: base + "hero/" + productionHero + ".jpg",
						},
					},
				];
			},
		},
	],
});
