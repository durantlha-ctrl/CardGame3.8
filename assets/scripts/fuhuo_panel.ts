import "./cocos24-compat";
import * as cc from "cc";
import winRootNode from "./winRootNode";
import { KEY } from "./KEY";
import { _audioMager } from "./audioMager";
import { _poolNodeMager } from "./poolNodeMager";
import platfrom_fun from "./platfrom_fun";
import { _duidie_view } from "./duidie_view";
import { _EventTargetMager } from "./EventTargetMager";
import AndroidApi from "./AndroidApi";
import IosApi from "./IosApi";
import GameBox from "./4399GameBox";

const { ccclass } = cc._decorator;

/**
 * 单个村民"复活"二次询问弹窗。
 *
 * - 弹出时会先暂停游戏；
 * - 玩家选"复活"会播放激励视频再回调；
 * - 选"放弃"则继续推进，走插屏广告兜底；
 * - h5api 平台下文案改为"有村民挂掉了"。
 */
@ccclass
export default class fuhuo_panel extends winRootNode {
    callBack: ((reason: any) => void) | null = null;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(args?: { callBack?: (reason: any) => void }, ..._rest: any[]): void {
        _EventTargetMager.emit("gamePauseFun", true);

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

        if (window.hasOwnProperty("h5api")) {
            panelNode.getChildByName("title").getComponent(cc.Label).string = "有 村 民 挂 掉 了";
        }
    }

    onClose(reason?: any, ..._rest: any[]): void {
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().hideBanner();
        } else if (cc.sys.isNative && cc.sys.os === cc.sys.OS_IOS) {
            IosApi.get().hideBanner();
        } else if (window.gamebox) {
            GameBox.get().hideBanner();
        }

        this.moveHide(this.node.getChildByName("node"), cc.v3(0, cc.view.getVisibleSize().height + 200), () => {
            if (_duidie_view.jiesuan === 0) {
                _EventTargetMager.emit("gamePauseFun", false);
            }
            if (this.callBack) {
                this.callBack(reason);
            }
            _poolNodeMager.putPoolNode(this.node.name, this.node);
        });
    }

    onClear(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    on_close(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        this.onClose(false);
        if (cc.sys.isNative || window.kwaigame) {
            platfrom_fun.getInstance().showInterstitalAd();
        }
    }

    on_fuhuo(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);

        platfrom_fun.getInstance().showAdVideo(() => {
            platfrom_fun.getInstance().add_reportAnalytics("event_PartReviveVedioCount");
            platfrom_fun.getInstance().add_reportAnalytics("event_TotalVedioCount");
            this.onClose(true);
        });
    }
}
