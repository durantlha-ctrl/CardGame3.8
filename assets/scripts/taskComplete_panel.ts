import "./cocos24-compat";
import * as cc from "cc";
import winRootNode from "./winRootNode";
import { KEY } from "./KEY";
import { _audioMager } from "./audioMager";
import { _poolNodeMager } from "./poolNodeMager";
import platfrom_fun from "./platfrom_fun";
import { _duidie_view } from "./duidie_view";
import AndroidApi from "./AndroidApi";
import IosApi from "./IosApi";
import GameBox from "./4399GameBox";

const { ccclass } = cc._decorator;

/**
 * 任务完成弹窗。
 * gameIndex===3 时切换标题素材；关闭时回调 callBack(true) 表示已确认领奖。
 */
@ccclass
export default class taskComplete_panel extends winRootNode {
    callBack: ((reward: any) => void) | null = null;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(args?: { callBack?: (reward: any) => void }, ..._rest: any[]): void {
        const panelNode = this.node.getChildByName("node");
        panelNode.y = cc.view.getVisibleSize().height + 200;
        this.moveShow(this.node.getChildByName("node"), cc.v3(0, 0), null);

        if (args && args.callBack) {
            this.callBack = args.callBack;
        }

        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().showBanner();
        } else if (cc.sys.isNative && cc.sys.os === cc.sys.OS_IOS) {
            IosApi.get().showBanner();
        } else if (window.gamebox) {
            GameBox.get().showBanner();
        }

        if (_duidie_view.gameIndex === 3) {
            panelNode.getChildByName("zi2").active = false;
            panelNode.getChildByName("title2").active = true;
        }
    }

    onClose(reward?: any, ..._rest: any[]): void {
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().hideBanner();
        } else if (cc.sys.isNative && cc.sys.os === cc.sys.OS_IOS) {
            IosApi.get().hideBanner();
        } else if (window.gamebox) {
            GameBox.get().hideBanner();
        }

        this.moveHide(this.node.getChildByName("node"), cc.v3(0, cc.view.getVisibleSize().height + 200), () => {
            _poolNodeMager.putPoolNode(this.node.name, this.node);
            if (this.callBack) {
                this.callBack(reward);
            }
        });
    }

    onClear(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    on_close(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        this.onClose(true);
    }

    on_return(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        this.onClose(false);
        if (cc.sys.isNative || window.kwaigame) {
            platfrom_fun.getInstance().showInterstitalAd();
        }
    }
}
