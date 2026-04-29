import * as cc from "cc";
import { _poolNodeMager } from "./poolNodeMager";
import { KEY } from "./KEY";
import winRootNode from "./winRootNode";
import { _audioMager } from "./audioMager";
import { _gameStateData } from "./gameDataManager";
import { commonTool } from "./commonFunction";
import { _seletgame_view } from "./seletgame_view";

const { ccclass } = cc._decorator;

/**
 * "选卡"格子节点。
 *
 * - 用于已经选中的卡（带飞行动画到目标位置后回收）；
 * - 也用于待选列表里的可点击格子（content 父节点下有效）。
 */
@ccclass
export default class selectCard extends winRootNode {
    cardId: any = 0;
    paretnCom: any = null;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(args?: { cardId: any; paretnCom: any; pos?: cc.Vec3; targetPos?: cc.Vec3 }, ..._rest: any[]): void {
        this.cardId = args.cardId;
        this.paretnCom = args.paretnCom;

        const cardName = _gameStateData.CardsList[this.cardId].CardName;
        this.node.children[1].getComponent(cc.Label).string = cardName;
        commonTool.updateSprite("card/" + cardName, this.node.children[0], () => {}, _seletgame_view.gameIndex);

        this.node.setScale(1, 1, 1);

        if (args.pos) {
            this.node.position = args.pos;
            cc.tween(this.node)
                .to(0.5, { position: args.targetPos, scale: 0.1 }, { easing: "backOut" } as any)
                .call(() => {
                    this.onClose(1);
                })
                .start();
        }

        this.node.getComponent(cc.Button).interactable = true;
        if (this.node.parent.name !== "content") {
            this.node.getComponent(cc.Button).interactable = false;
        }
    }

    onClose(...args: any[]): void {
        this.node.setScale(1, 1, 1);
        _poolNodeMager.putPoolNode(this.node.name, this.node);
    }

    onClear(...args: any[]): void {
    }

    start(...args: any[]): void {
    }

    on_btn(...args: any[]): void {
        if (this.node.parent.name === "content") {
            _audioMager.playAudioEff(KEY.audioName.btn);
            this.paretnCom.cardBtn(this.cardId, this.node);
        }
    }
}
