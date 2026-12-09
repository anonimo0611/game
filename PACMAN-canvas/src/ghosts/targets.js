import {State} from '@/state.js'
import {Cfg}   from '@/env.js'
import {Maze}  from '@/maze.js'
import {GUZUTA_THRESHOLD}    from './ghost_sub.js'
import {Ghosts,Ghost,player} from '@actors'

export const Targets = new class TargetVisualizer {
	/** @param {readonly Ghost[]} ghosts */
	draw(ghosts) {
		if (!State.isInGame)  return
		if (!Cfg.showTargets) return
		Fg.save()
		Fg.setAlpha(0.7)
		Fg.setStyle('#FFF')
		for (const g of ghosts) this.#strokeLines(g)
		for (const g of ghosts) this.#drawMarker(g)
		Fg.restore()
	}

	/** @param {Ghost} g */
	#markerDisabled = g=>
		  (g.isFrightened
		|| g.state.isIdle
		|| g.state.isBitten
		|| (Timer.frozen && !g.isEscaping))

	/** @param {Ghost} g */
	#getTargetPos = g=>
		(g.state.isGoingOut || g.isEscaping)
			? vec2(Maze.House.EntryTile).add(.5).mul(TS)
			: g.isScattering
				? vec2(g.baseTargetTile).add(.5).mul(TS)
				: g.chasePos

	/** @param {Ghost} g */
	#strokeLines(g) {
		if (Timer.frozen
		 || g.is(GhostType.Akabei)
		 || g.isChasing == false)
			return
		g.is(GhostType.Guzuta)
			? this.#guzutaCircle(g)
			: this.#auxLines(g, g.chaseOffset)
	}

	/** @param {Ghost} g */
	#drawMarker(g) {
		if (this.#markerDisabled(g))
			return
		const size = TS*0.6
		const {x,y}= this.#getTargetPos(g).sub(size/2)
		Fg.lineWidth = TS*0.1
		Fg.fillStyle = Color.Ghosts[g.type]
		Fg.fillRect  (x,y, size,size)
		Fg.strokeRect(x,y, size,size)
	}

	/** @param {Ghost}  g */
	#auxLines(g, ofst=TS*2) {
		const {center:{x,y},dir,inTunSide}= player
		const fwd  = player.forward(dir, ofst)
		const ofs  = player.offsetTarget(ofst)
		Fg.lineWidth = TS*0.2
		if (g.is(GhostType.Pinky) && !inTunSide
		 || g.is(GhostType.Aosuke)) {
			dir != DirU
				? Fg.newLinePath(x,y, fwd.x,fwd.y)
				: Fg.newLinePath(x,y, ofs.x,ofs.y)
			Fg.stroke()
		}
		if (g.is(GhostType.Aosuke)) {
			const pos = g.chasePos
			const aka = Ghosts.of(GhostType.Akabei).center
			Fg.newLinePath(aka.x,aka.y, ofs.x,ofs.y, pos.x,pos.y).stroke()
			Fg.fillCircle(ofs.x,ofs.y, TS*0.26|0)
		}
	}

	/** @param {Ghost} g */
	#guzutaCircle(g) {
		const th = TS*GUZUTA_THRESHOLD
		Fg.save()
		Fg.translate(player.center)
		Fg.setAlpha(Vec2.sqrMag(g,player) < th**2 ? 0.8 : 0.4)
		Fg.strokeCircle(0,0, th, undefined, TS*0.15)
		Fg.restore()
	}
}