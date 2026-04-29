import * as cc from "cc";
import card from "./card";
import { _EventTargetMager } from "./EventTargetMager";

const { ccclass } = cc._decorator;

/**
 * 卡牌基类的"占位"子类。
 *
 * 这里只是把基类 card 的几个生命周期/事件回调"覆盖"为业务实现，
 * 实际逻辑围绕进入/退出战斗时切换状态、广播事件给堆叠层。
 */
@ccclass
export default class kapai extends card {
    touch_start(...args: any[]): void {
    }

    touch_end(...args: any[]): void {
    }

    startHeCheng(...args: any[]): void {
    }

    cardHeChengResult(...args: any[]): void {
    }

    /** 进入战斗：切换状态、显示战斗图标、广播事件。 */
    startBattle(...args: any[]): void {
        this.is_battle = true;
        this.is_duidie = false;
        this.node.getChildByName("zhandouIcon").active = true;
        _EventTargetMager.emit("clear_cardItem", this.id);

        if (this.cards.length > 1) {
            this.cards.splice(this.card_index, 1);
            for (let i = 0; i < this.cards.length; i++) {
                this.cards[i].updateCard(this.cards.slice(), i);
            }
            this.updateCard([this], 0);
        }
    }

    /** 退出战斗：停止攻击、复位、广播事件。 */
    stopBattle(...args: any[]): void {
        this.stopAttack();
        this.is_battle = false;
        this.is_duidie = true;

        if (this.battleTarget.length > 0) {
            _EventTargetMager.emit("updateBatter", this.batterId, this, true);
            this.battleTarget = [];
        }

        if (this.node && this.node.active) {
            this.node.getChildByName("zhandouIcon").active = false;
        }
    }

    start(...args: any[]): void {
    }
}
