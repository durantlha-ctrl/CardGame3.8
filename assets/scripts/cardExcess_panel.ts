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
 * 卡牌数量超过上限时的提示弹窗。
 *
 * - "出售"：调用 callBack(false) 让上层走出售流程；
 * - "不出售"：看广告免费扩容，2 秒防抖。
 */
@ccclass
export default class cardExcess_panel extends winRootNode {
    callBack: ((extend: boolean) => void) | null = null;
    isbtn: boolean = false;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(args?: { callBack?: (extend: boolean) => void }, ..._rest: any[]): void {
        this.isbtn = false;

        const panelNode = this.node.getChildByName("node");
        const overflow = _duidie_view.cardNum - _duidie_view.maxCardNum;
        panelNode.getChildByName("text").getComponent(cc.RichText).string =
            "<color=#FFFFFF>请出售</c><color=#FF0000> " + overflow + " <color=#FFFFFF>张卡牌</color>";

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
    }

    onClose(...args: any[]): void {
        _poolNodeMager.putPoolNode(this.node.name, this.node);

        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().hideBanner();
        } else if (cc.sys.isNative && cc.sys.os === cc.sys.OS_IOS) {
            IosApi.get().hideBanner();
        } else if (window.gamebox) {
            GameBox.get().hideBanner();
        }
    }

    onClear(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    on_chushou(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);

        if (this.callBack) {
            this.callBack(false);
        }
        this.onClose(1);
    }

    on_buchushou(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);

        if (this.isbtn) {
            return;
        }
        this.isbtn = true;
        this.scheduleOnce(() => {
            this.isbtn = false;
        }, 2);

        platfrom_fun.getInstance().showAdVideo(() => {
            if (this.callBack) {
                this.callBack(true);
            }
            platfrom_fun.getInstance().add_reportAnalytics("event_NotSellCardVedioCount");
            platfrom_fun.getInstance().add_reportAnalytics("event_TotalVedioCount");
            this.onClose(1);
        });
    }
}
