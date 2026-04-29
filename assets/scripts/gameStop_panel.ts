import "./cocos24-compat";
import * as cc from "cc";
import winRootNode from "./winRootNode";
import { KEY } from "./KEY";
import { _audioMager } from "./audioMager";
import { _poolNodeMager } from "./poolNodeMager";
import platfrom_fun from "./platfrom_fun";
import { _duidie_view } from "./duidie_view";
import { _mainScene } from "./mainScene";
import { commonTool } from "./commonFunction";
import { _EventTargetMager } from "./EventTargetMager";
import AndroidApi from "./AndroidApi";
import IosApi from "./IosApi";

const { ccclass } = cc._decorator;

/**
 * 游戏结束（饿死/天黑/失败）面板。
 *
 * - gameIndex===2 时打开后顺便弹排行榜；
 * - 关闭并 e=0 表示重开本卷；
 * - on_share 走录屏分享；
 * - 末日第 1 天死亡触发 26 号成就。
 */
@ccclass
export default class gameStop_panel extends winRootNode {
    callBack: ((retry: any) => void) | null = null;
    judgeVideo: boolean = false;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(args?: { callBack?: (retry: any) => void }, ..._rest: any[]): void {
        if (_duidie_view.gameIndex === 2) {
            _duidie_view.updateDayData(() => {});
            this.scheduleOnce(() => {
                _poolNodeMager.getPoolNode(KEY.poolName.rank_panel);
            }, 0.1);
        }

        this.judgeVideo = false;
        platfrom_fun.getInstance().stopCreateVideo();
        _EventTargetMager.emit("gamePauseFun", true);

        const panelNode = this.node.getChildByName("node");
        panelNode.y = cc.view.getVisibleSize().height + 200;

        this.scheduleOnce(() => {
            this.moveShow(this.node.getChildByName("node"), cc.v3(0, 0), null);
        }, 0.3);

        if (args && args.callBack) {
            this.callBack = args.callBack;
        }

        if (_duidie_view.dayNum <= 1) {
            _duidie_view.updateChengjiuMap("26");
        }

        panelNode.getChildByName("content").getComponent(cc.Label).string =
            "生存了 " + _duidie_view.dayNum + " 天";

        if (cc.sys.isNative) {
            cc.find("on_share", panelNode).active = false;
            cc.find("on_close", panelNode).x = 0;
        }

        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().showBanner();
        } else if (cc.sys.isNative && cc.sys.os === cc.sys.OS_IOS) {
            IosApi.get().showBanner();
        }
    }

    onClose(retry?: any, ..._rest: any[]): void {
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().hideBanner();
        } else if (cc.sys.isNative && cc.sys.os === cc.sys.OS_IOS) {
            IosApi.get().hideBanner();
        }

        if (cc.sys.isNative || window.kwaigame) {
            platfrom_fun.getInstance().showInterstitalAd();
        }

        this.moveHide(this.node.getChildByName("node"), cc.v3(0, cc.view.getVisibleSize().height + 200), () => {
            if (retry === false) {
                _mainScene.update_ui_active(true);
            }
            if (this.callBack) {
                this.callBack(retry);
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
    }

    on_share(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);

        if (this.judgeVideo) {
            return;
        }
        this.judgeVideo = true;

        platfrom_fun.getInstance().onShareVideo((success: boolean) => {
            this.judgeVideo = false;
            if (success) {
                commonTool.appLog("分享成功！！！");
                console.log("分享陈宫咯");
                _poolNodeMager.getPoolNode(KEY.poolName.tipNode, null, true, {
                    str: "分享成功！",
                });
            } else {
                console.log("分享失败Loi");
                _poolNodeMager.getPoolNode(KEY.poolName.tipNode, null, true, {
                    str: "分享失败！",
                });
            }
        });
    }
}
