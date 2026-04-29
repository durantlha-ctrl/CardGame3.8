import * as cc from "cc";
const { ccclass, property } = cc._decorator;
import winRootNode from "./winRootNode";
import { _poolNodeMager } from "./poolNodeMager";

/**
 * 食粮 / 拾灵相关提示面板。
 * 仅提供基础打开/关闭与回收节点能力，业务逻辑通过 prefab 上的事件触发。
 */
@ccclass
export default class shiling_panel extends winRootNode {
    inint(): void {
        throw new Error("Method not implemented.");
    }

    onOpen(): void {}
    onClose(): void {}
    onClear(): void {}

    onBtnClose(): void {
        _poolNodeMager.putPoolNode(this.node.name, this.node);
    }
}
