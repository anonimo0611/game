import {Dir,L,R} from './direction.js'
export const Confirm = function() {
	let _opened = false

	/** @param {JQKeyboardEvent} e */
	function onKeydown(e) {
		const btns = $('#confirm button').get()
		if (e.key == 'Escape') {
			e.preventDefault()
			return $(btns).filter('.cancel')[0].click()
		}
		if (e.target instanceof HTMLButtonElement) {
			const i = $(e.target).index()
			Dir.from(e) == [R,L][i] && btns[1^i]?.focus()
		}
	}

	function appendDialog() {
		const temp = reqElem('#confirm_t',HTMLTemplateElement)
		document.body.append(temp.content.cloneNode(true))
		return $(reqElem('#confirm',HTMLDialogElement))
	}

	/**
	 * @typedef {[txt:string, cb?:()=> void]} Button
	 * @param {string} content  - Dialog description
	 * @param {Button} leftBtn  - [txt: string, cb?: ()=> void]
	 * @param {Button} rightBtn - [txt: string, cb?: ()=> void]
	 * @param {0|1} [cancelIdx] - Button to assign when canceling; 0=left(default), 1=right
	 * @param {0|1} [autoFocus] - 0=left, 1=right; The default is the same as `cancelIdx`
	 */
	function open(content, [lTxt,lCb], [rTxt,rCb], cancelIdx=0, autoFocus=cancelIdx) {
		if (_opened) return
		_opened = true
		const
		$dialog = appendDialog()
		$dialog.find('.content').text(content)
		$dialog.find('button').each((i,btn)=> {
			if (i == autoFocus) btn.autofocus = true
			btn.classList.add(i == cancelIdx? 'cancel':'ok')
			btn.textContent = [lTxt,rTxt][i]
			btn.onclick = ()=> {
				$dialog[0].close()
				setTimeout(()=> {
					$dialog.remove()
					;[lCb,rCb][i]?.()
					_opened = false
				}, +$dialog.css('--delay') || 0)
			}
		})
		$dialog.on({
			keydown:onKeydown,
			pointerdown:e=> e.preventDefault()
		})[0].showModal()
	}
	return {open, get opened() {return _opened}}
}()