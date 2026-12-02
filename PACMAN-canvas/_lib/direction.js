const U='Up', R='Right', D='Down', L='Left'
const Dirs = asEnum(U,R,D,L)
const Keys = freeze({...Dirs,W:U,A:L,S:D,D:R})
const Axis = freeze({[L]:0,[R]:0,[U]:1,[D]:1})

export {U,R,D,L}
export const Dir = /**@type {const}*/({
	U,R,D,L,
	NULL: /**@type {?Direction}*/(null),
	Opposite: {[U]: D,    [R]: L,  [D]: U,    [L]: R},
	Rotation: {[U]:-PI/2, [R]:0|0, [D]: PI/2, [L]: PI},
	Vec: {
		[U]:{x:0, y:-1}, [R]:{x: 1, y:0},
		[D]:{x:0, y: 1}, [L]:{x:-1, y:0}
	},
	/**
	 * @param {Direction} dir1
	 * @param {Direction} dir2
	 */
	sameAxis: (dir1,dir2)=> Axis[dir1] == Axis[dir2],

	/**
	 * @param {KeyboardEventLike} e
	 */
	from(e, {wasd=false}={}) {
		if (hasModifierKeys(e)) return null
		const  map = /**@type {Dict<Direction>}*/(wasd? Keys:Dirs)
		return map[e.code.replace(/^(Arrow|Key)/,'')] ?? null
	}
})