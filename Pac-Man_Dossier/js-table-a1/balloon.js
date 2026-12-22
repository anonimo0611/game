import {reqTable} from '../../_lib/util.js'
const Table = reqTable('#table-a1')
const EVENT = window.ontouchstart? 'touchend' : 'mousedown'

const $Bal = $('<div id="a1-balloon" class="balloon"></div>')
const $TDs = /**@type {JQuery<HTMLTableCellElement>}*/($('td'))

$TDs.on(EVENT, e=> {
	const taleSize = $Bal.css('--tale')
	const cell     = e.currentTarget
	const cellHW   = cell.offsetWidth/2
	const cellIdx  = cell.cellIndex
	const rowCell  = cell.closest('tr')?.cells[0]

	if (!Table.tHead || !rowCell)
		return

	const colCell = Table.tHead.rows[0].cells[cellIdx]
	const firstTR = Table.tBodies[0].rows[0]
	const top     = Table.offsetTop + cell.offsetTop
	const left    = cell.offsetLeft
	const rowTxt  = rowCell.textContent
	const colTxt  = colCell.textContent

	const width  = $Bal[0].offsetWidth
	const height = $Bal[0].offsetHeight
	const tableW = Table.offsetWidth
	const cellH  = cell.offsetHeight

	$Bal.attr('data-side', rowTxt == '1' ? 'bottom' : 'top').show()
	$Bal.text(`Lv.${rowTxt}` + (cellIdx > 0 ? ` / ${colTxt}` : ''))

	const h = (rowCell.parentNode == firstTR)
		? `${cellH}px   + ${taleSize}`
		: `${-height}px - ${taleSize}`

	$Bal.css('top', `calc(${top}px + ${h})`);
	if (tableW < left+width+cellH) {
		const ofstLeft = left - (tableW-width) + cellHW-2;
		$Bal
		.css('--taleOffsetLeft',`calc(${ofstLeft}px - ${taleSize})`)
		.css('left', 'auto')
		.css('right','0px')
	} else {
		$Bal
		.css('--taleOffsetLeft',`calc(${cellHW-2}px - ${taleSize})`)
		.css('left', `${left}px`)
		.css('right','auto')
	}
})

$(Table).before( $Bal.hide() )
$(window).on(EVENT, e=> {
	if ( !(e.target instanceof HTMLElement) ) return
	!e.target.closest(`#${Table.id} td`) && $Bal.hide()
})