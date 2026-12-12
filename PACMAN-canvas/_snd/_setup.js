import {Sound} from './sound.js'
import {SpeakerRenderer} from './speaker.js'

const MAX_VOL = 10
const SETTLED = 'sound-settled'

/** @return {void} */
export function onSettled(succeeded=false) {
	if ($root.hasClass(SETTLED))
		return
	if (!succeeded)
		return void $('.volCtrl').hide()

	const $speaker = $('#speaker')
	const $volRngs = $('.volRng')
	const speaker  = new SpeakerRenderer(
		canvas2D('speaker', $('#volume').height()).ctx,
		'#FFFFFF'
	)

	let lstVol = NaN
	function mute() {
		lstVol = Sound.vol || (lstVol || MAX_VOL/2)
		$volRngs.val(Sound.vol? 0 : lstVol).trigger('input')
	}

	/** @param {number} val */
	function setVolume(val) {
		Sound.vol = val
		speaker.draw(val)
		$volRngs.val(val).attr('title',val)
	}

	/** @param {JQEvent<HTMLInputElement>} e  */
	function input(e) {
		setVolume(e.target.valueAsNumber)
	}

	/** @param {JQKeyboardEvent} e  */
	function keydown(e) {
		if (keyRepeated(e) || hasModifierKeys(e))
			return
		const isMKey  = (e.key.toUpperCase() == 'M')
		const isEnter = (e.key == '\x20' || e.key == 'Enter')
		const isRange = $(e.target).hasClass('volRng')
		if (isMKey || isRange && isEnter) {
			e.preventDefault(), mute()
		}
	}

	$win.on({keydown})
	$volRngs.on({input}).trigger('input')
	$speaker.on({click:mute})
	$root.addClass(SETTLED)
}