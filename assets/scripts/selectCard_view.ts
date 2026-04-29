// @ts-nocheck
import "./cocos24-compat";
import * as cc from "cc";
import { KEY } from "./KEY";
import winRootNode from "./winRootNode";
import { _audioMager } from "./audioMager";
import { _poolNodeMager } from "./poolNodeMager";
import { _winNodeMager } from "./winNodeMager";
import { _gameStateData } from "./gameDataManager";

const { ccclass } = cc._decorator;

/**
 * 全卡牌列表选卡视图（开局选 5 张牌的页面）。
 *
 * - on_show / on_hide 由父级控制可见性；
 * - cardBtn 把卡飞到右上角并写入 selectCardLists。
 */
@ccclass
export default class selectCard_view extends winRootNode {
    maxCotent: cc.Node = null;
    reselectCard: cc.Node = null;
    reselectCard_content: cc.Node = null;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(...args: any[]): void {
    }

    onClose(...args: any[]): void {
        this.maxCotent.destroyAllChildren();
        this.node.active = false;
    }

    onClear(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onLoad(...args: any[]): void {
    }

    on_show(...args: any[]): void {
        this.initData();
        this.node.active = true;
    }

    on_hide(...args: any[]): void {
        this.maxCotent.destroyAllChildren();
        this.node.active = false;
    }

    show_reselectCard(...args: any[]): void {
        _audioMager.playAudioEff(KEY.audioName.btn);
        _winNodeMager.showWinNode(KEY.ViewName.reselectCard, this.node);
    }

    cardBtn(cardId?: any, source?: cc.Node, ..._rest: any[]): void {
        const worldPos = source.parent.convertToWorldSpaceAR(source.position);
        const localPos = this.node.parent.convertToNodeSpaceAR(worldPos);
        const targetPos = new cc.Vec3(443, 302);

        _gameStateData.selectCardLists.push(cardId);
        _poolNodeMager.getPoolNode(KEY.poolName.selectCard, this.node.parent, true, {
            pos: localPos,
            targetPos,
            cardId,
        });
    }

    initData(...args: any[]): void {
        const cards = _gameStateData.CardsList;
        for (const key in cards) {
            if (Object.prototype.hasOwnProperty.call(cards, key)) {
                _poolNodeMager.getPoolNode(KEY.poolName.selectCard, this.maxCotent, true, {
                    cardId: parseInt(key),
                    paretnCom: this,
                });
            }
        }
    }
}
