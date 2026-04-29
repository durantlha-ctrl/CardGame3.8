import "./cocos24-compat";
import * as cc from "cc";
import { _poolNodeMager } from "./poolNodeMager";
import winRootNode from "./winRootNode";
import { _audioMager } from "./audioMager";

const { ccclass } = cc._decorator;

/**
 * 烟雾骨骼动画节点（一次性）。
 * 播放完毕后回收到池里。
 */
@ccclass
export default class yanwu extends winRootNode {
    index: number = 0;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(args?: { position?: cc.Vec2 | cc.Vec3 }, ..._rest: any[]): void {
        if (args && args.position) {
            this.node.position = args.position as cc.Vec3;
        }
        _audioMager.playAudioEff("yanwu");

        const skel = this.node.children[0].getComponent(sp.Skeleton);
        skel.setAnimation(0, "animation", false);
        skel.setCompleteListener(() => {
            this.onClose(1);
        });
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
