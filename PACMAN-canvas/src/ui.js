import * as Menus  from '@lib/menu.js'
import * as Fruits from '@/sprites/fruits.js'

//---- Form controls ----

export const Form   = document.forms[0]
export const lives  = reqInput('#initialLives')
export const powChk = reqInput('#powEnabled')
export const Btns   = freeze({
	clear: reqButton('#clearBtn'),
	reset: reqButton('#resetBtn'),
	start: reqButton('#startBtn'),
})

//---- Custom menus ----

export const Menu = freeze({
	Level:  new Menus.DropDown('LevelMenu'),
	Extend: new Menus.Slide('ExtendMenu'),
})
{// Create a SpriteSheet for Level menu icons
	const menu = $(Menu.Level.root)
	const size = menu[0].offsetHeight
	const {ctx}= canvas2D(null, size*Fruits.MAX, size)
	for (const i of range(0,Fruits.MAX))
		Fruits.draw(ctx, i, size, i*size + size/2)
	menu.css('--url',`url("${ctx.canvas.toDataURL()}")`)
}

//---- Grid lines ----

Grid.beginPath()
for(let x=TS; x<BW; x+=TS) Grid.setLinePath(x,0, x,BH)
for(let y= 0; y<BH; y+=TS) Grid.setLinePath(0,y, BW,y)
Grid.strokeStyle = Color.GridLine
Grid.stroke()

//---- Fit to viewport ----

$win.on('resize', ()=> {
	const w = innerWidth /Form.offsetWidth*.98
	const h = innerHeight/Form.offsetHeight
	Form.style.zoom = `${min(min(w,h), 1)}`
})
.trigger('resize')

//---- Popover button ----

document.addEventListener('toggle', e=> {
	if (e.target instanceof HTMLElement
	 && e.target.matches('[id][popover]'))
		$(`[popovertarget="${e.target.id}"]`)
			.toggleClass('opened', e.newState == 'open')
}, true)