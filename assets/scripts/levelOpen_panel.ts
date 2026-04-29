import "./cocos24-compat";
import * as cc from "cc";
import winRootNode from "./winRootNode";
import { KEY } from "./KEY";
import { _audioMager } from "./audioMager";
import { _poolNodeMager } from "./poolNodeMager";
import { _userData, UserDataManger } from "./gameDataManager";
import platfrom_fun from "./platfrom_fun";
import { commonTool } from "./commonFunction";
import AndroidApi from "./AndroidApi";
import GameBox from "./4399GameBox";

const { ccclass } = cc._decorator;

/**
 * 关卡解锁弹窗。
 * 看激励视频后立即把对应 gameIndex 加进 _userData.levelList。
 */
@ccclass
export default class levelOpen_panel extends winRootNode {
    callBack: ((unlocked: boolean) => void) | null = null;
    gameIndex: number = 0;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(args?: { callBack?: (unlocked: boolean) => void; gameIndex?: number }, ..._rest: any[]): void {
        const panelNode = this.node.getChildByName("node");
        panelNode.y = cc.view.getVisibleSize().height + 200;
        this.moveShow(this.node.getChildByName("node"), cc.v3(0, 0), null);

        if (args && args.callBack) {
            this.callBack = args.callBack;
        }
        if (args && args.gameIndex) {
            this.gameIndex = args.gameIndex;
        }

        commonTool.updateSprite("levelOpenIcon/" + this.gameIndex, panelNode.getChildByName("icon"));

        const description = ["", "第一卷击败恶魔后解锁", "第二卷飞向太空后解锁"][this.gameIndex];
        panelNode.getChildByName("content").getComponent(cc.Label).string = description;

        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().showBanner();
        } else if (window.gamebox) {
            GameBox.get().showBanner();
        }
    }

    onClose(...args: any[]): void {
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().hideBanner();
        } else if (window.gamebox) {
            GameBox.get().hideBanner();
        }

        this.moveHide(this.node.getChildByName("node"), cc.v3(0, cc.view.getVisibleSize().height + 200), () => {
            _poolNodeMager.putPoolNode(this.node.name, this.node);
        });
    }

    onClear(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    on_close(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);

        if (this.callBack) {
            this.callBack(false);
        }
        this.onClose(true);

        if (cc.sys.isNative || window.kwaigame) {
            platfrom_fun.getInstance().showInterstitalAd();
        }
    }

    on_wanhui(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);

        if (this.gameIndex <= 0) {
            return;
        }

        platfrom_fun.getInstance().showAdVideo(() => {
            platfrom_fun.getInstance().add_reportAnalytics("event_TotalVedioCount");
            platfrom_fun.getInstance().add_reportAnalytics("event_JieSuoLevel" + (this.gameIndex + 1) + "VedioCount");

            if (_userData.levelList.indexOf(this.gameIndex) === -1) {
                _userData.levelList.push(this.gameIndex);
                UserDataManger.preData();
            }

            if (this.callBack) {
                this.callBack(true);
            }
            this.onClose(1);
        });
    }
}
