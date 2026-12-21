'use strict'
const {isArray}= Array
const {assign,defineProperty,entries,freeze,hasOwn,keys,values}= Object
const {PI,cos,sin,atan2,abs,min,max,sqrt,random,round,trunc:int}= Math

const isBool = (/**@type {unknown}*/arg) => arg === true || arg === false
const isElm  = (/**@type {unknown}*/arg) => arg instanceof HTMLElement
const isStr  = (/**@type {unknown}*/arg) => typeof(arg) === 'string'
const isNum  = (/**@type {unknown}*/arg) => typeof(arg) === 'number' && !isNaN(arg)
const isObj  = (/**@type {unknown}*/arg) => typeof(arg) === 'object' && arg !== null && !isArray(arg)
const isFun  = (/**@type {unknown}*/arg) => typeof(arg) === 'function'

/**
 @param {string} id
*/const byId  = id=> document.getElementById(id)

/**
 @param {string} sel
 @returns {?HTMLElement}
*/const dqs = sel=> document.querySelector(sel)

/**
 @param {string} sel
 @returns {NodeListOf<HTMLElement>}
*/const dqsAll = sel=> document.querySelectorAll(sel)

/**
 @param {number} n
 @param {number} min
 @param {number} max
*/const between    = (n, min, max)  => (n >= min && n <= max)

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
 @param {{x:number, y:number}} v1
 @param {{x:number, y:number}} v2
*/const getDist    = (v1, v2) => sqrt((v1.x-v2.x)**2 + (v1.y-v2.y)**2)

/**
 @param {string} arg
*/const splitByBar = arg => (arg=arg.trim()) && arg.split('|') || []

/**
 @template T
 @param  {readonly T[]} array
 @return {T}
*/const randChoice = array=> array[randInt(0, array.length-1)]

/**
 * @param {string|number} arg
 * @param {number} def
 */const toNumber   = (arg, def=NaN) => !isNum(+arg) ||
	!isNum(arg) && !isStr(arg) || String(arg).trim() === '' ? def : +arg