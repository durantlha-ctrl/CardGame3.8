import "./cocos24-compat";
import * as cc from "cc";
import winRootNode from "./winRootNode";
import { KEY } from "./KEY";
import { _audioMager } from "./audioMager";
import { _poolNodeMager } from "./poolNodeMager";
import { _userData, UserDataManger } from "./gameDataManager";

const { ccclass } = cc._decorator;

/**
 * 设置面板（音乐 / 音效 / 蓝图开关）。
 *
 * 各个开关的"显示状态"通过 children[0]（关）/ children[1]（开）的 active 切换。
 * 开关后的具体行为通过 _audioMager 与 UserDataManger.preData 持久化。
 */
@ccclass
export default class setup_panel extends winRootNode {
    isbtn: boolean = false;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(...args: any[]): void {
        this.isbtn = false;

        const panelNode = this.node.getChildByName("node");
        panelNode.y = cc.view.getVisibleSize().height + 200;
        this.moveShow(this.node.getChildByName("node"), cc.v3(0, 0), null);

        const bgmShadow = panelNode.getChildByName("bgm_shadow");
        if (_userData.isBgm_Open) {
            bgmShadow.children[0].active = false;
            bgmShadow.children[1].active = true;
            _audioMager.playBGM(KEY.audioName.bgm);
        } else {
            bgmShadow.children[0].active = true;
            bgmShadow.children[1].active = false;
            _audioMager.stopBGM();
        }

        const effectShadow = panelNode.getChildByName("effect_shadow");
        if (_userData.isEffect_Open) {
            effectShadow.children[0].active = false;
            effectShadow.children[1].active = true;
        } else {
            effectShadow.children[0].active = true;
            effectShadow.children[1].active = false;
        }

        const ttPreview = window.tt && this.version() !== "preview";
        if (ttPreview || cc.sys.isNative || window.kwaigame || window.hasOwnProperty("h5api")) {
            panelNode.getChildByName("lantu_shadow").active = false;
        }

        const lantuShadow = panelNode.getChildByName("lantu_shadow");
        if (_userData.lantuOpen) {
            lantuShadow.children[0].active = false;
            lantuShadow.children[1].active = true;
        } else {
            lantuShadow.children[0].active = true;
            lantuShadow.children[1].active = false;
        }
    }

    version(...args: any[]): string {
        return tt.env.VERSION || "preview";
    }

    onClose(...args: any[]): void {
        this.moveHide(this.node.getChildByName("node"), cc.v3(0, cc.view.getVisibleSize().height + 200), () => {
            _poolNodeMager.putPoolNode(this.node.name, this.node);
        });
    }

    onClear(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    bgm_fun(...args: any[]): void {
        const panelNode = this.node.getChildByName("node");
        const bgmShadow = panelNode.getChildByName("bgm_shadow");

        if (_userData.isBgm_Open) {
            bgmShadow.children[0].active = false;
            bgmShadow.children[1].active = true;
            _audioMager.playBGM(KEY.audioName.bgm);
        } else {
            bgmShadow.children[0].active = true;
            bgmShadow.children[1].active = false;
            _audioMager.stopBGM();
        }
    }

    on_bgm(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        _userData.isBgm_Open = !_userData.isBgm_Open;
        UserDataManger.preData();
        this.bgm_fun();
    }

    on_effect(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        _userData.isEffect_Open = !_userData.isEffect_Open;
        UserDataManger.preData();
        this.effect_fun();
    }

    effect_fun(...args: any[]): void {
        const panelNode = this.node.getChildByName("node");
        const effectShadow = panelNode.getChildByName("effect_shadow");

        if (_userData.isEffect_Open) {
            effectShadow.children[0].active = false;
            effectShadow.children[1].active = true;
        } else {
            effectShadow.children[0].active = true;
            effectShadow.children[1].active = false;
        }
    }

    on_lantu(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        _userData.lantuOpen = !_userData.lantuOpen;

        const panelNode = this.node.getChildByName("node");
        const lantuShadow = panelNode.getChildByName("lantu_shadow");

        if (_userData.lantuOpen) {
            lantuShadow.children[0].active = false;
            lantuShadow.children[1].active = true;
        } else {
            lantuShadow.children[0].active = true;
            lantuShadow.children[1].active = false;
            _userData.lantu_data = [];
        }
        console.log("hhhhhhhhhhhhh");
        UserDataManger.preData();
    }

    on_return(...args: any[]): void {
        if (this.isbtn) {
            return;
        }
        this.isbtn = true;
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        this.onClose(1);
    }
}
