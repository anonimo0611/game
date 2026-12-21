
const Tbl = /**@type {HTMLTableElement}*/(document.querySelector('#table-a1'))
const Bal = /**@type {HTMLDivElement}*/($('<div id="a1-balloon" class="balloon"></div>').hide().get(0))

/** @param {JQuery.TriggeredEvent<HTMLTableCellElement,undefined,HTMLTableCellElement,HTMLTableCellElement>} e */
function balloon(e) {
	if (!Tbl.tHead) return
	const cell     = e.currentTarget
	const cellIdx  = cell.cellIndex
	const rowCell  = /**@type {HTMLTableRowElement}*/(cell.parentNode).cells[0]
	const colCell  = Tbl.tHead.rows[0].cells[cellIdx]
	const firstTR  = Tbl.tBodies[0].rows[0]
	const tableW   = Tbl.offsetWidth
	const top      = Tbl.offsetTop + cell.offsetTop
	const left     = cell.offsetLeft
	const cellHW   = cell.offsetWidth/2
	const rowTxt   = rowCell.textContent
	const colTxt   = colCell.textContent
	const taleSize = getComputedStyle(Bal).getPropertyValue('--tale')

	$(Bal).attr('data-side', rowTxt == '1' ? 'bottom' : 'top').show()
	$(Bal).text(`Lv.${rowTxt}` + (cellIdx > 0 ? ` / ${colTxt}` : ''))

	const h = (rowCell.parentNode == firstTR)
		? `${cell.offsetHeight}px + ${taleSize}`
		: `${-Bal.offsetHeight}px - ${taleSize}`

	$(Bal)
		.css('top', `calc(${top}px + ${h})`);
	if (tableW < left + Bal.offsetWidth + cell.offsetHeight) {
		const ofstLeft = left - (tableW - Bal.offsetWidth) + cellHW - 2;
		$(Bal)
		.css('--taleOffsetLeft',`calc(${ofstLeft}px - ${taleSize})`)
		.css('left', 'auto')
		.css('right','0px')
	} else {
		$(Bal)
		.css('--taleOffsetLeft',`calc(${cellHW - 2}px - ${taleSize})`)
		.css('left', `${left}px`)
		.css('right','auto')
	}
}
{
	const ClickEv = window.ontouchstart? 'touchend' : 'mousedown'

	/** @param {JQuery.TriggeredEvent} e */
	const hide = e=> !e.target.closest(`#${Tbl.id} td`) && $(Bal).hide()

	Tbl.parentNode?.insertBefore(Bal, Tbl.nextSibling)
	;/**@type {JQuery<HTMLTableCellElement>}*/($('td')).on(ClickEv, balloon)

	$(window).on(ClickEv, hide)
}