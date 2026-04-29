// @ts-nocheck
import "./cocos24-compat";
import * as cc from "cc";
import { cardNameOrId } from "./enum_type";
import { NumberUtil } from "./NumberUtil";
import { _poolNodeMager } from "./poolNodeMager";
import { KEY } from "./KEY";
import { _duidie_view } from "./duidie_view";
import winRootNode from "./winRootNode";
import { _audioMager } from "./audioMager";
import { commonTool } from "./commonFunction";
import { _EventTargetMager } from "./EventTargetMager";
import { _gameStateData, _userData } from "./gameDataManager";
import card from "./card";

const { ccclass, property } = cc._decorator;

export let _game_ui: game_ui = null;

/**
 * 主战斗 UI（饱食/金币/卡数/天数/任务/进度条）。
 * 通过 EventTargetMager 监听 init_uiData / update_datTime 等事件，
 * 在画面上同步刷新；任务系统也由本组件控制 renwu_tips/renwu_lingqu。
 */
@ccclass
export default class game_ui extends winRootNode {
    @property({
            type: cc.Label,
            tooltip: "饱食度ui"
        })
    food_num_label: cc.Label = null;

    @property({
            type: cc.Label,
            tooltip: "金币数ui"
        })
    gold_num_label: cc.Label = null;

    @property({
            type: cc.Label,
            tooltip: "卡牌数ui"
        })
    card_num_label: cc.Label = null;

    @property({
            type: cc.Label,
            tooltip: "游戏天数ui"
        })
    day_num_label: cc.Label = null;

    @property({
            type: cc.Label,
            tooltip: "每天倒计时ui"
        })
    daytime_label: cc.Label = null;

    @property({
            type: cc.Label,
            tooltip: "蓝图配方"
        })
    lantu_peifang: cc.Label = null;

    @property({
            type: cc.Sprite,
            tooltip: "进度条ui"
        })
    jindutiao: cc.Sprite = null;

    @property({
            type: cc.Node,
            tooltip: "卡牌超出上限提示框"
        })
    cardExcess_tips: cc.Node = null;

    @property({
            type: cc.Label,
            tooltip: "任务描述"
        })
    renwu_tips: cc.Label = null;

    @property({
            type: cc.Label,
            tooltip: "任务领取"
        })
    renwu_lingqu: cc.Label = null;

    @property({
            type: cc.Label,
            tooltip: "任务领取"
        })
    select_tips: cc.Label = null;

    jindutiao_vector: any = 0;
    renwu_index: any = 0;
    renwuId: any = null;
    renwu_class: any = null;
    lantuPeifangID: any = 0;
    jinduAction: any = null;
    dealyTime: any = 5;
    liqngqu: any = true;

    inint(...args: any[]) {
        throw new Error("Method not implemented.");
    }

    onOpen(...args: any[]) {
    }

    onClose(...args: any[]) {
        this.node_off();
        this.unscheduleAllCallbacks();
    }

    onClear(...args: any[]) {
        throw new Error("Method not implemented.");
    }

    onLoad(...args: any[]) {
        _game_ui = this;
        this.node_on();
    }

    start(...args: any[]) {
        const luxiangNode = cc.find("luxiang", this.node);
        if (cc.sys.isNative || window.hasOwnProperty("h5api")) {
            luxiangNode.active = false;
        }
        if (_duidie_view.gameIndex < 4) {
            this.renwu_tips.node.color = cc.color(0, 0, 0);
        }
        if (_duidie_view.gameIndex == 4) {
            this.renwu_tips.node.parent.zIndex = 1;
        }
    }

    node_on(...args: any[]) {
        _EventTargetMager.on("update_lantuPeifang", this.update_lantuPeifang, this);
        _EventTargetMager.on("init_uiData", this.init_uiData, this);
        _EventTargetMager.on("update_datTime", this.update_datTime, this);
        _EventTargetMager.on("updateRenWuList", this.updateRenWuList, this);
        _EventTargetMager.on("closeAll", this.onClose, this);
    }

    node_off(...args: any[]) {
        _EventTargetMager.off("update_lantuPeifang", this.update_lantuPeifang, this);
        _EventTargetMager.off("init_uiData", this.init_uiData, this);
        _EventTargetMager.off("update_datTime", this.update_datTime, this);
        _EventTargetMager.off("updateRenWuList", this.updateRenWuList, this);
        _EventTargetMager.off("closeAll", this.onClose, this);
    }

    clear_jindutiao(...args: any[]) {
        this.jindutiao.fillRange = 0
    }

    updateRenWuList(e?: any, ...args: any[]) {
        if (e === undefined) {
            e = null;
        }
        if (this.renwu_index >= _gameStateData.renwuIdArray.length) {
            return;
        }

        this.renwuId = _gameStateData.renwuIdArray[this.renwu_index];
        this.renwu_class = _gameStateData.TaskList.get(this.renwuId);

        if (e) {
            const taskId = "R" + e;
            const task = _gameStateData.TaskList.get(taskId);
            if (task) {
                task.is_result = true;
                _gameStateData.TaskList.set(taskId, task);
            }
            if (taskId == this.renwuId) {
                _audioMager.playAudioEff("tishi");
                this.renwu_lingqu.node.active = true;
            }
            if (e == 134) {
                console.log("最终人物完成!!!!");
            }
        } else if (this.renwu_class.is_result) {
            this.renwu_lingqu.node.active = true;
        }

        if (this.renwu_index >= _gameStateData.renwuIdArray.length) {
            this.renwu_tips.node.parent.active = false;
        }
        if (this.renwu_class.Content == "点击左上角的“一切的开始”购买一个卡包" && cc.sys.isNative && cc.sys.os == cc.sys.OS_IOS) {
            this.renwu_class.Content = "点击左上角的“一切的开始”获得一个卡包";
        }

        this.renwu_tips.string = "任务：" + this.renwu_class.Content;
        this.renwu_lingqu.string = "未完成";
        if (_duidie_view.gameIndex < 4) {
            this.renwu_tips.node.color = cc.color(0, 0, 0);
        }
        this.renwu_lingqu.node.color = cc.color(113, 113, 113);
        if (this.renwu_class.is_result) {
            this.renwu_lingqu.string = "领取";
            this.renwu_lingqu.node.color = cc.color(250, 0, 255);
        }
    }

    init_uiData(...args: any[]) {
        let baseColor = [0, 0, 0];
        if (_duidie_view.gameIndex == 4) {
            baseColor = [255, 255, 255];
        }

        this.gold_num_label.string = _duidie_view.gold_num + "";
        this.card_num_label.string = _duidie_view.cardNum + "/" + _duidie_view.maxCardNum;
        this.day_num_label.string = "第" + _duidie_view.dayNum + "天";
        if (_duidie_view.gameIndex == 4) {
            this.day_num_label.node.color = cc.color(255, 255, 255);
        }
        this.card_num_label.node.parent.getChildByName("day_icon").color = cc.color(baseColor[0], baseColor[1], baseColor[2]);

        this.food_num_label.string = _duidie_view.haveFood_num + "/" + _duidie_view.maxFood_num;
        this.food_num_label.node.color = cc.color(33, 33, 33);
        if (_duidie_view.gameIndex == 4) {
            this.food_num_label.node.color = cc.color(255, 255, 255);
        }
        this.gold_num_label.node.color = cc.color(baseColor[0], baseColor[1], baseColor[2]);
        this.card_num_label.node.parent.getChildByName("gold_icon").color = cc.color(baseColor[0], baseColor[1], baseColor[2]);

        this.food_num_label.node.stopAllActions();
        const foodIcon = this.card_num_label.node.parent.getChildByName("food_icon");
        foodIcon.color = cc.color(baseColor[0], baseColor[1], baseColor[2]);
        foodIcon.stopAllActions();
        if (_duidie_view.haveFood_num < _duidie_view.maxFood_num) {
            this.food_num_label.node.runAction(cc.repeatForever(cc.sequence(cc.tintTo(0.3, 255, 0, 0), cc.tintTo(0.3, baseColor[0], baseColor[1], baseColor[2]))));
            foodIcon.runAction(cc.repeatForever(cc.sequence(cc.tintTo(0.3, 255, 0, 0), cc.tintTo(0.3, baseColor[0], baseColor[1], baseColor[2]))));
        }

        this.card_num_label.node.color = cc.color(33, 33, 33);
        if (_duidie_view.gameIndex == 4) {
            this.card_num_label.node.color = cc.color(255, 255, 255);
        }
        const cardIcon = this.card_num_label.node.parent.getChildByName("card_icon");
        cardIcon.color = cc.color(baseColor[0], baseColor[1], baseColor[2]);
        this.card_num_label.node.stopAllActions();
        cardIcon.stopAllActions();
        if (_duidie_view.cardNum > _duidie_view.maxCardNum) {
            this.card_num_label.node.runAction(cc.repeatForever(cc.sequence(cc.tintTo(0.3, 255, 0, 0), cc.tintTo(0.3, baseColor[0], baseColor[1], baseColor[2]))));
            cardIcon.runAction(cc.repeatForever(cc.sequence(cc.tintTo(0.3, 255, 0, 0), cc.tintTo(0.3, baseColor[0], baseColor[1], baseColor[2]))));
        }

        const timeText = commonTool.formatSeconds(_duidie_view.daySecond);
        this.daytime_label.string = "(" + timeText + ")";
        if (_duidie_view.daySecond < 30) {
            this.daytime_label.node.color = cc.color(255, 0, 0);
        } else {
            this.daytime_label.node.color = cc.color(33, 33, 33);
            if (_duidie_view.gameIndex == 4) {
                this.daytime_label.node.color = cc.color(255, 255, 255);
            }
        }
        this.jindutiao.fillRange = 10 * this.jindutiao_vector * (_gameStateData.daySecond - _duidie_view.daySecond);
        this.updateRenWuList();
    }

    update_datTime(e?: any, ...args: any[]) {
        if (e === undefined) {
            e = 0;
        }
        this.jinduAction = cc.tween(this.jindutiao).by(0.1, {
            fillRange: this.jindutiao_vector,
        }).call(() => {
            _duidie_view.time -= 1;
            if (_duidie_view.time % 10 == 0) {
                _duidie_view.daySecond -= 1;
                const daytimeText = commonTool.formatSeconds(_duidie_view.daySecond);
                this.daytime_label.string = "(" + daytimeText + ")";
                if (_duidie_view.daySecond < 30) {
                    this.daytime_label.node.color = cc.color(255, 0, 0);
                } else {
                    this.daytime_label.node.color = cc.color(0, 0, 0);
                    if (_duidie_view.gameIndex == 4) {
                        this.daytime_label.node.color = cc.color(255, 255, 255);
                    }
                }

                for (let i = 0; i < _duidie_view.card_parent.children.length; i++) {
                    const cardComp = _duidie_view.card_parent.children[i].getComponent(card);
                    if (cardComp.dumoguTime > 0) {
                        cardComp.dumoguTime -= 1;
                    }
                }

                if (_duidie_view.gameIndex == 4) {
                    _duidie_view.node.getChildByName("huohjiantip4").active = false;
                    if (_duidie_view.dayNum == 1) {
                        _duidie_view.node.getChildByName("huohjiantip4").active = true;
                        _duidie_view.node.getChildByName("huohjiantip4").children[1].getComponent(cc.RichText).string =
                            "<color=#FFFFFF >距离黑夜还有:< /c><color=#FF0000>" + _duidie_view.daySecond + "<color=#FFFFFF>秒</color >";
                    }
                }
            }

            if (_duidie_view.time % (10 * this.dealyTime) == 0 && _duidie_view.gameIndex == 3 && !_gameStateData.is_pause) {
                if (_duidie_view.piaoLiuArray.indexOf(cardNameOrId.漂流瓶) != -1) {
                    let canKeepBottle = true;
                    for (let i = 0; i < _gameStateData.lantuCardList.length; i++) {
                        if (_userData.lantu_data.indexOf(_gameStateData.lantuCardList[i]) == -1) {
                            canKeepBottle = false;
                        }
                    }
                    if (canKeepBottle) {
                        const bottleIndex = _duidie_view.piaoLiuArray.indexOf(cardNameOrId.漂流瓶);
                        _duidie_view.piaoLiuArray.splice(bottleIndex, 1);
                    }
                }
                const cardId = NumberUtil.getRandomArrayElements(_duidie_view.piaoLiuArray, 1)[0];
                _duidie_view.add_card(cardId, cc.v3(0, 0), null);
                this.dealyTime = NumberUtil.randomNum(10, 30);
            }

            if (_duidie_view.time <= 0) {
                _duidie_view.stopSchedule();
                _duidie_view.day_jiesuan();
                return;
            }
            this.update_datTime();
        }).start();
    }

    update_lantuPeifang(e?: any, t?: any, a?: any, ...args: any[]) {
        this.lantu_peifang.node.active = e;
        this.lantu_peifang.string = t;
        this.lantuPeifangID = a;
        this.lantu_peifang.node.color = cc.color(0, 0, 0);
        if (_duidie_view.gameIndex == 4) {
            this.lantu_peifang.node.color = cc.color(255, 255, 255);
        }
    }

    on_lantu(e?: any, ...args: any[]) {
        if (e === undefined) {
            e = null;
        }
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        if (this.jinduAction) {
            this.jinduAction.stop();
        }
        _EventTargetMager.emit("gamePauseFun", true);
        _poolNodeMager.getPoolNode(KEY.poolName.lantu_panel);
        _EventTargetMager.emit("updateRenWuList", 118);
    }

    on_rank(e?: any, ...args: any[]) {
        if (e === undefined) {
            e = null;
        }
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        if (window.tt) {
            if (this.jinduAction) {
                this.jinduAction.stop();
            }
            _EventTargetMager.emit("gamePauseFun", true);
            _poolNodeMager.getPoolNode(KEY.poolName.rank_panel);
            return;
        }
        _poolNodeMager.getPoolNode(KEY.poolName.tipNode, undefined, true, {
            str: "暂不支持!",
        });
    }

    on_suspend(...args: any[]) {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        _EventTargetMager.emit("gamePauseFun", true);
        if (this.jinduAction) {
            this.jinduAction.stop();
        }
        _poolNodeMager.getPoolNode(KEY.poolName.gamePause_panel, null, true, {
            callBack: () => {
                this.onClose(1);
            },
        });
    }

    showCardExcess_tipsTpis(e?: any, ...args: any[]) {
        const tips = "<color=#FFFFFF>还要出售 </c><color=#FFE600>" + (_duidie_view.cardNum - _duidie_view.maxCardNum) + " <color=#FFFFFF> 张卡牌才能继续游戏</color>";
        const textNode = this.cardExcess_tips.getChildByName("text");
        textNode.getComponent(cc.RichText).string = tips;
        let opacity = 255;
        if (!e) {
            opacity = 0;
        }
        textNode.active = e;
        this.cardExcess_tips.active = true;
        this.cardExcess_tips.opacity = opacity;
    }

    on_lingqu(...args: any[]) {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        if (this.renwu_class.is_result == 0 || !this.liqngqu) {
            return;
        }
        this.liqngqu = false;
        this.renwu_lingqu.node.active = false;
        _duidie_view.add_card(cardNameOrId.金币, cc.v3(0, 230), NumberUtil.randomNum(6, 8));
        this.liqngqu = true;
        this.renwu_index += 1;
        if (this.renwu_index >= _gameStateData.renwuIdArray.length) {
            this.renwu_lingqu.node.parent.active = false;
            return;
        }
        this.updateRenWuList();
    }

    select_ui(e?: any, t?: any, a?: any, ...args: any[]) {
        if (a === undefined) {
            a = null;
        }
        if (a) {
            this.select_tips.string = a;
            this.select_tips.node.runAction(cc.fadeOut(3));
            return;
        }
        this.select_tips.node.stopAllActions();
        this.select_tips.node.opacity = 255;

        const selectedMap = new Map<string, number>();
        for (let i = 0; i < e.cards.length; i++) {
            if (!e.cards[i]) {
                continue;
            }
            const cardName = e.cards[i].card_class.CardName;
            const count = selectedMap.get(cardName) || 0;
            selectedMap.set(cardName, count + 1);
        }

        let tips = "[已选择]\n";
        selectedMap.forEach((count, name) => {
            tips += name + "x" + count;
        });
        this.select_tips.string = tips;
        this.select_tips.node.active = t;
        this.select_tips.node.parent.active = t;
    }

    update(...args: any[]) {
    }

}
