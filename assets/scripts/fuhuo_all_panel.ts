import "./cocos24-compat";
import * as cc from "cc";
import winRootNode from "./winRootNode";
import { KEY } from "./KEY";
import { _audioMager } from "./audioMager";
import { _poolNodeMager } from "./poolNodeMager";
import platfrom_fun from "./platfrom_fun";
import { _duidie_view } from "./duidie_view";
import { commonTool } from "./commonFunction";
import { _EventTargetMager } from "./EventTargetMager";
import AndroidApi from "./AndroidApi";
import IosApi from "./IosApi";
import GameBox from "./4399GameBox";

const { ccclass } = cc._decorator;

/**
 * 全员复活弹窗（一天里的所有村民都死了）。
 *
 * - 看激励视频 -> 全员复活；
 * - 不复活 -> 直接打开 gameStop_panel 走结算；
 * - 分享：onShareVideo 成功后 2 秒自动关闭。
 */
@ccclass
export default class fuhuo_all_panel extends winRootNode {
    callBack: ((reason: any) => void) | null = null;
    judgeVideo: boolean = false;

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

        panelNode.getChildByName("title").getComponent(cc.Label).string = "第 " + _duidie_view.dayNum + " 天";

        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().showBanner();
        } else if (cc.sys.isNative && cc.sys.os === cc.sys.OS_IOS) {
            IosApi.get().showBanner();
        } else if (window.gamebox) {
            GameBox.get().showBanner();
        }

        if (window.hasOwnProperty("h5api")) {
            panelNode.getChildByName("zi2").active = false;
            const labelNode = new cc.Node();
            labelNode.y = 10;
            labelNode.parent = panelNode;
            labelNode.color = cc.color(0, 0, 0);

            const label = labelNode.addComponent(cc.Label);
            label.string = "所有人类全部挂掉了";
            label.enableBold = true;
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

        if (cc.sys.isNative || window.kwaigame) {
            platfrom_fun.getInstance().showInterstitalAd();
        }

        if (reason === false || reason === 0) {
            _poolNodeMager.getPoolNode(KEY.poolName.gameStop_panel, null, true, {
                callBack: this.callBack,
            });
        }

        this.moveHide(this.node.getChildByName("node"), cc.v3(0, cc.view.getVisibleSize().height + 200), () => {
            if (_duidie_view.jiesuan === 0) {
                _EventTargetMager.emit("gamePauseFun", false);
            }
            _poolNodeMager.putPoolNode(this.node.name, this.node);
            if ((reason === true || reason === 1) && this.callBack) {
                this.callBack(reason);
            }
        });
    }

    onClear(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    on_close(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        this.onClose(false);
    }

    on_fuhuo_all(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);

        platfrom_fun.getInstance().showAdVideo(() => {
            _duidie_view.is_all_fuhuo += 1;
            platfrom_fun.getInstance().add_reportAnalytics("event_AllReviveVedioCount");
            platfrom_fun.getInstance().add_reportAnalytics("event_TotalVedioCount");
            this.onClose(true);
        });
    }

    on_share(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);

        if (this.judgeVideo) {
            return;
        }

        platfrom_fun.getInstance().onShareVideo((success: boolean) => {
            this.judgeVideo = false;
            if (success) {
                this.judgeVideo = true;
                commonTool.appLog("分享成功！！！");
                this.scheduleOnce(() => {
                    this.onClose(false);
                }, 2);
            } else {
                commonTool.appLog("分享失败！！！");
            }
        });
    }
}
