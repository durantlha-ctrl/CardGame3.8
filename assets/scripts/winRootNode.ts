import * as cc from "cc";
const { ccclass, property } = cc._decorator;
import { KEY } from "./KEY";
import { _audioMager } from "./audioMager";
import baseNodeAction from "./baseNodeAction";

@ccclass
export default class winRootNode extends baseNodeAction {
    clickTimer = false;
    isRunningAction = false;

    disableClick() {
        _audioMager.playAudioEff(KEY.audioName.btn);
        this.isRunningAction = true;

        setTimeout(() => {
            this.isRunningAction = false;
        }, 500);
    }

    btnClickFun(event?: any, handlerName?: string) {
        if (this.isRunningAction || this.clickTimer || !handlerName) {
            return;
        }

        this.clickTimer = true;
        setTimeout(() => {
            this.clickTimer = false;
        }, 200);

        const handler = (this as any)[handlerName];
        if (typeof handler === "function") {
            handler.call(this, event);
        }
    }

}
