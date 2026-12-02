const U='Up', R='Right', D='Down', L='Left'
const Dirs = asEnum(U,R,D,L)
const Keys = freeze({...Dirs,W:U,A:L,S:D,D:R})
const Axis = freeze({Left:0,Right:0,Up:1,Down:1})

export {U,R,D,L}
export const Dir = freeze({
	U,R,D,L,
	NULL:     /**@type {?Direction}*/(null),
	Rotation: freeze({Right:0|0, Down:PI/2, Left:PI, Up:-PI/2}),
	Opposite: freeze({Up:D, Right:L, Down:U, Left:R}),

	sameAxis:(
	 /**@type {Direction}*/dir1,
	 /**@type {Direction}*/dir2
	)=> Axis[dir1] == Axis[dir2],

	/** @param {KeyboardEventLike} e */
	from(e, {wasd=false}={}) {
		if (hasModifierKeys(e)) return null
		const  map = /**@type {Dict<Direction>}*/(wasd? Keys:Dirs)
		return map[e.code.replace(/^(Arrow|Key)/,'')] ?? null
	}
})