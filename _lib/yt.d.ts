// global.d.ts など
declare global {
	interface Window {
		YT?: {
			ready: (callback: () => void) => void;
			Player: new (
				elementId: string | HTMLElement,
				options: {
					width?: number | string;
					videoId?: string;
					playerVars?: Record<string, unknown>;
					events?: {
						onReady?: (event: { target: YTPlayer }) => void;
						onStateChange?: (event: { data: number; target: YTPlayer }) => void;
					};
				}
			) => YTPlayer;
			PlayerState?: {
				UNSTARTED: -1;
				ENDED: 0;
				PLAYING: 1;
				PAUSED: 2;
				BUFFERING: 3;
				CUED: 5;
			};
		};
		onYouTubeIframeAPIReady?: () => void;
	}
}

interface YTPlayer {
	playVideo(): void;
	pauseVideo(): void;
	stopVideo(): void;
	seekTo(seconds: number, allowSeekAhead?: boolean): void;
	destroy(): void;
}

export {};
