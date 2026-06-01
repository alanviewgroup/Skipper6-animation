<script lang="ts">
	import { gsap, SplitText } from '$lib/gsap';

	let imagesRef: HTMLDivElement;
	let gridRef: HTMLDivElement;
	let cursorRef: HTMLDivElement;
	let staggerARef: HTMLHeadingElement;
	let staggerBRef: HTMLHeadingElement;
	let activeRef: HTMLHeadingElement;
	let imgRefs: HTMLImageElement[] = [];

	let mouse = { x: 0, y: 0 };
	let pos = { x: 0, y: 0 };
	let prevMouse = { x: 0, y: 0 };
	let rafId: number;

	const words = ['MOTION', 'DESIGN', 'CREATE', 'RHYTHM', 'DRIVEN', 'BOLDLY', 'SHIFTS', 'FLOWS', 'BURST'];
	let currentWord = 'STAGGER';
	let isTransitioning = false;
	let pendingWord: string | null = null;
	let leaveTimeout: ReturnType<typeof setTimeout> | null = null;
	let currentSplit: SplitText | null = null;

	function pickRandomWord() {
		const filtered = words.filter(w => w !== currentWord);
		return filtered[Math.floor(Math.random() * filtered.length)];
	}

	function animateOutAndIn(word: string) {
		const bothRed = currentWord !== 'STAGGER' && word !== 'STAGGER';

		if (bothRed) {
			if (isTransitioning) {
				pendingWord = word;
				return;
			}
			isTransitioning = true;

			const oldSplit = currentSplit;
			if (oldSplit) {
				const oldChars = oldSplit.chars;
				gsap.killTweensOf(oldChars);
				gsap.to(oldChars, {
					y: 300,
					duration: 0.4,
					ease: 'power4.in',
					stagger: { each: 0.015, from: 'center' },
					onComplete: () => {
						oldSplit.revert();
						activeRef.textContent = word;
						currentWord = word;
						currentSplit = SplitText.create(activeRef, { type: 'chars' });
						gsap.fromTo(currentSplit.chars,
							{ y: 300 },
							{
								y: 0,
								duration: 0.7,
								ease: 'expo.out',
								stagger: { each: 0.04, from: 'center' },
								onComplete: () => {
									isTransitioning = false;
									if (pendingWord) {
										const w = pendingWord;
										pendingWord = null;
										animateOutAndIn(w);
									}
								}
							}
						);
					}
				});
			}
			return;
		}

		if (isTransitioning) {
			pendingWord = word;
			return;
		}

		isTransitioning = true;
		const outgoingRef = activeRef;
		const incomingRef = outgoingRef === staggerARef ? staggerBRef : staggerARef;
		const exitY = currentWord === 'STAGGER' ? -300 : 300;
		const isHoverWord = word !== 'STAGGER';

		incomingRef.textContent = word;
		incomingRef.style.color = isHoverWord ? '#e84545' : 'white';
		currentWord = word;

		const incomingSplit = SplitText.create(incomingRef, { type: 'chars' });

		if (currentSplit) {
			const oldSplit = currentSplit;
			const oldChars = oldSplit.chars;
			const oldRef = outgoingRef;
			gsap.killTweensOf(oldChars);
			gsap.to(oldChars, {
				y: exitY,
				duration: 0.4,
				ease: 'power4.in',
				stagger: { each: 0.015, from: 'center' },
				onComplete: () => {
					oldSplit.revert();
					oldRef.style.visibility = 'hidden';
				}
			});
		}

		const enterY = word === 'STAGGER' ? -300 : 300;
		const enterDelay = 0.2;

		incomingRef.style.visibility = 'visible';

		gsap.fromTo(incomingSplit.chars,
			{ y: enterY },
			{
				y: 0,
				duration: 0.7,
				delay: enterDelay,
				ease: 'expo.out',
				stagger: { each: 0.04, from: 'center' },
				onComplete: () => {
					activeRef = incomingRef;
					currentSplit = incomingSplit;
					isTransitioning = false;
					if (pendingWord) {
						const w = pendingWord;
						pendingWord = null;
						animateOutAndIn(w);
					}
				}
			}
		);
	}

	function handleMouseEnter(e: MouseEvent) {
		if (leaveTimeout) {
			clearTimeout(leaveTimeout);
			leaveTimeout = null;
		}
		const img = e.currentTarget as HTMLImageElement;
		gsap.to(img, {
			width: 150,
			height: 150,
			duration: 0.4,
			ease: 'power2.out'
		});
		animateOutAndIn(pickRandomWord());
	}

	function handleMouseLeave(e: MouseEvent) {
		const img = e.currentTarget as HTMLImageElement;
		gsap.to(img, {
			width: 45,
			height: 45,
			duration: 0.4,
			ease: 'power2.out'
		});
		leaveTimeout = setTimeout(() => {
			animateOutAndIn('STAGGER');
		}, 150);
	}

	let isInsideImages = false;

	function showCursor() {
		gsap.killTweensOf(cursorRef);
		const currentW = cursorRef.offsetWidth;
		const currentH = cursorRef.offsetHeight;
		const currentO = parseFloat(cursorRef.style.opacity || '0');
		gsap.fromTo(cursorRef,
			{ width: currentW, height: currentH, opacity: currentO },
			{ width: 90, height: 90, opacity: 1, duration: 0.6, ease: 'expo.out' }
		);
	}

	function hideCursor() {
		gsap.killTweensOf(cursorRef);
		const currentW = cursorRef.offsetWidth;
		const currentH = cursorRef.offsetHeight;
		const currentO = parseFloat(getComputedStyle(cursorRef).opacity);
		gsap.fromTo(cursorRef,
			{ width: currentW, height: currentH, opacity: currentO },
			{ width: 0, height: 0, opacity: 0, duration: 0.6, ease: 'expo.out' }
		);
	}

	function handleGlobalMouseMove(e: MouseEvent) {
		const rect = imagesRef.getBoundingClientRect();
		prevMouse = { ...mouse };
		mouse.x = e.clientX;
		mouse.y = e.clientY;

		const inBounds =
			e.clientX >= rect.left &&
			e.clientX <= rect.right &&
			e.clientY >= rect.top &&
			e.clientY <= rect.bottom;

		if (inBounds && !isInsideImages) {
			isInsideImages = true;
			showCursor();
		} else if (!inBounds && isInsideImages) {
			isInsideImages = false;
			hideCursor();
		}
	}

	function lerp(start: number, end: number, factor: number) {
		return start + (end - start) * factor;
	}

	function animate() {
		pos.x = lerp(pos.x, mouse.x, 0.08);
		pos.y = lerp(pos.y, mouse.y + 20, 0.08);

		const dx = mouse.x - prevMouse.x;
		const rotation = -45 + dx * 0.8;

		const half = cursorRef.offsetWidth / 2;
		cursorRef.style.transform = `translate(${pos.x - half}px, ${pos.y - half}px) rotate(${rotation}deg)`;
		rafId = requestAnimationFrame(animate);
	}

	$effect(() => {
		rafId = requestAnimationFrame(animate);

		const tl = gsap.timeline();
		tl.from(imgRefs, {
			y: -40,
			scale: 0.5,
			duration: 0.6,
			ease: 'expo.out',
			stagger: 0.08
		});

		staggerARef.textContent = 'STAGGER';
		const split = SplitText.create(staggerARef, { type: 'chars' });
		currentSplit = split;
		activeRef = staggerARef;

		tl.from(split.chars, {
			y: 300,
			duration: 1.4,
			ease: 'expo.out',
			stagger: { each: 0.08, from: 'center' }
		}, '-=0.3');

		return () => cancelAnimationFrame(rafId);
	});
</script>

<svelte:head>
	<title>Skipper6</title>
	<style>
		@font-face {
			font-family: 'Thunder';
			src: url('/fonts/THUNDER/Fonts/Web-PS/Thunder-BoldLC.woff2') format('woff2');
			font-weight: bold;
			font-style: normal;
		}
	</style>
</svelte:head>

	<svelte:window onmousemove={handleGlobalMouseMove} />

	<div class="grid" bind:this={gridRef}>
	<div
		class="images"
		bind:this={imagesRef}
	>
		{#each Array(9) as _, i}
			<img
				bind:this={imgRefs[i]}
				src="https://unsplash.it/200/200?random={i + 1}"
				alt="random image {i + 1}"
				onmouseenter={handleMouseEnter}
				onmouseleave={handleMouseLeave}
			/>
		{/each}
	</div>
	<div class="text-wrapper">
		<h1 class="stagger" bind:this={staggerARef}></h1>
		<h1 class="stagger layer-b" bind:this={staggerBRef} style="visibility: hidden"></h1>
	</div>
	</div>

	<div class="cursor" bind:this={cursorRef}>
		<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
			<path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
		</svg>
	</div>

<style>
	:global(body) {
		margin: 0;
		background: black;
		display: flex;
		justify-content: center;
		align-items: center;
		min-height: 100vh;
	}

	.grid {
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		align-items: center;
		height: 40vh;
	}

	.images {
		position: relative;
		display: flex;
		flex-wrap: nowrap;
		gap: 8px;
		justify-content: center;
		align-items: flex-start;
		height: 45px;
		overflow: visible;
	}

	.cursor {
		position: fixed;
		width: 0;
		height: 0;
		background: #e84545;
		border-radius: 50%;
		pointer-events: none;
		opacity: 0;
		z-index: 9999;
		display: flex;
		align-items: center;
		justify-content: center;
		will-change: transform;
		top: 0;
		left: 0;
		transform: translate(0px, 0px);
	}

	.text-wrapper {
		overflow-x: visible;
		overflow-y: hidden;
		position: relative;
	}

	.layer-b {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
	}

	.stagger {
		font-family: 'Thunder', sans-serif;
		font-size: 15rem;
		color: white;
		margin: 0;
		letter-spacing: -0.02em;
		text-align: center;
		display: flex;
		justify-content: center;
	}

	img {
		width: 45px;
		height: 45px;
		border-radius: 6px;
		object-fit: cover;
		cursor: pointer;
	}
</style>
