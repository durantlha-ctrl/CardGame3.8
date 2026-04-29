import * as cc from "cc";
const { ccclass, property } = cc._decorator;
import AndroidApi from "./AndroidApi";
import winRootNode from "./winRootNode";

/**
 * 公告 / 协议提示面板。
 * 原生平台下会展示协议与用户须知按钮。
 */
@ccclass
export default class notice_panel extends winRootNode {
    inint(): void {
        throw new Error("Method not implemented.");
    }

    onOpen(): void {
        if (cc.sys.isNative) {
            AndroidApi.get().showXieYiAndYongHuBtn(this.node);
        }
    }

    onClose(): void {}

    onClear(): void {
        throw new Error("Method not implemented.");
    }

    onClick(): void {
        this.node.destroy();
    }
}
