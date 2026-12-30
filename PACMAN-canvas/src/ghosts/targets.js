import {State} from '@/state.js'
import {Cfg}   from '@/env.js'
import {Maze}  from '@/maze.js'
import {GUZUTA_THRESHOLD}    from './ghost_sub.js'
import {Ghosts,Ghost,player} from '@actors'

export const Targets = new class TargetView {
	/** @param {Ghost} g */
	#getTargetPos = g=>
		(g.state.isGoingOut || g.isEscaping)
			? vec2(Maze.House.EntryTile).add(.5).mul(TS)
			: g.isScattering
				? vec2(g.baseTargetTile).add(.5).mul(TS)
				: g.chasePos

	/** @param {readonly Ghost[]} ghosts */
	draw(ghosts) {
		if (!State.isInGame)  return
		if (!Cfg.showTargets) return
		Fg.save()
		Fg.setAlpha(0.7)
		Fg.setStyle('#FFF')
		for (const g of ghosts) this.#drawLines (g)
		for (const g of ghosts) this.#drawMarker(g)
		Fg.restore()
	}

	/** @param {Ghost} g */
	#drawMarker(g) {
		if (g.isFrightened
		|| g.state.isIdle
		|| g.state.isBitten
		|| (Timer.frozen && !g.isEscaping))
			return
		const size = TS*0.6
		const {x,y}= this.#getTargetPos(g).sub(size/2)
		Fg.lineWidth = TS*0.1
		Fg.fillStyle = Color.Ghosts[g.type]
		Fg.fillRect  (x,y, size,size)
		Fg.strokeRect(x,y, size,size)
	}

	/** @param {Ghost} g */
	#drawLines(g) {
		if (Timer.frozen
		 || g.is(GhostType.Akabei)
		 || g.isChasing == false)
			return
		const {center:{x,y},dir,inTunSide}= player
		const {x:fx,y:fy}= player.forward(dir, g.chaseOffset)
		const {x:ox,y:oy}= player.offsetTarget(g.chaseOffset)
		Fg.lineWidth = TS*0.2
		if (g.is(GhostType.Pinky) && !inTunSide
		 || g.is(GhostType.Aosuke)) {
			(dir != DirU
				? Fg.newLinePath(x,y, fx,fy)
				: Fg.newLinePath(x,y, fx,fy, ox,oy)
			).stroke()
		}
		if (g.is(GhostType.Aosuke)) {
			const {x,y}= g.chasePos
			const {x:ax,y:ay}= Ghosts.of(GhostType.Akabei).center
			Fg.newLinePath(ax,ay, ox,oy, x,y).stroke()
			Fg.fillCircle(ox,oy, TS*0.26|0)
		}
		if (g.is(GhostType.Guzuta)) {
			const th = TS*GUZUTA_THRESHOLD
			Fg.save()
			Fg.translate(player.center)
			Fg.setAlpha(Vec2.sqrMag(g,player) < th**2 ? 0.8 : 0.4)
			Fg.strokeCircle(0,0, th, undefined, TS*0.15)
			Fg.restore()
		}
	}
}