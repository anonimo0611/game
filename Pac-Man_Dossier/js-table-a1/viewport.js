import {reqElem} from '../../_lib/util.js'
{
	const dWrap = reqElem('#a1-wrapper')
	const fitViewport = ()=> {
		const ws = innerWidth  / dWrap.offsetWidth
		const hs = innerHeight / dWrap.offsetHeight
		dWrap.style.scale = `${Math.min(ws, hs) * .98}`
	}
	fitViewport()
	window.addEventListener('resize', fitViewport)
}