import {qSel,qSelAll,reqInput} from './util.js'
{// カラースキーム初期化
	const
	dRoot = document.documentElement
	dRoot.dataset.colorScheme =
		String(localStorage.getItem('colorScheme')
			?? +matchMedia('(prefers-color-scheme:dark)').matches)

	if (localStorage.getItem('colorScheme') == null)
		localStorage.colorScheme = +dRoot.dataset.colorScheme
}
$(function() {
	const dRoot   = document.documentElement
	const Toggle  = document.createElement('button')
	const Header  = qSel('body > header')
	const NavRoot = qSel('body > header > nav')

	// Light-Darkモード切り替え
	;(function() {
		const scheme = dRoot.dataset.colorScheme ?? ''
		const prif = ['ライトモード','ダークモード']
		const suff = 'に切り替える'
		const
		Toggle = document.createElement('button')
		Toggle.id = 'light-dark-btn'
		Toggle.title = Toggle.textContent = prif[+scheme^1]+suff
		Toggle.addEventListener('click', ()=> {
			const scheme = +(dRoot.dataset.colorScheme ?? '')
			dRoot.dataset.colorScheme = String(scheme^1)
			localStorage.colorScheme = scheme^1
			Toggle.title = Toggle.textContent = prif[scheme]+suff
		})
		Header
			? Header.before(Toggle)
			: document.body.prepend(Toggle)
	})()
	if (!Header || !NavRoot) return

	// ビューポートの高さに応じてヘッダーの高さを調整
	$(window).on('resize', ()=> {
		if (Toggle.offsetHeight) {
			Header.style.height = ''
			return
		}
		const offsetTop = document.body.offsetTop
		Header.style.height = `calc(${innerHeight - offsetTop}px - 3em)`
	}).trigger('resize')

	// ナビゲーションのトグルボタン
	;(function() {
		if (!Header) return
		const prif   = 'ナビゲーションを'
		const suff   = ['隠す','表示']
		Toggle.id    = 'nav-toggle'
		Toggle.title = prif+suff[1]
		Toggle.textContent = Toggle.title
		Toggle.addEventListener('click', ()=> {
			const data   = NavRoot.dataset.hidden
			const hidden = !data || data == 'true'
			Toggle.textContent = Toggle.title
			Toggle.title = prif+suff[+!hidden]
			Header .dataset.hidden = String(!hidden)
			NavRoot.dataset.hidden = String(!hidden)
		})
		Header.prepend(Toggle)
		$(window).on('click', e=> {
			const target = e.target
			if (target instanceof HTMLButtonElement) {
				(target != Toggle) && !target.closest('header > nav')
					&& (NavRoot.dataset.hidden = 'true')
					&& (Toggle.title = prif+suff[1])
			}
		})
	})()

	// スクロールに応じて目次のアンカーを強調
	;(function() {
		/** @typedef {HTMLAnchorElement} A */
		const Entry  = /**@type {{section:HTMLElement,anchor:A}[]}*/([])
		const NavMap = /**@type {Map<HTMLElement,A>}*/(new Map)
		const emToPx = (em=1)=> em * parseFloat($(dRoot).css('fontSize'))

		qSelAll('section[id]').forEach(section=> {
			const anchor = /**@type {?A}*/(Header.querySelector(`a[href="#${section.id}"]`))
			if (anchor) {
				Entry.push({section,anchor})
				NavMap.set(section,anchor)
			}
		})
		if (Entry.length === 0)
			return

		let
		currentA = /**@type {?A}*/(qSel('.to-top > a[href]'))
		currentA?.classList.add('current')
		const TopAnchor = Entry[0].anchor
		const LstAnchor = Entry[Entry.length - 1].anchor

		/** @param {A} [anchor] */
		const updateHighlight = anchor=> {
			if (!anchor || anchor === currentA) return
			currentA?.classList.remove('current')
			currentA = anchor
			anchor.classList.add('current')
			anchor.scrollIntoView({behavior:'auto', block:'nearest'})
		}

		let isClickScrolling = false
		let clickScrollTimer = 0
		Header.addEventListener('click', e=> {
			if (e.target instanceof HTMLElement) {
				const a = e.target.closest('a')
				if (a?.hash) {
					updateHighlight(a)
					isClickScrolling = true
					clearTimeout(clickScrollTimer)
					clickScrollTimer = window.setTimeout(()=> {isClickScrolling=false}, 800)
				}
			}
		})

		function syncNavigation() {
			if (isClickScrolling)
				return

			if ((window.innerHeight + window.scrollY) >= dRoot.scrollHeight - 2) {
				updateHighlight(LstAnchor)
				return
			}

			const offset = emToPx(2)
			if (window.scrollY <= 10 || Entry[0].section.getBoundingClientRect().top > offset) {
				updateHighlight(TopAnchor)
				return
			}

			const currentTarget = Entry.findLast(({section})=> {
				return section.getBoundingClientRect().top <= offset
			})
			if (currentTarget) {
				updateHighlight(currentTarget.anchor)
			}
		}

		let ticking = false
		addEventListener('scroll', ()=> {
			if (!ticking) {
				requestAnimationFrame(()=> {
					syncNavigation()
					ticking = false
				})
				ticking = true
			}
		}, {passive:true})

		syncNavigation()
	})()

	// 見出し位置へスクロール
	$(Header).on('click', 'a[href^="#"]', e=> {
		const a = /**@type {?HTMLAnchorElement}*/(e.target)
		const h = (a && $(a.hash).get(0)) ?? null
		if (a && h) {
			e.preventDefault()
			history.replaceState(null, '', a.hash);
			h.scrollIntoView()
		}
	})

	// フォーカスされたらナビ表示
	$(Header).on('focus', 'a[href]', ()=> {
		NavRoot.dataset.hidden = 'false'
	})

	// 見出しへのリンクをコピー
	$('a[href^="#"].fragment').on('click', e=> {
		const a = /**@type {?HTMLAnchorElement}*/(e.target)
		if (!a || !document.execCommand)
			return
		e.preventDefault()
		e.target.scrollIntoView()
		const href  = a.href
		const style = 'style="position:absolute;left:-1000px;top:-1000px"'
		const input = reqInput($(`<input type="text" value="${href}" ${style}>`)[0])
		document.body.append(input)
		input.select();document.execCommand('copy')
		input.remove()
	});
})