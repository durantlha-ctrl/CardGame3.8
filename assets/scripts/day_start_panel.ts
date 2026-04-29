import * as cc from "cc";
import winRootNode from "./winRootNode";
import { KEY } from "./KEY";
import { _audioMager } from "./audioMager";
import { _poolNodeMager } from "./poolNodeMager";

const { ccclass } = cc._decorator;

/**
 * "新一天开始"过场弹窗。
 * 1.5 秒后自动调用 callBack 并关闭。
 */
@ccclass
export default class day_start_panel extends winRootNode {
    callBack: (() => void) | null = null;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(args?: { callBack?: () => void }, ..._rest: any[]): void {
        this.scheduleOnce(() => {
            if (this.callBack) {
                this.callBack();
            }
            this.onClose(1);
        }, 1.5);

        if (args && args.callBack) {
            this.callBack = args.callBack;
        }
    }

    onClose(...args: any[]): void {
        _poolNodeMager.putPoolNode(this.node.name, this.node);
    }

    onClear(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    on_close(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        this.onClose(2);
    }

    on_return(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        this.onClose(1);
    }
}
