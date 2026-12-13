import { productionHero } from "./default";
const requested = import.meta.env.DEV
	? new URLSearchParams(location.search).get("hero")
	: null;
export const activeHero =
	requested === "a" || requested === "b" || requested === "c"
		? requested
		: productionHero;
