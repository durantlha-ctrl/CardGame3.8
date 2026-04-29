import "./cocos24-compat";
import * as cc from "cc";
const { ccclass, property } = cc._decorator;

import winRootNode from "./winRootNode";
import { KEY } from "./KEY";
import { _audioMager } from "./audioMager";
import { _poolNodeMager } from "./poolNodeMager";
import AndroidApi from "./AndroidApi";
import IosApi from "./IosApi";

@ccclass
export default class duidiexiuxian_panel extends winRootNode {
    callBack: any = null;
    is_btn = false;

    inint() {
    }

    onOpen() {
        this.is_btn = true;

        const panelNode = this.node.getChildByName("node");
        panelNode.y = cc.view.getVisibleSize().height + 200;
        this.moveShow(panelNode, cc.v3(0, 0), () => {
            this.is_btn = false;
        });

        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().showBanner();
        } else if (cc.sys.isNative && cc.sys.os === cc.sys.OS_IOS) {
            IosApi.get().showBanner();
        }
    }

    onClose() {
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().hideBanner();
        } else if (cc.sys.isNative && cc.sys.os === cc.sys.OS_IOS) {
            IosApi.get().hideBanner();
        }

        this.moveHide(this.node.getChildByName("node"), cc.v3(0, cc.view.getVisibleSize().height + 200), () => {
            _poolNodeMager.putPoolNode(this.node.name, this.node);
        });
    }

    onClear() {
    }

    on_close() {
        if (this.is_btn) {
            return;
        }

        this.is_btn = true;
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        this.onClose();
    }

}
