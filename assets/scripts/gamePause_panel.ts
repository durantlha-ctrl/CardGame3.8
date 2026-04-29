import "./cocos24-compat";
import * as cc from "cc";
import winRootNode from "./winRootNode";
import { KEY } from "./KEY";
import { _audioMager } from "./audioMager";
import { _poolNodeMager } from "./poolNodeMager";
import platfrom_fun from "./platfrom_fun";
import { _EventTargetMager } from "./EventTargetMager";
import AndroidApi from "./AndroidApi";
import IosApi from "./IosApi";
import { _duidie_view } from "./duidie_view";

const { ccclass } = cc._decorator;

/**
 * 游戏暂停面板。
 * - "返回"按钮：插屏广告 + 调用 callBack；
 * - "继续游戏"按钮：直接关闭并恢复游戏。
 */
@ccclass
export default class gamePause_panel extends winRootNode {
    callBack: (() => void) | null = null;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(args?: { callBack?: () => void }, ..._rest: any[]): void {
        this.node.getChildByName("node").y = cc.view.getVisibleSize().height + 200;
        this.moveShow(this.node.getChildByName("node"), cc.v3(0, 0), null);

        if (args && args.callBack) {
            this.callBack = args.callBack;
        }

        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().showBanner();
        } else if (cc.sys.isNative && cc.sys.os === cc.sys.OS_IOS) {
            IosApi.get().showBanner();
        }
    }

    onClose(reason?: number, ..._rest: any[]): void {
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().hideBanner();
        } else if (cc.sys.isNative && cc.sys.os === cc.sys.OS_IOS) {
            IosApi.get().hideBanner();
        }

        this.moveHide(this.node.getChildByName("node"), cc.v3(0, cc.view.getVisibleSize().height + 200), () => {
            _poolNodeMager.putPoolNode(this.node.name, this.node);
            if (reason === 2 && this.callBack) {
                this.callBack();
            }
        });
    }

    onClear(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    on_return(...args: any[]): void {
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().hideBanner();
        }
        if (cc.sys.isNative || window.kwaigame) {
            platfrom_fun.getInstance().showInterstitalAd();
        }

        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        this.onClose(2);
    }

    on_close(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        if (_duidie_view.jiesuan === 0) {
            _EventTargetMager.emit("gamePauseFun", false);
        }
        this.onClose(1);
    }
}
