import "./cocos24-compat";
import * as cc from "cc";
const { ccclass, property } = cc._decorator;
import { _userData, UserDataManger } from "./gameDataManager";
import { KEY } from "./KEY";
import winRootNode from "./winRootNode";
import { _audioMager } from "./audioMager";

interface LantuItemOpenData {
    data?: any;
    parent_com?: any;
    lantuId?: string | number;
    index?: number;
}

@ccclass
export default class lantu_item extends winRootNode {
    data: any = null;
    parent_com: any = null;
    is_open = false;
    lantuId = 0;

    inint() {
    }

    onOpen(openData: LantuItemOpenData = {}) {
        if (openData.data) {
            this.data = openData.data;
        }

        if (openData.parent_com) {
            this.parent_com = openData.parent_com;
        }

        if (openData.lantuId !== undefined) {
            this.lantuId = parseInt(String(openData.lantuId), 10);
        }

        const textNode = this.node.getChildByName("text");
        textNode.zIndex = 1;

        const hasUnlocked = _userData.lantu_data.indexOf(this.lantuId) !== -1;
        const shouldOpen = hasUnlocked || (_userData.lantuOpen && !window.tt);

        if (shouldOpen) {
            this.is_open = true;
            textNode.getComponent(cc.Label).string = this.data.IdeaName;

            if (!hasUnlocked) {
                _userData.lantu_data.push(this.lantuId);
                UserDataManger.preData();
            }
        }

        if (openData.index === 1 && this.parent_com) {
            this.parent_com.update_data(this);
        }
    }

    onClose() {
    }

    onClear() {
    }

    on_btn() {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        this.parent_com.update_data(this);
    }

    show() {
        this.node.getChildByName("text").getComponent(cc.Label).string = this.data.IdeaName;
    }

}
