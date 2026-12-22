'use strict'
const {assign,defineProperty,entries,freeze,hasOwn,keys,values}= Object
const {PI,cos,sin,atan2,abs,min,max,sqrt,random,round,trunc:int}= Math

/**
 @param {string} sel
 @returns {?HTMLElement}
*/const qSel = sel=> document.querySelector(sel)

/**
 @param {string} sel
 @returns {NodeListOf<HTMLElement>}
*/const qSelAll = sel=> document.querySelectorAll(sel)

/**
 @param {string|HTMLElement} src
*/const reqInput = src=> reqElem(src,HTMLInputElement)

/**
 @param {string|HTMLElement} src
*/const reqButton = src=> reqElem(src,HTMLButtonElement)

/**
 @param {string|HTMLElement} src
*/const reqAnchor = src=> reqElem(src,HTMLAnchorElement)

/**
 @param {string|HTMLElement} src
*/const reqTable = src=> reqElem(src,HTMLTableElement)

/**
 @template {new ()=> HTMLElement} T
 @param {string|Element|HTMLElement|null} src
 @param {T} [type]
*/const reqElem = (src, type=/**@type {any}*/(HTMLElement))=> {
	const e = (typeof src == 'string')? qSel(src) : src
	if (!e) throw ReferenceError(`No ${type.name} with that selector ${src} exists.`)
	if (e instanceof type) return /**@type {InstanceType<T>}*/(e)
	throw TypeError(`Expected ${type.name}, but got ${e}.`)
}

/**
 @param {number} n
 @param {number} min
 @param {number} max
*/const inRange = (n, min, max)  => (n >= min && n <= max)

/**
 @param {number} n
 @param {number} min
 @param {number} max
*/const clamp = (n,min,max)=> Math.min(Math.max(n,min), max)

/**
 @param {number} min
 @param {number} max
*/const randInt = (min,max)=> Math.floor(random() * (max-min+1) + min)

/**
 @template T
 @param  {readonly T[]} array
 @return {T}
*/const randChoice = array=> array[randInt(0, array.length-1)]