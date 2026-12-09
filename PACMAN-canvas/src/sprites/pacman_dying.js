const SPLIT_DUR = 1200/Ticker.Interval
const BURST_DUR =  300/Ticker.Interval
const TOTAL_DUR = SPLIT_DUR+BURST_DUR+30

import * as Spr from './pacman.js'
export class Dying {
	/** @readonly */ctx
	/** @readonly */radius
	#fadeOut = Fade.out(300);
	#cnt; #cb; #innerR; #outerR; #arcAng;

	/**
	 * @param {{ctx:Ctx2D,radius:number}} _
	 * @param {()=> void} [cb]
	 */
	constructor({ctx,radius}, cb) {
		this.ctx     = ctx
		this.#cb     = cb
		this.#cnt    = this.#arcAng = 0
		this.radius  = radius
		this.#innerR = radius/4
		this.#outerR = radius/2
	}
	get isSplitting() {
		return this.#arcAng < PI-PI/SPLIT_DUR
	}
	update() {
		if (this.#cnt++ > TOTAL_DUR) {
			this.#cb?.()
			this.#cb = undefined
			return
		}
		this.isSplitting
			? this.#arcAng += PI/SPLIT_DUR
			: this.#updateRadialBurst()
	}
	#updateRadialBurst() {
		if (this.#outerR <= this.radius) {
			this.#innerR += this.radius*0.4/BURST_DUR
			this.#outerR += this.radius*1.0/BURST_DUR
			return
		}
		this.#fadeOut.update()
	}
	draw({x=0,y=0,radius:r=this.radius}={}) {
		const {ctx,radius:defaultR}= this
		ctx.save()
		ctx.translate(x,y)
		ctx.scale(r/defaultR*Spr.SCALE_FACTOR)
		ctx.setStyle(Color.Pacman)
		ctx.lineWidth = defaultR*0.21
		this.isSplitting
 			? this.#drawSplittingBody()
	 		: this.#drawRadialBurst()
		ctx.restore()
	}
	#drawSplittingBody() {
		const {ctx,radius:r}= this
		const angle = this.#arcAng
		ctx.beginPath()
		ctx.moveTo(0, r*Spr.MOUTH_DEPTH_FACTOR)
		ctx.arc(0, 0, r, -PI/2+angle, -PI/2-angle)
		ctx.fill()
	}
	#drawRadialBurst() {
		const {ctx}= this, steps = 10
		ctx.setAlpha(this.#fadeOut?.alpha)
		for (let i=0; i<steps; i++) {
			const theta = (i*PI*2)/steps
			const inner = getPointOnCircle(theta, this.#innerR).pos
			const outer = getPointOnCircle(theta, this.#outerR).pos
			ctx.newLinePath(
				inner.x, inner.y,
				outer.x, outer.y
			).stroke()
		}
	}
}