import {State}    from '@/state.js'
import {PtsMgr}   from '@/points.js'
import {Message}  from '@/message.js'
import {Cutscene} from './cutscene.js'

import Main from './main.js'
import Demo from './demo.js'
const Scenes = freeze([Main,Demo])

export const Scene = {
	get shouldPlayCutscene() {
		return Cutscene.getNum() > 0
	},
	update() {
		Demo.updateTimer()
		PtsMgr.update()
		Scenes[+State.isDemoMode].update()
	},
	draw() {
		Fg.clear()
		Scenes[+State.isDemoMode].draw()
		Message.draw()
	},
}