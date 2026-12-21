import {AState} from '@lib/state.js'

/** @typedef {typeof States[number]} StateType */
/** @typedef {StateDef.Fluent<GameState,StateType>} IGameState */
const States = /**@type {const}*/([
	'Title','Attract','NewGame','NewLevel','Ready','InGame',
	'RoundEnds','PacDying','Flashing','Cutscene','GameOver','Quit'
])

/** @extends {AState<StateType,typeof States,typeof globalThis>} */
class GameState extends AState {
	constructor() {super(globalThis, States)}
	get isStarting() {return State.isNewGame || State.isReady}
	get isDemoMode() {return State.isAttract || State.isCutscene}

	/**
	 * @override
	 * @protected
	 * @param {StateType} s
	 * @param {JQData} [data]
	 */
	callback(s, data) {
		Ticker.resetCount()
		Timer.cancelAll()
		$win.trigger(document.body.dataset.state = s, data)
	}

	/**
	 * @param {StateType} s
	 * @param {StateDef.Opts<StateType>} options
	 */
	set(s, {data,delay=(/Title|Quit/.test(s) ? -1 : 0)}={}) {
		return super.set(s, {data,delay})
	}
}
export const State = /**@type {IGameState}*/(new GameState)