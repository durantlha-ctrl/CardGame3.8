import "./cocos24-compat";
import * as cc from "cc";
const { ccclass, property } = cc._decorator;
import { _gameStateData, _userData } from "./gameDataManager";
import winRootNode from "./winRootNode";
import { KEY } from "./KEY";
import { _audioMager } from "./audioMager";
import { _poolNodeMager } from "./poolNodeMager";
import platfrom_fun from "./platfrom_fun";
import AndroidApi from "./AndroidApi";
import IosApi from "./IosApi";
import GameBox from "./4399GameBox";

@ccclass
export default class chengjiu_panel extends winRootNode {
    is_btn = false;

    @property(cc.Node)
    content: cc.Node = null;

    inint() {
    }

    onOpen() {
        this.is_btn = false;

        const panelNode = this.node.getChildByName("node");
        panelNode.y = cc.view.getVisibleSize().height + 200;
        this.moveShow(panelNode, cc.v3(0, 0), null);
        this.initData();
        this.showBanner();

        panelNode.getChildByName("jindu").getComponent(cc.Label).string = "完成进度:" + _userData.chengjiuList.length + "/20";
    }

    onClose() {
        this.content.destroyAllChildren();
        this.hideBanner();

        this.moveHide(this.node.getChildByName("node"), cc.v3(0, cc.view.getVisibleSize().height + 200), () => {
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

    initData() {
        for (const key in _gameStateData.Achievement) {
            if (!Object.prototype.hasOwnProperty.call(_gameStateData.Achievement, key)) {
                continue;
            }

            _poolNodeMager.getPoolNode(KEY.poolName.chengjiu_item, this.content, true, {
                key,
            });
        }
    }

    private showBanner() {
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().showBanner();
        } else if (cc.sys.isNative && cc.sys.os === cc.sys.OS_IOS) {
            IosApi.get().showBanner();
        } else if (window.gamebox) {
            GameBox.get().showBanner();
        }
    }

    private hideBanner() {
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().hideBanner();
        } else if (cc.sys.isNative && cc.sys.os === cc.sys.OS_IOS) {
            IosApi.get().hideBanner();
        } else if (window.gamebox) {
            GameBox.get().hideBanner();
        }
    }

}
