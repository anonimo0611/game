import {Rect}     from '@lib/rect.js'
import {State}    from '@/state.js'
import {Cfg}      from '@/env.js'
import {powChk}   from '@/ui.js'
import {Ghost}    from '@/ghosts/ghost.js'
import {Wall}     from '@/sprites/wall.js'
export {drawText} from '@/message.js'

const MapArr = freeze([... `\
////////////////////////////\
A============65============B\
#............vV............#\
#.1hh2.1hhh2.vV.1hhh2.1hh2.#\
#Ov  V.v   V.vV.v   V.v  VO#\
#.4HH3.4HHH3.43.4HHH3.4HH3.#\
#..........................#\
#.1hh2.12.1hhhhhh2.12.1hh2.#\
#.4HH3.vV.4HH65HH3.vV.4HH3.#\
#......vV....vV....vV......#\
D____b.v8hh2 vV 1hh7V.a____C\
     #.v5HH3 43 4HH6V.#     \
     #.vV          vV.#     \
     #.vV XXXXXXXX vV.#     \
=====c.43 X      X 43.d=====\
      .   X      X   .      \
_____b.12 X      X 12.a_____\
     #.vV XXXXXXXX vV.#     \
     #.vV          vV.#     \
     #.vV 1hhhhhh2 vV.#     \
A====c.43 4HH65HH3 43.d====B\
#............vV............#\
#.1hh2.1hhh2.vV.1hhh2.1hh2.#\
#.4H6V.4HHH3.43.4HHH3.v5H3.#\
#O..vV.......  .......vV..O#\
8h2.vV.12.1hhhhhh2.12.vV.1h7\
5H3.43.vV.4HH65HH3.vV.43.4H6\
#......vV....vV....vV......#\
#.1hhhh78hh2.vV.1hh78hhhh2.#\
#.4HHHHHHHH3.43.4HHHHHHHH3.#\
#..........................#\
D__________________________C\
////////////////////////////\
////////////////////////////`]),

[WallSet,DotSet,PowSet]= range(0,3)
	.map(_=> /**@type {Set<TileIdx>}*/(new Set)),

DOT_RADIUS = TS/9,
POW_RADIUS = TS/2,
DotSymbols = new Set([...'.O']),
HouseInner = new Rect({x:14-4, y:15-2, w: 8, h:5}),
HouseOuter = new Rect({x:14-5, y:15-3, w:10, h:7})

;{//Map and dot initialization block
	MapArr.forEach((s,i)=> {
		!DotSymbols.has(s) && s.trim() && WallSet.add(i)
	})
	/** @param {JQEvent} e */
	function reset(e) {
		e.target != powChk && Wall.draw()
		MapArr.forEach((s,i)=> {
			if (!DotSymbols.has(s)) return
			const [x,y]= [i%COLS,i/COLS|0]
			clearDot(x,y), DotSet.add(i)
			;(!powChk.checked || s == '.')
				? drawDot(Bg, x,y)
				: PowSet.add(i)
		})
	}
	State.on({_NewLevel:reset})
	$(powChk).on({input:reset})
}

class House {
	EntryTile = freeze({x:13, y:12})
	MID_Y = (this.EntryTile.y+3.5)*TS

	/** @param {Tile} t */
	isIn = t=> HouseInner.contains(t)

	/** @param {Ghost} g */
	arrived(g, spd=g.speed) {
		return g.state.isEscaping
			&& g.tile.y == this.EntryTile.y
			&& abs(BW/2 - g.center.x) <= spd
	}
}

class Tunnel {
	ROW = 15
	EntryCol = freeze({L:5.5, R:22.5})
	findSide({x=0,y=0}) {
		if (int(y/TS) == this.ROW) {
			if (x/TS <= this.EntryCol.L) return DirL
			if (x/TS >= this.EntryCol.R) return DirR
		} return null
	}
}

export class PowBlinker {
	#show = 1
	get show() {return this.#show == 1}
	update() {this.#show ^= +(Ticker.count % 15 == 0)}
}
class PowDots {
	#blink = new PowBlinker()
	update() {this.#blink.update()}
	draw() {
		PowSet.forEach(i=> {
			if (!State.isInGame || Ticker.paused || this.#blink.show)
				drawDot(Fg, i%COLS, i/COLS|0, true)
		})
	}
}

export const Maze = freeze({
	Map:     MapArr,
	MaxDot:  MapArr.filter(c=> DotSymbols.has(c)).length,
	House:   freeze(new House),
	Tunnel:  freeze(new Tunnel),
	PowDots: freeze(new PowDots),
	hasDot:  (/**@type {Tile}*/t)=> DotSet .has(t.y*COLS+t.x),
	hasPow:  (/**@type {Tile}*/t)=> PowSet .has(t.y*COLS+t.x),
	hasWall: (/**@type {Tile}*/t)=> WallSet.has(t.y*COLS+t.x),

	CLEAR_DOTS: 0, // for debug
	get dotsLeft() {return DotSet.size},

	/**
	 * Tiles where the specified direction is disallowed for ghost navigation \
	 * Format ex: `${x}-${y}${Direction}`
	 * @type {ReadonlySet<string>}
	 */
	GhostNoEntryTiles: new Set(['12-11Up','12-23Up','15-11Up','15-23Up']),

	/**
	 * Whether tile `row` coord is the top/bottom of the maze excluding dead space
	 * @param {number} row
	 */
	isTopOrBottom: row=> (row == 1) || (row == ROWS-3),

	/**
	 * If the target tile is on the upper side of the maze \
	 * and the ghost is around the house, guide them outside of the area
	 * @param  {Ghost} ghost
	 * @param  {Tile}  t
	 * @return {Tile}
	 */
	getGhostExitTile: ({baseTargetTile:b}, t)=>
		!Cfg.unrestricted && b.y < 10 && HouseOuter.contains(t)
			? {x:(t.x>COLS/2 && b.x>COLS/2 ? 21:6), y:15} : b,

	/**
	 * @param  {number} col
	 * @param  {number} row
	 * @return {number} Number of remaining dots
	 */
	clearDot(col, row) {
		DotSet.delete(row*COLS+col)
		PowSet.delete(row*COLS+col)
		Bg.clearRect(col*TS, row*TS, TS,TS)
		return DotSet.size
	},

	/**
	 * @param {Ctx2D}  ctx
	 * @param {number} col
	 * @param {number} row
	 */
	drawDot(ctx, col, row, isPow=false, isVisible=true) {
		if (!isVisible) return
		const radius = isPow? POW_RADIUS : DOT_RADIUS
		ctx.fillCircle(col*TS+TS/2, row*TS+TS/2, radius, Color.Cookie)
	},
})
export const {drawDot,clearDot}= Maze
