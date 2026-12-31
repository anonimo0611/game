type ValueOf<T> = T[keyof T]
type ValueOfExcept<T, K extends keyof T> = T[Exclude<keyof T, K>]

//---- Level ----

type LevelContext  = {level:number, LEVEL_CAP:number}
type LevelFactorFn = ({level,LEVEL_CAP}:LevelContext)=> number

//---- Dictionary ----

interface Scene {update():void, draw():void}
type Dict<T>     = {readonly [key:string]: T}
type IndexMap<T> = {readonly [key:number]: T}

//---- Timer ----

interface TimerData {
	amount:  number;
	timeout: number;
	ignoreFrozen: boolean;
	callback: ()=> void;
}
type TimerSeq = readonly [
	durationMS: number,
	callback: ()=> void,
	key?: unknown,
]

//---- Tile & Coords ----

interface Pos  {readonly x:number, readonly y:number}
interface Tile {readonly x:number, readonly y:number}
type TileIdx   = number
type xyTuple   = Readonly<[x:number, y:number]>
type PathNode  = {tile:Vec2, dir:Direction, stopped:boolean}

//---- Rect ----

type RectTuple = readonly [x:number,y:number,w:number,h:number]

//---- Points ----

type PointType = ValueOf<typeof PointType>
type PointVal  = 100|200|300|400|500|700|800|1000|1600|2000|3000|5000
type FloatingPtsData = {
	pts: {type:PointType, value:PointVal};
	x: number,
	y: number,
	dur?: number;
	frozen?: boolean;
	cb?: ()=> void;
}

//---- Direction ----

type Up    = 'Up'
type Right = 'Right'
type Down  = 'Down'
type Left  = 'Left'
type Vertical   = Up | Down
type Horizontal = Left | Right
type Direction  = Up | Right | Down | Left
type Directions = Direction[]

//---- Ghosts ----

type GhostType = ValueOfExcept<typeof GhostType, 'Max'>

/** Represents Akabei's dazed eyes in intermissions scene part 2. */
type Dazed = 'Dazed'
type GhostGaze = Direction | Dazed

//---- Canvas API ----

type Ctx2D = EnhancedCtx2D
type CvsStyle = string | CanvasGradient | CanvasPattern

//---- Key events ----

type KeyboardEventLike = KeyboardEvent | JQuery.KeyboardEventBase

//---- jQuery ----

type Global = Window & typeof globalThis
type JQData = any[] | JQuery.PlainObject | string | number | boolean

type JQEvent<T extends HTMLElement = HTMLElement> = JQuery.TriggeredEvent<T,undefined,T,T>
type JQKeyboardEvent   = JQuery.KeyboardEventBase
type JQKeyupKeydownObj = {keyup?:JQKeyboardHandler, keydown?:JQKeyboardHandler}
type JQTriggerHandler  = (ev:JQuery.TriggeredEvent, data?:any)=> void
type JQKeyboardHandler = (ev:JQKeyboardEvent, data?:any)=> void
type JQTriggerHandlers = {[ev:string]:JQTriggerHandler} | JQKeyupKeydownObj

interface JQuery {
	onWheel(handler: (ev:WheelEvent)=> void): this

	offon<TType extends string>(
		events: TType,
		handler: JQuery.TypeEventHandler<TElement,undefined,TElement,TElement,TType>,
		force?: boolean,
	): this

	onNS<TType extends string>(
		namespace: TType,
		handlers: JQTriggerHandlers,
		force?: boolean,
	): this
}