{// Light-Darkモード切り替え
	const dRoot = document.documentElement
	const COLOR_SCHEME_ID = 'colorScheme'

	// カラースキームの初期化
	dRoot.dataset.colorScheme =
		localStorage.getItem(COLOR_SCHEME_ID)
			?? `${+matchMedia('(prefers-color-scheme:dark)').matches}`
	if (localStorage.getItem(COLOR_SCHEME_ID) == null)
		localStorage.colorScheme = dRoot.dataset[COLOR_SCHEME_ID]

	$(()=> { // 切り替えボタン
		const dRoot  = document.documentElement
		const scheme = dRoot.dataset[COLOR_SCHEME_ID] ?? '0'
		const prif = ['ライトモード','ダークモード']
		const suff = 'に切り替える'
		const
		Toggle = document.createElement('button')
		Toggle.id = 'light-dark-btn'
		Toggle.title = Toggle.textContent = prif[+scheme^1]+suff
		Toggle.addEventListener('click', ()=> {
			const scheme = +(dRoot.dataset.colorScheme ?? '0')
			Toggle.title = Toggle.textContent = prif[scheme]+suff
			dRoot.dataset.colorScheme = String(scheme^1)
			localStorage.setItem(COLOR_SCHEME_ID, String(scheme^1))
		})
		const
		NavHeader = $('body > header')[0]
		NavHeader
			? NavHeader.before(Toggle)
			: document.body.prepend(Toggle)
	})
}

$(()=> {// ナビゲーション
	const NavHeader = $('body > header')[0]
	if (!NavHeader) return

	const dRoot = document.documentElement
	const Btn   = document.createElement('button')
	const LightDarkBtn = document.querySelector('#light-dark-btn')

	// ビューポートの高さに応じてヘッダーの高さを調整
	$(window).on('resize', ()=> {
		if (Btn.offsetHeight) {
			NavHeader.style.height = ''
			return
		}
		const offsetTop = document.body.offsetTop
		NavHeader.style.height = `calc(${innerHeight - offsetTop}px - 3em)`
	}).trigger('resize')

	{// ナビゲーションのトグルボタン
		const prif = 'ナビゲーションを'
		const suff = ['隠す','表示']
		Btn.id     = 'nav-toggle'
		Btn.title  = prif+suff[1]
		Btn.textContent = Btn.title
		Btn.setAttribute('aria-controls','global-header')
		Btn.setAttribute('aria-expanded','false')
		Btn.addEventListener('click', ()=> {
			const data   = NavHeader.dataset.hidden
			const hidden = !data || data == 'true'
			Btn.textContent = Btn.title
			Btn.title = prif+suff[+!hidden]
			Btn.classList.add('opened')
			NavHeader.dataset.hidden = String(!hidden)
			Btn.setAttribute('aria-expanded', 'true')
		})
		addEventListener('click', e=> {
			const target = e.target
			if (target instanceof HTMLElement) {
				e.stopPropagation()
				;(target != Btn) && !target.closest('header > nav')
					&& Btn.setAttribute('aria-expanded', 'false')
					&& (NavHeader.dataset.hidden = 'true')
					&& (Btn.title = prif+suff[1])
					&& (Btn.classList.toggle('opened',false))
			}
		})
		;(LightDarkBtn ?? NavHeader).before(Btn)
	}

	;(()=> {// スクロールに応じて目次のアンカーを強調
		/** @typedef {HTMLAnchorElement} A */
		const Entry  = /**@type {{section:HTMLElement,anchor:A}[]}*/([])
		const NavMap = /**@type {Map<HTMLElement,A>}*/(new Map)
		const emToPx = (em=1)=> em * parseFloat($(dRoot).css('fontSize'))

		document.querySelectorAll('section').forEach(section=> {
			if (!section.id) return
			const anchor = /**@type {?A}*/(
				NavHeader.querySelector(`a[href="#${section.id}"]`)
			)
			if (anchor) {
				Entry.push({section,anchor})
				NavMap.set(section,anchor)
			}
		})
		if (Entry.length === 0) return

		let
		currentA = /**@type {?A}*/($('.to-top > a[href]')[0])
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

		let clickScrTmr = 0
		let isClickScrolling = false
		NavHeader.addEventListener('click', e=> {
			if (e.target instanceof HTMLElement) {
				const anchor = e.target.closest('a')
				if (!anchor?.hash) return
				updateHighlight(anchor)
				isClickScrolling = true
				clearTimeout(clickScrTmr)
				clickScrTmr = window.setTimeout(
					()=> {isClickScrolling=false}, 800)
			}
		})

		function syncNavigation() {
			if (isClickScrolling)
				return

			if (window.innerHeight+window.scrollY >= dRoot.scrollHeight-2)
				return updateHighlight(LstAnchor)

			const offset = emToPx(2)
			if (window.scrollY <= 10
			 || Entry[0].section.getBoundingClientRect().top > offset)
				return updateHighlight(TopAnchor)

			for (let i=Entry.length-1; i>=0; i--) {
				const rect = Entry[i].section.getBoundingClientRect()
				if (rect.top <= offset)
					return updateHighlight(Entry[i].anchor)
			}
		}

		let ticking = false
		addEventListener('scroll', ()=> {
			if (ticking) return
			requestAnimationFrame(()=> {
				syncNavigation()
				ticking = false
			})
			ticking = true
		}, {passive:true})
		syncNavigation()
	})()

	// 見出し位置へスクロール
	$(NavHeader).on('click', 'a[href^="#"]', e=> {
		const a = /**@type {?HTMLAnchorElement}*/(e.target)
		const h = (a && $(a.hash).get(0)) ?? null
		if (a && h) {
			e.preventDefault()
			history.replaceState(null, '', a.hash);
			h.scrollIntoView()
		}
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
		const input = /**@type {HTMLInputElement}*/
			($(`<input type="text" value="${href}" ${style}>`)[0])
		document.body.append(input)
		input.select();document.execCommand('copy')
		input.remove()
	})
})