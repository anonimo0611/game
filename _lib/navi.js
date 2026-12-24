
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
		$('body > header').before(Toggle).get(0)
			?? document.body.prepend(Toggle)
	})
}

$(()=> {// ナビゲーション
	/** @typedef {HTMLAnchorElement} A */
	const HEADER_ID = 'global-header'
	const dRoot     = document.documentElement
	const NavHeader = document.getElementById(HEADER_ID)
	if (!NavHeader) return

	const NavMenu = function() {
		const prefix = 'ナビゲーションを'
		const suffix = ['隠す','表示']
		const Toggle = $('<button>', {
			id:   'nav-toggle',
			type: 'button',
			'aria-controls': HEADER_ID
		}).insertBefore(NavHeader)[0]

		const autoHeight = ()=> {
			const offsetTop = document.body.offsetTop
			NavHeader.style.height = `calc(${innerHeight-offsetTop}px - 3em)`
		}

		const isOpen = ()=>
			NavHeader.dataset.hidden == 'false'

		/** @param {boolean} isOpen */
		const setOpen = isOpen=> {
			const label = prefix + suffix[+!isOpen]
			$(Toggle)
				.attr('title', label)
				.attr('aria-expanded', String(isOpen))
				.toggleClass('opened', isOpen)
				.text(label)
			NavHeader.dataset.hidden = String(!isOpen)
			isOpen && autoHeight()
		}

		$(Toggle).on('click', e=> {
			e.stopPropagation()
			const isCurrentlyHidden = !isOpen()
			setOpen(isCurrentlyHidden)
		})

		$(document)
		.on('keydown', e=> {
			if (isOpen() && e.key == 'Escape')
				setOpen(false)
		})
		.on('click', e=> {
			if (NavHeader.dataset.hidden == 'true')
				return
			if (!$(e.target).closest(`#${HEADER_ID}, #nav-toggle`).length)
				setOpen(false)
		})

		setOpen(false)
		$(window).on('resize', autoHeight).trigger('resize')

		return {
			autoHide() {
				if (Toggle.offsetHeight && isOpen())
					setOpen(false)
			}
		}
	}()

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
		const anchor  = /**@type {?A}*/(e.currentTarget )
		const heading = (anchor && $(anchor.hash).get(0)) ?? null
		if (anchor && heading) {
			e.preventDefault()
			history.replaceState(null, '', anchor.hash)
			NavMenu.autoHide()
			heading.scrollIntoView()
		}
	})

	// 見出しへのリンクをコピー
	$(':is(h1,h2,h3,h4) a[href^="#"].fragment').on('click', e=> {
		const anchor = /**@type {?A}*/(e.currentTarget )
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