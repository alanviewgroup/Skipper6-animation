type AppState = {
	count: number;
	theme: 'light' | 'dark';
	animationText: string;
	isAnimating: boolean;
};

function createState(initial: Partial<AppState> = {}) {
	let state = $state<AppState>({
		count: 0,
		theme: 'dark',
		animationText: 'Hello, GSAP + SvelteKit!',
		isAnimating: false,
		...initial
	});

	return {
		get count() { return state.count; },
		get theme() { return state.theme; },
		get animationText() { return state.animationText; },
		get isAnimating() { return state.isAnimating; },

		increment() { state.count += 1; },
		decrement() { state.count -= 1; },
		reset() { state.count = 0; },

		toggleTheme() {
			state.theme = state.theme === 'light' ? 'dark' : 'light';
		},

		setAnimationText(text: string) { state.animationText = text; },
		setAnimating(value: boolean) { state.isAnimating = value; }
	};
}

export const appState = createState();
