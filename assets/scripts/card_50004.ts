// @ts-nocheck
import * as cc from "cc";
import { card_type, cardNameOrId } from "./enum_type";
import card from "./card";
import { _duidie_view } from "./duidie_view";
import cardUtil from "./cardUtil";
import { NumberUtil } from "./NumberUtil";
import { _EventTargetMager } from "./EventTargetMager";
import { _gameStateData } from "./gameDataManager";

const { ccclass } = cc._decorator;

/**
 * 怪物卡（id 50004）的扩展逻辑：会主动跳到目标位置进行战斗。
 */
@ccclass
export default class card_50004 extends card {
    is_jump: any = true;
    jump_time: any = 0;
    result_tme: any = 0;
    jump_max_time: any = 5;
    result_max_time: any = 30;
    moveTarget: any = null;
    moveDis: any = 70;
    attkDealyTime: any = 0;
    attk: any = 0;

    touch_start(...args: any[]) {
        this.stop_Time();
    }

    touch_end(...args: any[]) {
        this.is_jump = true;
        if (this.cards[0].card_class.cradId == cardNameOrId.动物围栏) {
            this.is_jump = false;
        }
        this.start_Time();
    }

    startHeCheng(...args: any[]) {
        this.is_jump = false;
    }

    cardHeChengResult(...args: any[]) {
        this.is_jump = true;
    }

    startBattle(...args: any[]) {
        this.is_jump = false;
        this.is_battle = true;
        _EventTargetMager.emit("clear_cardItem", this.id);
        this.node.getChildByName("zhandouIcon").active = true;
    }

    stopBattle(...args: any[]) {
        this.stopAttack();
        this.is_jump = true;
        this.is_battle = false;
        if (this.battleTarget.length > 0) {
            _EventTargetMager.emit("updateBatter", this.batterId, this, true);
            this.battleTarget = [];
        }
        this.node.getChildByName("zhandouIcon").active = false;
    }

    start(...args: any[]) {
        this.start_Time();
        this.findMoveTarget();
        this.moveDis = NumberUtil.randomNum(70, 100);
        this.moveDis = NumberUtil.randomNum(70, 100);
        this.on();
    }

    on(...args: any[]) {
        this.scheduleOnce(() => {
            this.updateGuangCount();
        }, 1);
        _EventTargetMager.on("updateMoveTarget", this.findMoveTarget, this);
        _EventTargetMager.on("updateGuangCount", this.updateGuangCount, this);
    }

    off(...args: any[]) {
        _EventTargetMager.off("updateMoveTarget", this.findMoveTarget, this);
        _EventTargetMager.off("updateGuangCount", this.updateGuangCount, this);
    }

    updateGuangCount(...args: any[]) {
        if (this.card_class.Type == card_type.lantu) {
            return;
        }

        let guangCount = 0;
        for (let i = 0; i < _duidie_view.card_parent.children.length; i++) {
            const cardComp = _duidie_view.card_parent.children[i].getComponent(card as any) as any;
            const isDeadDetector = cardComp.card_class.cradId == cardNameOrId.探照者 && cardComp.is_siwang == 1;
            const inGuang = _duidie_view.guangArray.indexOf(cardComp.card_class.cradId) != -1;
            if (!isDeadDetector && inGuang) {
                guangCount += 1;
            }
        }

        if (guangCount == 0) {
            console.log("狂暴啦卧槽");
            this.jump_max_time = 2;
            this.attkDealyTime = this.card_class.AttackCd;
            this.attk = this.card_class.Attack;
            this.card_class.AttackCd /= 2;
            this.card_class.Attack *= 2;
            return;
        }

        console.log("哎呦狂暴取消");
        this.jump_max_time = 5;
        if (this.attk > 0) {
            this.card_class.Attack = this.attk;
        }
        if (this.attkDealyTime > 0) {
            this.card_class.AttackCd = this.attkDealyTime;
        }
    }

    findMoveTarget(...args: any[]) {
        if (this.card_class.Type == card_type.lantu) {
            return;
        }

        const targets: cc.Node[] = [];
        for (let i = 0; i < this.node.parent.children.length; i++) {
            const child = this.node.parent.children[i];
            if (!child || !child.active) {
                continue;
            }
            const childCard = child.getComponent(card);
            if (childCard.card_class.Type == card_type.renlei && childCard.is_siwang == 0) {
                targets.push(child);
            }
        }

        const currentPos = this.node.position;
        let minDistance = 9999;
        let nearest: card = null;
        for (let i = 0; i < targets.length; i++) {
            const targetNode = targets[i];
            const distance = cc.Vec3.subtract(new cc.Vec3(), targetNode.position, currentPos).length();
            if (distance < minDistance) {
                minDistance = distance;
                nearest = targetNode.getComponent(card as any) as any;
            }
        }
        if (nearest) {
            this.moveTarget = nearest;
        }
    }

    start_Time(...args: any[]) {
        this.schedule(this.update_Time, 1);
    }

    update_Time(...args: any[]) {
        if (this.card_class.Type == card_type.lantu) {
            this.stop_Time();
            return;
        }

        this.is_enable = true;
        if (_duidie_view.jiesuan == 1) {
            return;
        }

        this.jump_time += 1;
        this.result_tme += 1;
        if (this.jump_time > this.jump_max_time) {
            this.jump_time = 0;
        }
        if (this.jump_time == this.jump_max_time) {
            this.jump_time = 0;
            if (this.is_jump && !_gameStateData.is_pause && this.is_battle == 0) {
                cardUtil.move(this, function() {});
            }
        }
    }

    stop_Time(...args: any[]) {
        this.unschedule(this.update_Time);
    }

}
