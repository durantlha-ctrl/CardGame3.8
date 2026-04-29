// @ts-nocheck
import "./cocos24-compat";
import * as cc from "cc";
import { _userData, UserDataManger } from "./gameDataManager";
import { _poolNodeMager } from "./poolNodeMager";
import { _audioMager } from "./audioMager";
import { _winNodeMager } from "./winNodeMager";
import { KEY } from "./KEY";
import winRootNode from "./winRootNode";
import { _mainScene } from "./mainScene";
import AndroidApi from "./AndroidApi";
import platfrom_fun from "./platfrom_fun";
import cardUtil from "./cardUtil";
import selectCard_view from "./selectCard_view";
import GameBox from "./4399GameBox";

const { ccclass, property } = cc._decorator;

export let _seletgame_view: seletgame_view = null;

/**
 * 选择关卡视图。
 *
 * - 列表里点不同的卷轴打开/解锁卷；
 * - on_lao 进入旧存档，on_xin 清空当前存档进入新游戏；
 * - on_selectCard / on_selectCard_hide 控制 selectCard_view 子视图。
 */
@ccclass
export default class seletgame_view extends winRootNode {
    @property({
        type: cc.Node,
        tooltip: "卷轴列表内容节点",
    })
    content: cc.Node = null;
    is_btn: any = false;
    gameIndex: any = 0;

    inint(...args: any[]) {
        throw new Error("Method not implemented.");
    }

    onOpen(...args: any[]) {
        this.is_btn = false;
        this.init_data();

        if (window.kwaigame) {
            this.node.getChildByName("on_return").getComponent(cc.Widget).top = 80;
        }

        if (cc.sys.isNative || window.hasOwnProperty("h5api")) {
            for (let i = 0; i < this.content.childrenCount; i++) {
                const child = this.content.children[i];
                const textLabel = child.getChildByName("text").getComponent(cc.Label);

                if (textLabel.string === "堆叠修仙") {
                    child.active = false;
                }

                const titleLabel = child.getChildByName("title").getComponent(cc.Label);
                if (titleLabel.string === "第六卷") {
                    titleLabel.string = "第五卷";
                }
            }
        }
    }

    onClose(e?: any, ...args: any[]) {
        _winNodeMager.hideWinNode(this.node.name);
        if (e === 1) {
            _mainScene.update_ui_active(true);
        }
    }

    onClear(...args: any[]) {
        throw new Error("Method not implemented.");
    }

    onLoad(...args: any[]) {
        _seletgame_view = this;
    }

    version(...args: any[]) {
        return tt.env.VERSION || "preview";
    }

    start(...args: any[]) {
    }

    init_data(...args: any[]) {
    }

    on_return(...args: any[]) {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        this.onClose(1);

        if (cc.sys.isNative || window.kwaigame) {
            platfrom_fun.getInstance().showInterstitalAd();
        }

        if (cc.sys.isNative && cc.sys.os == cc.sys.OS_ANDROID) {
            AndroidApi.get().showBanner();
        } else if (window.gamebox) {
            GameBox.get().showBanner();
        }
    }

    update_view(...args: any[]) {
    }

    on_btn(e?: any, t?: any, ...args: any[]) {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);

        let index = parseInt(t);
        if (index === 4) {
            _poolNodeMager.getPoolNode(KEY.poolName.duidiexiuxian_panel);
            return;
        }

        console.log("index:a", index);
        if (index === 5) {
            index = 4;
        }
        console.log("index:a2222222", index);

        this.gameIndex = index;
        console.log("index:a33333", index, this.gameIndex);

        for (let i = 0; i < this.content.childrenCount; i++) {
            this.content.children[i].getChildByName("on_laocundang").active = false;
        }

        const btnNodes = this.node.getChildByName("btnNodes");
        btnNodes.getChildByName("xin").active = true;
        e.target.getChildByName("on_laocundang").active = true;

        const canEnter = _userData.levelList.indexOf(index) !== -1 || this.gameIndex >= 0;
        if (canEnter) {
            this.initData();
            this.showbtnNodes(index);
            this.updateSelectCardVisibility();
            return;
        }

        btnNodes.getChildByName("lao").active = false;
        btnNodes.getChildByName("xin").active = false;
        _poolNodeMager.getPoolNode(KEY.poolName.levelOpen_panel, null, true, {
            callBack: (ok: boolean) => {
                if (!ok) {
                    return;
                }
                btnNodes.getChildByName("xin").active = true;
                this.initData();
                this.showbtnNodes(index);
                this.updateSelectCardVisibility();
            },
            gameIndex: this.gameIndex,
        });
    }

    showbtnNodes(e?: any, ...args: any[]) {
        this.node.getChildByName("btnNodes").active = true;
        const laoBtn = this.node.getChildByName("btnNodes").getChildByName("lao");
        laoBtn.active = false;
        if (e >= _userData.gameCun.length || _userData.gameCun[e]) {
            laoBtn.active = true;
        }
    }

    on_lao(...args: any[]) {
        if (this.is_btn == 1) {
            return;
        }

        this.is_btn = true;
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        _winNodeMager.showWinNode(KEY.ViewName.duidie_view, _mainScene.game, true, {
            _duidie_view_class: _userData.gameCun[this.gameIndex],
            gameIndex: this.gameIndex,
        });
        this.onClose(2);
    }

    on_xin(...args: any[]) {
        if (this.is_btn == 1) {
            return;
        }

        this.is_btn = true;
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);

        if (this.gameIndex < _userData.gameCun.length && _userData.gameCun[this.gameIndex]) {
            _userData.gameCun[this.gameIndex] = null;
            UserDataManger.preData();
        }

        _winNodeMager.showWinNode(KEY.ViewName.duidie_view, _mainScene.game, true, {
            _duidie_view_class: null,
            gameIndex: this.gameIndex,
        });
        this.onClose(2);
    }

    on_selectCard(...args: any[]) {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        this.node.getChildByName("selectCard_view").getComponent(selectCard_view).on_show();
    }

    on_selectCard_hide(...args: any[]) {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        this.node.getChildByName("selectCard_view").getComponent(selectCard_view).on_hide();
    }

    initData(...args: any[]) {
        let index = this.gameIndex + 1;
        if (index != 1) {
            if (this.gameIndex >= 2) {
                index = this.gameIndex;
            }
            cardUtil.getDataJson(index + "");
            return;
        }
        cardUtil.getDataJson();
    }

    topBtn(...args: any[]) {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);

        const scrollView = this.content.parent.parent.getComponent(cc.ScrollView);
        scrollView.enabled = false;

        let moveY = -200;
        if (this.content.y + moveY < 305) {
            moveY = -(this.content.y - 305);
        }

        console.log("y等于", moveY);
        this.content.runAction(
            cc.sequence(
                cc.moveBy(0.15, 0, moveY),
                cc.callFunc(() => {
                    scrollView.enabled = true;
                })
            )
        );
    }

    xiaBtn(...args: any[]) {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);

        const scrollView = this.content.parent.parent.getComponent(cc.ScrollView);
        scrollView.enabled = false;

        let moveY = 200;
        if (this.content.y + moveY > this.content.height - 285) {
            moveY = this.content.height - 285 - this.content.y;
        }

        this.content.runAction(
            cc.sequence(
                cc.moveBy(0.15, 0, moveY),
                cc.callFunc(() => {
                    scrollView.enabled = true;
                })
            )
        );
    }

    private updateSelectCardVisibility(): void {
        const selectCardNode = this.node.getChildByName("selectCard");
        const canShowOnTt = !!window.tt && this.version() == "preview";
        selectCardNode.active = canShowOnTt;

        if (cc.sys.isNative || window.kwaigame || window.hasOwnProperty("h5api")) {
            selectCardNode.active = false;
        }
    }

}
