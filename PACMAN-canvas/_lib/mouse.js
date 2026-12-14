export const Cursor = function() {
	let   timerId   = 0
	const threshold = 2
	const hideDelay = 2000
	const currPos   = Vec2.Zero
	const lastPos   = Vec2.Zero
	addEventListener('mousemove', e=> {
		currPos.set(e.pageX, e.pageY)
		clearTimeout(timerId)
		timerId = setTimeout(Cursor.hide, hideDelay)
		Vec2.sqrMag(currPos,lastPos) > threshold**2 && Cursor.show()
		lastPos.set(currPos)
	}, {passive:true})
	return {
		get pos() {return {...currPos}},
		hide() {$root.attr('data-cursor','hidden')},
		show() {$root.attr('data-cursor','default')},
	}
}()

/**
 @param {number} _
 @param {HTMLInputElement} ctrl
*/
function setupRangeCtrl(_, ctrl) {
	const outputs = $(`output[for~="${ctrl.id}"]`).text(ctrl.value).get()
	const label   = ctrl.closest('label') || qSel(`label[for="${ctrl.id}"]`)
	const linkIds = ctrl.dataset.links?.trim().split(/\s+/)  ?? []
	const inputs  = linkIds.flatMap(id=> qSel(`input#${id}`) ?? [])
	const targets = $.uniqueSort([ctrl, ...outputs, ...inputs])

	$(label || ctrl).onWheel(e=> {
		e.preventDefault()
		if (e.ctrlKey) return
		0 < e.deltaY
			? ctrl.stepDown()
			: ctrl.stepUp()
		$(ctrl).trigger('input')
	})
	$(ctrl).on('input', ()=> {
		const {value:v,min,max}= ctrl
		$(targets).val(v).css('--ratio',`${norm(+min,+max,+v)*100}%`)
	})
	.trigger('input')
}
$win.on('load', ()=> {
	/** @type {JQuery<HTMLInputElement>} */
	($('input[type=range]')).each(setupRangeCtrl)
})