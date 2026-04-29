// @ts-nocheck
import "./cocos24-compat";
import * as cc from "cc";
const { ccclass, property } = cc._decorator;
import { _gameStateData, _userData, UserDataManger } from "./gameDataManager";
import winRootNode from "./winRootNode";
import { KEY } from "./KEY";
import { _audioMager } from "./audioMager";
import { _poolNodeMager } from "./poolNodeMager";
import platfrom_fun from "./platfrom_fun";
import { _duidie_view } from "./duidie_view";
import AndroidApi from "./AndroidApi";
import getDataFromServer from "./getDataFromServer";
import { _EventTargetMager } from "./EventTargetMager";

@ccclass
export default class rank_panel extends winRootNode {
    @property(cc.Node)
    paihang_item: cc.Node = null;

    @property(cc.Node)
    content: cc.Node = null;

    callBack: any = null;
    userName: any = null;
    userHeadUrl: any = null;
    rankData: any[] = [];
    userRankNum = 0;
    is_btn = false;

    inint() {
    }

    onOpen() {
        this.is_btn = false;

        const panelNode = this.node.getChildByName("node");
        panelNode.y = cc.view.getVisibleSize().height + 200;
        this.moveShow(panelNode, cc.v3(0, 30), null);

        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().showBanner();
        }

        this.initData();
    }

    onClose() {
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().hideBanner();
        }

        this.moveHide(this.node.getChildByName("node"), cc.v3(0, cc.view.getVisibleSize().height + 200), () => {
            if (_duidie_view.jiesuan === 0) {
                _EventTargetMager.emit("gamePauseFun", false);
            }

            _poolNodeMager.putPoolNode(this.node.name, this.node);
        });
    }

    onClear() {
    }

    on_close() {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);

        if (this.is_btn) {
            return;
        }

        this.is_btn = true;
        this.onClose();

        if (cc.sys.isNative || window.kwaigame) {
            platfrom_fun.getInstance().showInterstitalAd();
        }
    }

    on_return() {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        this.updateData();
    }

    initData() {
        this.paihang_item.getChildByName("dayNum_label").getComponent(cc.Label).string = String(_gameStateData.userMaxDayNum);
        this.paihang_item.getChildByName("cardRenNum_label").getComponent(cc.Label).string = String(_gameStateData.userCardRenNum);
        this.paihang_item.getChildByName("ranking_label").getComponent(cc.Label).string = "未上榜";

        if (!window.tt) {
            return;
        }

        if (_duidie_view.rankData.length > 0) {
            this.getRanKData();
            return;
        }

        tt.getSetting({
            success: (res: any) => {
                if (res.authSetting["scope.userInfo"] === false) {
                    this.authorizeAndLoadRank();
                } else {
                    this.loginAndLoadRank();
                }
            },
            fail: () => {
                console.log("getSetting 调用失败");
            },
        });
    }

    updateData() {
        if (window.tt) {
            this.authorizeAndLoadRank(true);
        }
    }

    success_callback(res: any) {
        console.log("登录是成功了吧", res);

        this.setRankVisible(true);
        this.userName = res.userInfo.nickName;
        this.userHeadUrl = res.userInfo.avatarUrl;
        this.paihang_item.getChildByName("userName_label").getComponent(cc.Label).string = this.userName;

        _userData.gameName = this.userName;
        _userData.headIconUrl = this.userHeadUrl;
        UserDataManger.preData();
    }

    getRanKData() {
        getDataFromServer.getUserData(() => {
            this.paihang_item.getChildByName("dayNum_label").getComponent(cc.Label).string = String(_gameStateData.userMaxDayNum);
            this.paihang_item.getChildByName("cardRenNum_label").getComponent(cc.Label).string = String(_gameStateData.userCardRenNum);
        });

        if (_duidie_view.rankData.length <= 0) {
            return;
        }

        this.setRankVisible(true);
        this.paihang_item.getChildByName("userName_label").getComponent(cc.Label).string = _userData.gameName;

        this.rankData = _duidie_view.rankData;
        this.content.destroyAllChildren();

        for (let i = 0; i < this.rankData.length; i++) {
            const rankItem = this.rankData[i];

            if (rankItem.openId === _userData.openId) {
                this.userRankNum = i + 1;
                this.paihang_item.getChildByName("dayNum_label").getComponent(cc.Label).string = String(rankItem.dayNum);
                this.paihang_item.getChildByName("cardRenNum_label").getComponent(cc.Label).string = String(rankItem.cardRenNum);
                this.paihang_item.getChildByName("ranking_label").getComponent(cc.Label).string = String(i + 1);
            }

            _poolNodeMager.getPoolNode(KEY.poolName.paihang_item, this.content, true, {
                data: rankItem,
                index: i + 1,
            });
        }
    }

    private authorizeAndLoadRank(forceRefresh: boolean = false) {
        tt.authorize({
            scope: "scope.userInfo",
            success: () => {
                this.loginAndLoadRank(forceRefresh);
            },
        });
    }

    private loginAndLoadRank(forceRefresh: boolean = false) {
        tt.login({
            success: () => {
                console.log("登录成功");
                tt.getUserInfo({
                    success: (res: any) => {
                        this.success_callback(res);
                        this.loadRankData(forceRefresh);
                    },
                    fail: () => {
                        this.loadRankData(forceRefresh);
                    },
                });
            },
        });
    }

    private loadRankData(forceRefresh: boolean = false) {
        if (!forceRefresh && _duidie_view.rankData.length > 0) {
            this.getRanKData();
            return;
        }

        _duidie_view.getRankData((success: boolean, data: any[]) => {
            if (success && data.length > 0) {
                this.getRanKData();
                return;
            }

            this.showRankError();
        });
    }

    private showRankError() {
        this.setRankVisible(false);
        _poolNodeMager.getPoolNode(KEY.poolName.tipNode, null, true, {
            str: "排行榜数据获取失败,请稍后再试!",
        });
    }

    private setRankVisible(isVisible: boolean) {
        const panelNode = this.node.getChildByName("node");
        panelNode.getChildByName("on_open").active = !isVisible;
        panelNode.getChildByName("rank").active = isVisible;
    }

}
