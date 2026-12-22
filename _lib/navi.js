
{// カラースキーム初期化
	const
	dRoot = document.documentElement
	dRoot.dataset.colorScheme =
		String(localStorage.getItem('colorScheme')
			?? +matchMedia('(prefers-color-scheme:dark)').matches)

	if (localStorage.getItem('colorScheme') == null)
		localStorage.colorScheme = +dRoot.dataset.colorScheme
}
$(()=> {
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
	;(()=> {
		/** @typedef {HTMLAnchorElement} A */
		const Secs   = qSelAll('#main-content,section[id]')
		const Entry  = /**@type {[HTMLElement,A][]}*/([])
		const NavMap = /**@type {Map<HTMLElement,A>}*/(new Map)
		const LstSec = [...NavMap].pop()
		const emToPx = (em=1)=> em * parseFloat($(dRoot).css('fontSize'))

		Secs.forEach(sec=> {
			const selector = 'section:has(> :is(h2,h3)):not(.note)'
			const section  = /**@type {HTMLElement}*/(sec.querySelector(selector) || sec)
			const anchor   = /**@type {?A}*/(Header.querySelector(`a[href="#${sec.id}"]`))
			anchor && Entry.push([section,anchor])
			anchor && NavMap.set(section,anchor)
		})

		let
		currentA = /**@type {?A}*/(qSel('.to-top > a[href]'))
		currentA?.classList.add('current')

		/** @param {A} [anchor] */
		const updateHighlight = anchor=> {
			if (!anchor || anchor === currentA)
				return
			currentA?.classList.remove('current')
			currentA = anchor
			anchor.classList.add('current')
			anchor.scrollIntoView({behavior:'auto',block:'nearest'})
		}

		const observer = new IntersectionObserver(entries=> {
			const visibleEntry = entries.find(e=> e.isIntersecting)
			if (visibleEntry) {
				const target = /**@type {HTMLElement}*/(visibleEntry.target)
				updateHighlight(NavMap.get(target))
			}
		},{
			rootMargin: `-${emToPx(1)}px 0px -95% 0px`,
			threshold: [0, 1.0]
		})

		NavMap.forEach((_, target)=> observer.observe(target))
		Header.addEventListener('click', e=> {
			if (e.target instanceof HTMLElement) {
				const /**@type {?A}*/
				a = e.target.closest('a')
				a?.hash && updateHighlight(a)
			}
		})
		let scrollTimeout = 0
		function onScroll() {
			clearTimeout(scrollTimeout)
			scrollTimeout = window.setTimeout(syncNavigation, 100)
		}
		function syncNavigation() {
			if ((window.innerHeight+window.scrollY) >= dRoot.scrollHeight-2) {
				updateHighlight(Entry.at(-1)?.[1])
				return
			}
			const topMargin = emToPx(1)
			const currentTarget = Entry.find(([target])=> {
				const  rect = target.getBoundingClientRect()
				return rect.top <= topMargin+10 && rect.bottom >= topMargin
			})
			currentTarget
				? updateHighlight(NavMap.get(currentTarget[0]))
				: window.scrollY === 0 && updateHighlight(Entry[0][1])
		}
		addEventListener('scroll', onScroll, {passive:true})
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