import {Maze}  from '@/maze.js'
import {State} from '@/state.js'
import {player,Ghosts,Ghost} from '@actors'

export const ScatterTiles =
	/**@type {const}*/([
		{x: 24,  y:  0}, // Akabei
		{x:  3,  y:  0}, // Pinky
		{x: 27,  y: 33}, // Aosuke
		{x:  0,  y: 33}, // Guzuta
	])

class Akabei extends Ghost {
	constructor() {
		super(GhostType.Akabei, {dir:DirL, tile:[13.5, 12]})
	}
	get chaseSpeed()   {return Ghosts.CruiseElroy.speed}
	get isAngry()      {return Ghosts.CruiseElroy.angry}
	get isChasing()    {return this.isNormal && !this.isScattering}
	get isScattering() {return super.isScattering && !this.isAngry}
}

class Pinky extends Ghost {
	constructor() {
		super(GhostType.Pinky, {dir:DirD, tile:[13.5, 15]})
	}
	get chaseOffset() {return 4*TS}
	get chasePos() {
		const pos = player.offsetTarget(this.chaseOffset)
		// Modified Pinky's targeting scheme:
		// guides her toward the opposite exit of the tunnel if the player enters it.
		switch(player.tunEntry.side) {
		case DirL: return pos.setX(Maze.Tunnel.EntryCol.R*TS)
		case DirR: return pos.setX(Maze.Tunnel.EntryCol.L*TS)
		default: return pos
		}
	}
}

class Aosuke extends Ghost {
	constructor() {
		super(GhostType.Aosuke, {dir:DirU, tile:[11.5, 15], align:-1})
	}
	get chaseOffset() {return 2*TS}
	get chasePos() {
		const  Aka = Ghosts.of(GhostType.Akabei)
		const  pos = player.offsetTarget(this.chaseOffset)
		return pos.clone.sub(Aka.center).add(pos)
	}
}

class Guzuta extends Ghost {
	constructor() {
		super(GhostType.Guzuta, {dir:DirU, tile:[15.5, 15], align:+1})
	}
	get chasePos() {
		const {center,pos}= player
		return Vec2.sqrMag(this,pos) < (TS*GUZUTA_THRESHOLD)**2
			? vec2(ScatterTiles[this.type]).add(.5).mul(TS) : center
	}
} export const GUZUTA_THRESHOLD = 8

{// Event-driven instantiation
	const ghosts = [Akabei,Pinky,Aosuke,Guzuta]
	State.on({_Ready(){Ghosts.initialize(ghosts.map(g=> new g))}})
}