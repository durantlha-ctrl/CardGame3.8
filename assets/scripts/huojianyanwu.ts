import "./cocos24-compat";
import * as cc from "cc";
import { _poolNodeMager } from "./poolNodeMager";
import winRootNode from "./winRootNode";
import { _audioMager } from "./audioMager";

const { ccclass } = cc._decorator;

/**
 * 火箭起飞烟雾节点。
 * 1.2 秒后回收到池里。
 */
@ccclass
export default class huojianyanwu extends winRootNode {
    index: number = 0;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(...args: any[]): void {
        this.node.y = -95;
        _audioMager.playAudioEff("huojianfase");
        this.node.children[0].getComponent(sp.Skeleton).setAnimation(0, "2", true);

        this.scheduleOnce(() => {
            this.onClose(1);
        }, 1.2);
    }

    onClose(_arg?: any, ...args: any[]): void {
        this.node.stopAllActions();
        _poolNodeMager.putPoolNode(this.node.name, this.node);
    }

    onClear(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onLoad(...args: any[]): void {
    }
}
