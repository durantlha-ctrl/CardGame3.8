import * as cc from "cc";
import winRootNode from "./winRootNode";
import { KEY } from "./KEY";
import { _audioMager } from "./audioMager";
import { _poolNodeMager } from "./poolNodeMager";
import { _duidie_view } from "./duidie_view";

const { ccclass } = cc._decorator;

/**
 * "一天结束"结算过场弹窗，标题显示当前 dayNum，1.5 秒后自动关闭。
 */
@ccclass
export default class day_result_panel extends winRootNode {
    callBack: (() => void) | null = null;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(args?: { callBack?: () => void }, ..._rest: any[]): void {
        const panelNode = this.node.getChildByName("node");

        this.scheduleOnce(() => {
            if (this.callBack) {
                this.callBack();
            }
            this.onClose(1);
        }, 1.5);

        if (args && args.callBack) {
            this.callBack = args.callBack;
        }

        panelNode.getChildByName("title").getComponent(cc.Label).string = "第 " + _duidie_view.dayNum + " 天结束";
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
