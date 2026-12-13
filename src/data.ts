export type Project = {
	title: string;
	category: string;
	summary: string;
	overview: string;
	contribution: string;
	implementation: string;
	stack: string[];
	flow: string[];
	link?: string;
};
export const projects: Project[] = [
	{
		title: "Multo",
		category: "Government · GIS · Web system",
		summary:
			"A shared map and information system for the Special Action Force.",
		overview:
			"Multo brings geographic data, activities and asset information into one web application for planning.",
		contribution:
			"I developed React interfaces, integrated APIs and worked on how the application handles geographic data.",
		implementation:
			"The application stores submitted coordinates and displays them on a map alongside related records.",
		stack: ["React", "TypeScript", "GIS", "APIs", "Database"],
		flow: [
			"Operational coordinates",
			"GIS / database",
			"Map visualization",
			"Planning",
		],
	},
	{
		title: "San Pedro Smart City",
		category: "Mobile · IoT · GIS · Emergency response",
		summary:
			"City services and location-based emergency requests in one citizen app.",
		overview:
			"Residents can access digital identification and send their location to the city monitoring center when they need assistance.",
		contribution:
			"I worked on the emergency request flow, monitoring integrations and the visual presentation of incoming data.",
		implementation:
			"A request appears as a map alert. Staff can verify the report, coordinate a response and track it through resolution.",
		stack: ["Mobile", "GIS", "IoT", "CCTV", "OCR", "APIs"],
		flow: ["Citizen app", "Monitoring", "Verification", "Response"],
	},
	{
		title: "IRIS",
		category: "Desktop · Electron · RabbitMQ",
		summary:
			"A desktop player for scheduling and controlling video across connected displays.",
		overview:
			"Operators can schedule advertisements, repeat a video, set a stop time or start playback immediately.",
		contribution:
			"I worked on the Electron player, its API integration and the messages it exchanges with the central system.",
		implementation:
			"IRIS sends playback instructions through RabbitMQ to an Electron application on a Mini PC connected to the display.",
		stack: ["Electron", "RabbitMQ", "Mini PC", "APIs", "MinIO", "Database"],
		flow: ["IRIS control", "RabbitMQ", "Electron player", "Display"],
	},
	{
		title: "Neybors",
		category: "Web · Mobile · Community platform",
		summary:
			"Digital services for residents, building staff and condominium administrators.",
		overview:
			"Each condominium can tailor resident services to its community. Guards and staff use Neybors Konek, while administrators work in a back office.",
		contribution:
			"I developed web interfaces and connected application features to the wider platform through APIs.",
		implementation:
			"The platform separates resident, staff and administrative tasks into distinct interfaces.",
		stack: ["React", "APIs", "Mobile", "Web", "Back office"],
		flow: ["Resident app", "Neybors platform", "Staff tools", "Back office"],
	},
	{
		title: "Clibase POS",
		category: "Android · Kotlin · POS",
		summary:
			"An Android point-of-sale application that connects checkout tasks to POS hardware.",
		overview:
			"The application supports retail transactions on Android devices with attached peripherals.",
		contribution:
			"I built Kotlin features and XML layouts, debugged application behavior and worked on POS integrations.",
		implementation:
			"Android layouts capture input while Kotlin code handles the transaction workflow and interactions with peripherals.",
		stack: ["Kotlin", "Android", "XML", "Android Studio", "POS hardware"],
		flow: ["Android app", "POS workflow", "Hardware", "Peripherals"],
	},
	{
		title: "MPOS · ForestLake",
		category: "Mobile · Ionic · Bluetooth",
		summary: "Mobile checkout with Bluetooth receipt printing.",
		overview:
			"ForestLake’s mobile POS application needs to send receipts from an Android device to a thermal printer.",
		contribution:
			"I investigated Bluetooth connection and printing issues across the Ionic app and its Android integrations.",
		implementation:
			"The hybrid application uses the native Android integration to communicate with a thermal printer over Bluetooth.",
		stack: ["Ionic", "Capacitor", "Cordova", "Android", "Bluetooth"],
		flow: ["Mobile POS", "Bluetooth", "Thermal printer", "Receipt"],
	},
	{
		title: "Clibase Revamp",
		category: "PHP · CodeIgniter · MySQL",
		summary: "A structural and visual update to the Clibase website.",
		overview:
			"The redesign focused on reorganizing the site while working within its existing PHP architecture.",
		contribution:
			"I worked on page structure, frontend components and PHP functionality within the existing application.",
		implementation:
			"CodeIgniter handles server-side logic backed by MySQL. HTML, CSS and JavaScript provide the browser interface.",
		stack: ["PHP", "CodeIgniter", "MySQL", "HTML", "CSS", "JavaScript"],
		flow: ["Website structure", "PHP / CodeIgniter", "MySQL", "Web experience"],
	},
	{
		title: "Portfolio V1",
		category: "React · TypeScript · GitHub Pages",
		summary: "My first portfolio, built with React and TypeScript.",
		overview:
			"The site brought project descriptions, services, writing and my CV into one responsive experience.",
		contribution:
			"I built reusable components, animated transitions between sections and embedded a résumé viewer.",
		implementation:
			"React Router handles navigation and React PDF renders the résumé. Vite builds the static site for GitHub Pages.",
		stack: ["React", "TypeScript", "Vite", "React Router", "React PDF"],
		flow: [
			"React components",
			"Animated sections",
			"Resume viewer",
			"GitHub Pages",
		],
		link: "https://brypaulopez.github.io/bryan-dev/portfolio",
	},
];
