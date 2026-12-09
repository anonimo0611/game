export class Rect {
	/** @readonly */x
	/** @readonly */y
	/** @readonly */w
	/** @readonly */h
	/** @readonly */vals
	/**
	 * @param {number} x
	 * @param {number} y
	 * @param {number} w
	 * @param {number} h
	 */
	constructor(x,y,w,h) {
		this.x = x
		this.y = y
		this.w = w
		this.h = h
		this.vals = /**@type {RectTuple}*/([x,y,w,h])
	}
	/** @param {Pos} pos */
	contains(pos) {
		return (
			(pos.x >= this.x && pos.x < this.x+this.w) &&
			(pos.y >= this.y && pos.y < this.y+this.h)
		)
	}
}