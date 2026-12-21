{
	/** @type {HTMLTableElement} */
	const Tbl = /**@type {HTMLTableElement}*/(dqs('#table-a1'));
	const cols = Tbl.querySelectorAll('col');
	const theadRows = Tbl.tHead ? [...Tbl.tHead.rows] : [];

	const removeClasses = ()=> {
		$('#balloon').hide();
		Tbl.querySelectorAll('.hlight').forEach(el=> el.classList.remove('hlight'));
	};

	Tbl.addEventListener('mouseover', e=> {
		if (!(e.target instanceof HTMLElement)) return
		const cell = /**@type {HTMLTableCellElement}*/(e.target.closest('td, th'));
		if (!cell || !Tbl.contains(cell)) return;

		removeClasses();
		const x = cell.cellIndex;

		cols[x]?.classList.add('hlight');
		theadRows.forEach(row => row.cells[x]?.classList.add('hlight'));
	});

	Tbl.addEventListener('mouseleave', removeClasses);
}