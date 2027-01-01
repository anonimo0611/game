import {Env}      from '@/env.js'
import {State}    from '@/state.js'
import {Attract}  from './attract.js'
import {Cutscene} from './cutscene.js'

{// Reset counter on any title screen interaction
	const eventTypes =
		`blur focus resize scroll keydown click mousemove wheel`
	State.onChange(()=> {
		const handlers = {[eventTypes]:Ticker.resetCount}
		$win.onNS('ResetDemoTimer', handlers, State.isTitle)
	})
}

$('button.demo').each((i,btn)=> {
	const callback = (i == 0)
		? ()=> State.setAttract()
		: ()=> State.setCutscene({data:i})
	$(btn).on({click:callback})
})

/** @type {Dict<Scene>} */
const SceneDict = {Attract,Cutscene}

export default {
	update() {
		SceneDict[State.current]?.update()
	},
	draw() {
		SceneDict[State.current]?.draw()
	},
	/** Attract mode will begin after a period of inactivity. */
	updateTimer() {
		if (!State.isTitle) return
		(!Env.window.isActive || Env.isCaptured)
			? Ticker.resetCount()
			: Ticker.elapsedTime > 1e3*30 && State.setAttract()
	},
}