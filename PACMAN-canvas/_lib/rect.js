export class Rect {
	x; y; w; h;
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
	}
	/** @param {Pos} pos */
	contains(pos) {
		return (
			(pos.x >= this.x && pos.x < this.x+this.w) &&
			(pos.y >= this.y && pos.y < this.y+this.h)
		)
	}
	get vals() {
		return /**@type {RectTuple}*/(
			[this.x, this.y, this.w, this.h])
	}
	freeze() {
		return freeze(this)
	}
}