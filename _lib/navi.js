
{// Light-Darkモード切り替え
	const NAME  = 'colorScheme'
	const VALUE = localStorage.getItem(NAME)
	const CURR  = `${+matchMedia('(prefers-color-scheme:dark)').matches}`
	const dRoot = document.documentElement

	// カラースキームの初期化
	dRoot.dataset[NAME] = VALUE ?? CURR
	!VALUE && (localStorage.colorScheme = CURR)

	$(()=> { // 切り替えボタン
		const prefix = ['ライトモード','ダークモード']
		const suffix = 'に切り替える'
		const scheme = dRoot.dataset[NAME] ?? '0'
		const
		Toggle = document.createElement('button')
		Toggle.id = 'light-dark-btn'
		Toggle.title = Toggle.textContent = prefix[+scheme^1]+suffix
		Toggle.addEventListener('click', ()=> {
			const scheme = +(dRoot.dataset[NAME] ?? '0')
			Toggle.title = Toggle.textContent = prefix[scheme]+suffix
			dRoot.dataset[NAME] = `${scheme^1}`
			localStorage.setItem(NAME, `${scheme^1}`)
		})
		$('#global-header').before(Toggle).get(0)
			?? document.body.prepend(Toggle)
	})
}

$(()=> {// ナビゲーション
	/** @typedef {HTMLAnchorElement} A */
	const NavHeader = $('#global-header').get(0)
	if (!NavHeader) return

	const dRoot  = document.documentElement
	const Toggle = document.createElement('button')
	const LightDarkBtn = $('#light-dark-btn').get(0)

	// ビューポートの高さに応じてヘッダーの高さを調整
	$(window).on('resize', ()=> {
		if (Toggle.offsetHeight) {
			NavHeader.style.height = ''
			return
		}
		const offsetTop = document.body.offsetTop
		NavHeader.style.height = `calc(${innerHeight - offsetTop}px - 3em)`
	}).trigger('resize')

	{// ナビゲーションのトグルボタン
		const prif = 'ナビゲーションを'
		const suff = ['隠す','表示']

		$(Toggle)
		.attr('id', 'nav-toggle')
		.attr('title', prif+suff[1])
		.attr('aria-expanded', 'false')
		.attr('aria-controls', 'global-header')
		.text(Toggle.title)
		.on('click', ()=> {
			const data   = NavHeader.dataset.hidden
			const hidden = !data || data == 'true'
			$(Toggle)
				.attr('title', prif+suff[+!hidden])
				.attr('aria-expanded', 'true')
				.addClass('opened')
				.text(Toggle.title)
			NavHeader.dataset.hidden = `${!hidden}`
		})

		addEventListener('click', e=> {
			const target = e.target
			if (target instanceof HTMLElement) {
				e.stopPropagation()
				if (target != Toggle && !target.closest('header > nav')) {
					$(Toggle)
					.attr('title', prif+suff[1])
					.attr('aria-expanded','false')
					.removeClass('opened')
					.text(Toggle.title)
					NavHeader.dataset.hidden = 'true'
				}
			}
		})

		;(LightDarkBtn ?? NavHeader).before(Toggle)
	}

	;(()=> {// スクロールに応じて目次のアンカーを強調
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
		currentA = /**@type {?A}*/($('.to-top > a[href]').get(0) ?? null)
		currentA?.classList.add('current')
		const AnchorFirst = Entry[0].anchor
		const AnchorLast  = Entry[Entry.length-1].anchor

		let
		clickScrTmr = 0,
		isClickScrolling = false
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

		/** @param {A} [anchor] */
		function updateHighlight(anchor) {
			if (!anchor || anchor === currentA) return
			currentA?.classList.remove('current')
			currentA?.removeAttribute('aria-current')
			currentA = anchor
			anchor.classList.add('current')
			anchor.setAttribute('aria-current','location')
			anchor.scrollIntoView({behavior:'auto', block:'nearest'})
		}

		function syncNavigation() {
			if (isClickScrolling)
				return

			if (window.innerHeight+window.scrollY >= dRoot.scrollHeight-2)
				return updateHighlight(AnchorLast)

			const offset = emToPx(2)
			if (window.scrollY <= 10
			 || Entry[0].section.getBoundingClientRect().top > offset)
				return updateHighlight(AnchorFirst)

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
		const anchor  = /**@type {?A}*/(e.target)
		const heading = (anchor && $(anchor.hash).get(0)) ?? null
		if (anchor && heading) {
			e.preventDefault()
			history.replaceState(null, '', anchor.hash);
			heading.scrollIntoView()
		}
	})

	// 見出しへのリンクをコピー
	$(':is(h1,h2,h3,h4) a[href^="#"].fragment').on('click', e=> {
		const anchor = /**@type {?A}*/(e.target)
		if (!anchor || !document.execCommand) return
		e.preventDefault()
		e.target.scrollIntoView()

		const style = 'style="position:fixed;top:-1000px;left:-1000px;"'
		const input = /**@type {HTMLInputElement}*/
			($(`<input type="text" value="${anchor.href}" ${style}>`)[0])

		document.body.append(input)
		!navigator.userAgent.match(/ipad|iphone/i)
			? input.select()
			: function() {
				const
				range = document.createRange()
				range.selectNodeContents(input)
				const
				selection = window.getSelection()
				selection?.removeAllRanges()
				selection?.addRange(range)
				input.setSelectionRange(0, 999999)
			}()
  		document.execCommand('copy')
		input.remove()
	})
})