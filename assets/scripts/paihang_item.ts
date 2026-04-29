import * as cc from "cc";
import { _poolNodeMager } from "./poolNodeMager";
import winRootNode from "./winRootNode";

const { ccclass } = cc._decorator;

/**
 * 排行榜单条数据节点（用户名 / 牌数 / 天数 / 名次）。
 */
@ccclass
export default class paihang_item extends winRootNode {
    data: any = null;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(args?: { data?: any; index?: number }, ..._rest: any[]): void {
        const labelNode = this.node.getChildByName("label");

        if (args && args.data) {
            this.data = args.data;
            labelNode.getChildByName("userName_label").getComponent(cc.Label).string = this.data.userName;
            labelNode.getChildByName("cardRenNum_label").getComponent(cc.Label).string = this.data.cardRenNum;
            labelNode.getChildByName("dayNum_label").getComponent(cc.Label).string = this.data.dayNum;
        }

        if (args && args.index) {
            labelNode.getChildByName("ranking_label").getComponent(cc.Label).string = args.index + "";
        }
    }

    onClose(...args: any[]): void {
        _poolNodeMager.putPoolNode(this.node.name, this.node);
    }

    onClear(...args: any[]): void {
    }

    start(...args: any[]): void {
    }
}
