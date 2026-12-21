(function() {
	const dWrap = byId('a1-wrapper');
	if (dWrap) {
		const fitViewport = ()=> {
			const ws = innerWidth  / dWrap.offsetWidth
			const hs = innerHeight / dWrap.offsetHeight
			dWrap.style.scale = `${Math.min(ws, hs) * .98}`;
		}
		fitViewport();
		window.addEventListener('resize', fitViewport);
	}
})()