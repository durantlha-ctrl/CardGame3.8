import "./cocos24-compat";
import * as cc from "cc";
import { _userData } from "./gameDataManager";

/**
 * 音频管理器（单例）。
 * 集中处理音效 / BGM 的加载与播放，并尊重用户设置（isEffect_Open / isBgm_Open）。
 */
export default class audioMager {
    private static _instace: audioMager | null = null;

    audioMap: { [name: string]: cc.AudioClip } = {};
    audioEngine: typeof cc.audioEngine = cc.audioEngine;
    private _flagTime: boolean = false;
    private _oldName: string = "";
    private _audioIdMap: Map<string, number> = new Map<string, number>();
    private _audioId: number | undefined = undefined;
    private bgmId: number | undefined = undefined;
    private _bindUnlockEvent = false;
    private _pendingBgmName = "";

    static get _Instace(): audioMager {
        if (!audioMager._instace) {
            audioMager._instace = new audioMager();
        }
        return audioMager._instace;
    }

    /** 异步加载一个音效片段并缓存。 */
    load(name: string, callback: (clip: cc.AudioClip) => void): void {
        cc.loader.loadRes("audio/" + name, cc.AudioClip, (err: any, clip: cc.AudioClip) => {
            if (err) {
                console.error("音频加载失败路径:", err);
            }
            this.audioMap[name] = clip;
            callback(clip);
        });
    }

    /** H5 首次交互前，浏览器可能会阻止 WebAudio；这里做一次恢复。 */
    private getWebAudioContext(): any {
        if (cc.sys.isNative) {
            return null;
        }
        const support = (cc.sys as any).__audioSupport;
        return support ? support.context : null;
    }

    private bindUnlockEvents(): void {
        if (this._bindUnlockEvent || cc.sys.isNative) {
            return;
        }
        this._bindUnlockEvent = true;

        const unlock = () => {
            this.tryResumeWebAudio();
            window.removeEventListener("touchstart", unlock);
            window.removeEventListener("mousedown", unlock);
            window.removeEventListener("keydown", unlock);
            this._bindUnlockEvent = false;
        };

        window.addEventListener("touchstart", unlock, { once: true } as any);
        window.addEventListener("mousedown", unlock, { once: true } as any);
        window.addEventListener("keydown", unlock, { once: true } as any);
    }

    private tryResumeWebAudio(): void {
        const context = this.getWebAudioContext();
        if (!context || typeof context.resume !== "function" || context.state === "running") {
            return;
        }

        context.resume().then(() => {
            if (this._pendingBgmName && _userData.isBgm_Open) {
                const name = this._pendingBgmName;
                this._pendingBgmName = "";
                this.playBGM(name);
            }
        }).catch((err: any) => {
            console.warn("WebAudio resume failed:", err);
        });
    }

    /**
     * 播放音效。
     * @param name     音效资源名（resources/audio 目录下，不含扩展名）。
     * @param loop     是否循环。
     * @param volume   音量 0 ~ 1。
     * @param onPlay   开始播放后的回调，参数为音效时长（秒）。
     */
    playAudioEff(
        name: string = "btn",
        loop: boolean = false,
        volume: number = 1,
        onPlay: ((duration: number) => void) | null = null,
    ): void {
        this.tryResumeWebAudio();
        this._oldName = name;
        if (this._flagTime || !_userData.isEffect_Open) {
            return;
        }

        if (this.audioMap[name]) {
            this._audioId = this.audioEngine.play(this.audioMap[name], loop, volume);
            this._audioIdMap.set(name, this._audioId);
            if (onPlay) {
                onPlay((this.audioMap[name] as any).duration || 0);
            }
        } else {
            this.load(name, (clip) => {
                this._audioId = this.audioEngine.play(clip, loop, volume);
                this._audioIdMap.set(name, this._audioId!);
                if (onPlay) {
                    onPlay((clip as any).duration || 0);
                }
            });
        }
    }

    /** 停止"上一次"播放的音效。 */
    stopAudioEff(): void {
        if (this._audioId != null) {
            this.audioEngine.stop(this._audioId);
        }
    }

    /** 根据资源名停止某个循环音效。 */
    stopLoopAudioEff(name: string): void {
        const id = this._audioIdMap.get(name);
        if (id != null) {
            this.audioEngine.stop(id);
        }
    }

    /** 停止所有音效。 */
    stopAllAudioEff(_name?: string): void {
        this.audioEngine.stopAllEffects();
    }

    /** 播放 BGM。如果当前正在播放，则忽略；BGM 默认循环、音量 0.7。 */
    playBGM(name: string): void {
        if (this.audioEngine.isMusicPlaying() || !_userData.isBgm_Open) {
            return;
        }

        const context = this.getWebAudioContext();
        if (context && context.state !== "running") {
            this._pendingBgmName = name;
            this.bindUnlockEvents();
            return;
        }

        this.load(name, (clip) => {
            this.audioMap[name] = clip;
            this.audioEngine.setMusicVolume(0.7);
            if (this.audioEngine) {
                this.bgmId = this.audioEngine.playMusic(this.audioMap[name], true);
            }
        });
    }

    /** 停止 BGM。 */
    stopBGM(): void {
        if (this.audioEngine.isMusicPlaying() && this.bgmId != null) {
            this.audioEngine.stopMusic();
        }
    }
}

export const _audioMager: audioMager = audioMager._Instace;
