import "./cocos24-compat";
import * as cc from "cc";
import { NumberUtil } from "./NumberUtil";
import { _duidie_view } from "./duidie_view";
import { _gameStateData } from "./gameDataManager";
import winRootNode from "./winRootNode";
import { _poolNodeMager } from "./poolNodeMager";
import { _EventTargetMager } from "./EventTargetMager";
import card from "./card";
import cardUtil from "./cardUtil";

const { ccclass, property } = cc._decorator;

/**
 * 合成进度条节点。
 *
 * 监听 startSchedule/stopSchedule/jindu_suspend/jindu_restart/clearJindu 等事件，
 * 配合 card 主体逻辑进行进度推进；time 倒计时到 0 时调用 callBack 与 card.hecheng_result。
 *
 * 特殊：合成 id "406002" 时是炸弹倒计时，进度条会闪烁，并随机一个时刻提前爆炸。
 */
@ccclass
export default class cardJinDu extends winRootNode {
    hecheng_class: any = null;
    maxTime: any = 0;
    time: any = 0;

    @property(cc.Sprite)
    bar: any = null;
    tween: any = null;
    _vector: any = 0;
    card: any = null;
    callBack: any = null;
    isAction: any = false;
    is_open: any = false;
    baozhaTime: any = 0;

    inint(...args: any[]) {
        throw new Error("Method not implemented.");
    }

    onOpen(e?: any, ...args: any[]) {
        this.is_open = false;
        this.node.active = true;
        this.node.y = 65;

        if (e.hecheng_class) {
            this.hecheng_class = e.hecheng_class;
            this.maxTime = this.hecheng_class.times;
        }
        if (e.maxTime) {
            this.maxTime = e.maxTime;
        }

        this.bar.node.parent.width = this.node.parent.width;
        this.bar.node.width = this.node.parent.width;
        this.node.y = this.node.parent.height / 2 + 10;
        this.bar.fillRange = 0;

        this.time = this.maxTime;
        this._vector = 1 / this.time;
        if (e.time) {
            this.time = e.time;
        }
        this.bar.fillRange = this._vector * (this.maxTime - this.time);

        this.isAction = false;
        this.startSchedule();
        if (_duidie_view.gamePause) {
            this.stopSchedule();
        }

        this.baozhaTime = 0;
        const randomFlag = NumberUtil.randomNum(0, 1);
        this.bar.node.color = cc.color(255, 255, 255);
        this.bar.node.stopAllActions();
        if (this.hecheng_class && this.hecheng_class.id == "406002") {
            if (randomFlag > 0) {
                this.baozhaTime = NumberUtil.randomNum(1, this.maxTime - 1);
            }
            this.bar.node.color = cc.color(255, 0, 0);
            this.bar.node.runAction(cc.repeatForever(cc.blink(0.4, 2)));
        }

        if (e.card) {
            this.card = e.card;
        }
        if (e.callBack) {
            this.callBack = e.callBack;
        }

        if (this.time < 1) {
            this.scheduleOnce(() => {
                if (this.card) {
                    this.card.hecheng_result(true);
                }
                this.onClose(1);
            }, this.time);
        }
    }

    onClose(...args: any[]) {
        this.stopSchedule();
        this.unscheduleAllCallbacks();
        _poolNodeMager.putPoolNode(this.node.name, this.node);
    }

    onClear(...args: any[]) {
        throw new Error("Method not implemented.");
    }

    onLoad(...args: any[]) {
        this.node_on();
    }

    node_on(...args: any[]) {
        _EventTargetMager.on("startSchedule", this.startSchedule, this);
        _EventTargetMager.on("stopSchedule", this.stopSchedule, this);
        _EventTargetMager.on("jindu_suspend", this.jindu_suspend, this);
        _EventTargetMager.on("jindu_restart", this.jindu_restart, this);
        _EventTargetMager.on("closeAll", this.onClose, this);
        _EventTargetMager.on("clearJindu", this.clearJindu, this);
    }

    node_off(...args: any[]) {
        _EventTargetMager.off("startSchedule", this.startSchedule, this);
        _EventTargetMager.off("stopSchedule", this.stopSchedule, this);
        _EventTargetMager.off("jindu_suspend", this.jindu_suspend, this);
        _EventTargetMager.off("jindu_restart", this.jindu_restart, this);
        _EventTargetMager.off("closeAll", this.onClose, this);
        _EventTargetMager.off("clearJindu", this.clearJindu, this);
    }

    clearJindu(e?: any, ...args: any[]) {
        if (e === undefined) {
            e = null;
        }
        if (this.hecheng_class === e) {
            if (this.card) {
                this.card.hecheng_result(false);
            }
            this.onClose(1);
        }
    }

    jindu_suspend(e?: any, ...args: any[]) {
        if (e === undefined) {
            e = null;
        }
        if (this.hecheng_class === e) {
            this.stopSchedule();
        }
    }

    jindu_restart(e?: any, ...args: any[]) {
        if (e === undefined) {
            e = null;
        }
        if (this.hecheng_class === e) {
            this.startSchedule();
        }
    }

    startSchedule(...args: any[]) {
        if (this.isAction == 1 || _gameStateData.is_pause) {
            return;
        }
        this.isAction = true;
        this.tweenAction();
        this.schedule(this.updateTime, 1);
    }

    updateTime(...args: any[]) {
        this.time -= 1;
        this.tweenAction();

        if (this.node && this.node.parent && cc.isValid(this.node.parent) && this.node.parent.getComponent(card)) {
            const cardComp = this.node.parent.getComponent(card);
            const hasGuang = cardComp.guangArray.indexOf(cardComp.card_class.cradId) != -1;
            if (hasGuang && cardComp.guangSize > 220 && cardComp.cardJinDuGuang && this == cardComp.cardJinDuGuang) {
                cardComp.guangSize -= cardComp.guangSpeed;
                if (cardComp.guangSize < 220) {
                    cardComp.guangSize = 220;
                }
                _duidie_view.mask_graphics(cardComp.guangSize, cardComp.node.position, true);
            }
        }

        if (this.time <= 0 && this.is_open == 0) {
            this.is_open = true;
            if (this.card) {
                this.card.hecheng_result(true);
            }
            if (this.callBack) {
                this.callBack();
            }
            this.onClose(1);
        }
    }

    stopSchedule(...args: any[]) {
        this.isAction = false;
        if (this.tween) {
            this.tween.stop();
        }
        this.unschedule(this.updateTime);
    }

    tweenAction(...args: any[]) {
        this.tween = cc.tween(this.bar).by(1, {
            fillRange: this._vector,
        }).start();
    }

    delTime(e?: any, ...args: any[]) {
        this.time += e;
        if (this.time > this.maxTime) {
            this.time = this.maxTime;
        }

        let targetFill = this.bar.fillRange - e * this._vector;
        if (this.node.parent && this.node.parent.getComponent(card)) {
            const cardComp = this.node.parent.getComponent(card);
            if (cardComp.guangArray.indexOf(cardComp.card_class.cradId) != -1) {
                const guangSize = cardUtil.getGuangSize(cardComp.card_class.cradId);
                cardComp.guangSize = guangSize;
                _duidie_view.mask_graphics(cardComp.guangSize, cardComp.node.position, true);
            }
        }
        if (targetFill <= 0) {
            targetFill = 0;
        }
        if (this.tween) {
            this.tween.stop();
        }
        this.tween = cc.tween(this.bar).to(0.1, {
            fillRange: targetFill,
        }).start();
    }

}
