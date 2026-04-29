import * as cc from "cc";
import { KEY } from "./KEY";
import winRootNode from "./winRootNode";
import { _poolNodeMager } from "./poolNodeMager";
import { _winNodeMager } from "./winNodeMager";
import { _gameStateData } from "./gameDataManager";

const { ccclass } = cc._decorator;

/**
 * 重新选卡面板。
 * 把 selectCardLists 里的卡 ID 渲染成一组 selectCard 子节点。
 */
@ccclass
export default class reselectCard extends winRootNode {
    content: cc.Node = null;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(...args: any[]): void {
    }

    onClose(...args: any[]): void {
        _winNodeMager.hideWinNode(this.node.name);
    }

    onClear(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onLoad(...args: any[]): void {
        this.initData();
    }

    initData(...args: any[]): void {
        for (let i = 0; i < _gameStateData.selectCardLists.length; i++) {
            const cardId = _gameStateData.selectCardLists[i];
            _poolNodeMager.getPoolNode(KEY.poolName.selectCard, this.content, true, {
                cardId,
                paretnCom: this,
            });
        }
    }
}
