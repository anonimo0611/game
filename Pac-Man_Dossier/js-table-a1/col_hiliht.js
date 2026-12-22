import {reqTable} from '../../_lib/util.js'
const Table = reqTable('#table-a1')
const TableCols = Table.querySelectorAll('col')
const THeadRows = Table.tHead ? [...Table.tHead.rows] : []

const removeHideClasses = ()=> {
	$('#balloon').hide()
	Table.querySelectorAll('.hlight')
		.forEach(el=> el.classList.remove('hlight'))
}

Table.addEventListener('mouseover', e=> {
	if ( !(e.target instanceof HTMLElement) )
		return

	/** @type {?HTMLTableCellElement} */
	const cell = e.target.closest('td,th')
	if (!cell || !Table.contains(cell))
		return

	removeHideClasses()
	const x = cell.cellIndex
	TableCols[x]?.classList.add('hlight')
	THeadRows.forEach(row => row.cells[x]?.classList.add('hlight'))
})

Table.addEventListener('mouseleave', removeHideClasses)