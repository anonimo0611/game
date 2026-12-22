/**
 @param {string} sel
 @returns {?HTMLElement}
*/export const qSel = sel=> document.querySelector(sel)

/**
 @param {string} sel
 @returns {NodeListOf<HTMLElement>}
*/export const qSelAll = sel=> document.querySelectorAll(sel)

/**
 @param {string|HTMLElement} src
*/export const reqInput = src=> reqElem(src,HTMLInputElement)

/**
 @param {string|HTMLElement} src
*/export const reqButton = src=> reqElem(src,HTMLButtonElement)

/**
 @param {string|HTMLElement} src
*/export const reqAnchor = src=> reqElem(src,HTMLAnchorElement)

/**
 @param {string|HTMLElement} src
*/export const reqTable = src=> reqElem(src,HTMLTableElement)

/**
 @template {new ()=> HTMLElement} T
 @param {string|Element|HTMLElement|null} src
 @param {T} [type]
*/export const reqElem = (src, type=/**@type {any}*/(HTMLElement))=> {
	const e = (typeof src == 'string')? qSel(src) : src
	if (!e) throw ReferenceError(`No ${type.name} with that selector ${src} exists.`)
	if (e instanceof type) return /**@type {InstanceType<T>}*/(e)
	throw TypeError(`Expected ${type.name}, but got ${e}.`)
}

/**
 @param {number} n
 @param {number} min
 @param {number} max
*/export const inRange = (n, min, max)  => (n >= min && n <= max)

/**
 @param {number} n
 @param {number} min
 @param {number} max
*/export const clamp = (n,min,max)=> Math.min(Math.max(n,min), max)

/**
 @param {number} min
 @param {number} max
*/export const randInt = (min,max)=> Math.floor(Math.random() * (max-min+1) + min)

/**
 @template T
 @param  {readonly T[]} array
 @return {T}
*/export const randChoice = array=> array[randInt(0, array.length-1)]