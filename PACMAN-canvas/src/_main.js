import {Cursor} from '@lib/mouse.js'
import {Sound}  from '@snd/sound.js'
import {Speed}  from '@/speed.js'
import {player} from '@actors'
import {Menu}   from '@/ui.js'
import {Scene}  from '@/scenes/scene.js'
import {State}  from '@/state.js'
import {Lives}  from '@/lives.js'
import {Cfg}    from '@/env.js'
import {Wall}   from '@/sprites/wall.js'
import {Maze}   from '@/maze.js'

export const Game = new class GameCore {
	static {$(this.setup)}
	static setup() {
		Ticker.set(Scene)
		Menu.Level.onChange(Game.#resetLevel)
		State.on({
			Quit: ()=> State.setTitle(),
			NewGame:   Game.#onNewGame,
			NewLevel:  Game.#onNewLevel,
			Ready:     Game.#onReady,
			RoundEnds: Game.#onRoundEnd,
			PacDying:  Game.#onPacDying,
			Flashing:  Game.#onFlashing,
			GameOver:  Game.#onGameOver,
		})
		.onBefore({Title:Game.#reset})
		.setTitle()
	}
	#level   = 1
	#started = false
	#pacDied = false

	get level()   {return Game.#level}
	get pacDied() {return Game.#pacDied}
	get started() {return Game.#started}

	/**
	 * @readonly
	 * Levels scale from 1 to `LEVEL_CAP` in difficulty. */
	LEVEL_CAP = 13

	get lvClamped() {return clamp(Game.level, 1, Game.LEVEL_CAP)}
	get lvsToCap()  {return Game.LEVEL_CAP - Game.lvClamped}
	get lvSpeed()   {return 1 - Game.lvsToCap * Speed.PER_LEVEL}
	get speed()     {return State.isInGame ? Cfg.speed : 1}
	get moveSpeed() {return Game.speed * Game.lvSpeed}
	get interval()  {return Game.speed * Ticker.Interval}

	#setLevel(n=1) {
		const lv = (Game.#level = inRange(n, 1, 0xFF) && n || 1)
		Level.val( String(lv).padStart(2,'0') ).trigger('change')
	}
	#reset() {
		Ticker.reset()
		Sound.stop()
		Cursor.show()
		Game.#resetLevel()
	}
	#resetLevel() {
		Game.#started = false
		Game.#pacDied = false
		Game.#setLevel(Menu.Level.index+1)
	}
	#onNewGame() {
		Game.#started = true
		Cursor.hide()
		Sound.playStartMusic()
		State.setReady({delay:2200})
	}
	#onNewLevel() {
		Game.#setLevel(Game.level+1)
		State.setReady()
	}
	#onReady() {
		State.setInGame({delay:2200})
	}
	#onRoundEnd() {
		Sound.stopLoops()
		player.keepInsideBoard()
		Maze.dotsLeft <= Maze.CLEAR_DOTS
			? State.setFlashing({delay:1e3})
			: State.setPacDying({delay:600})
	}
	#onFlashing() {
		Wall.setFlashing(Game.#onLevelEnd)
	}
	#onLevelEnd() {
		Game.#pacDied = false
		Cfg.currentOnly
			? State.setTitle()
			: Scene.shouldPlayCutscene
				? State.setCutscene()
				: State.setNewLevel()
	}
	#onPacDying() {
		Sound.playPacDying()
		player.sprite.startDying(Game.#onPacDied)
	}
	#onPacDied() {
		(Game.#pacDied = Lives.left > 0)
			? State.setReady()
			: State.setGameOver()
	}
	#onGameOver() {
		State.setTitle({delay:2000})
	}
}, Level = $('#level-num')