// @ts-nocheck
import "./cocos24-compat";
import * as cc from "cc";
import {
    _duidie_view_class,
    card_attr_class,
    cardItem_class,
    hechengList_class,
    hecheng_class,
    renwu_class,
} from "./classManger";
import { _game_ui } from "./game_ui";
import { _gameStateData, _userData, UserDataManger } from "./gameDataManager";
import { _poolNodeMager } from "./poolNodeMager";
import { _audioMager } from "./audioMager";
import { _winNodeMager } from "./winNodeMager";
import { commonTool } from "./commonFunction";
import { KEY } from "./KEY";
import winRootNode from "./winRootNode";
import { NumberUtil } from "./NumberUtil";
import { _mainScene } from "./mainScene";
import { _EventTargetMager } from "./EventTargetMager";
import { card_type, cardNameOrId } from "./enum_type";
import cardUtil from "./cardUtil";
import platfrom_fun from "./platfrom_fun";
import card from "./card";
import AndroidApi from "./AndroidApi";
import getDataFromServer from "./getDataFromServer";
import shop from "./shop";

const { ccclass, property } = cc._decorator;


// 单天总秒数（与原 JS 中字面量 120 含义一致）
const E = 120;

export let _duidie_view: any = null;

@ccclass
export default class duidie_view extends winRootNode {
    @property({ type: cc.Node, tooltip: "卡牌父节点" })
    card_parent: cc.Node = null;
    @property({ type: cc.Node, tooltip: "卡牌特效父节点" })
    card_effect: cc.Node = null;
    @property({ type: cc.Node, tooltip: "商店父节点" })
    shop_parent: cc.Node = null;
    @property({ type: cc.Node, tooltip: "主背景节点" })
    bg: cc.Node = null;
    @property({ type: cc.Node, tooltip: "相机节点" })
    camera: cc.Node = null;
    @property({ type: cc.Node, tooltip: "遮罩节点" })
    mask: cc.Node = null;
    @property({ type: cc.ScrollView, tooltip: "滚动组件" })
    ScrollView: cc.ScrollView = null;
    @property({ type: cc.Node, tooltip: "滚动内容节点" })
    content: cc.Node = null;
    @property({ type: cc.Node, tooltip: "背景2节点" })
    bg2: cc.Node = null;
    @property({ type: cc.Node, tooltip: "背景3节点" })
    bg3: cc.Node = null;
    @property({ type: cc.Mask, tooltip: "迷雾遮罩组件" })
    mask2: any = null;
    cradId: any = 10001;
    id: any = 0;
    is_all_fuhuo: any = 0;
    dayNum: any = 1;
    daySecond: any = 120;
    time: any = 120;
    gold_num: any = 0;
    maxFood_num: any = 0;
    haveFood_num: any = 0;
    maxCardNum: any = 20;
    cardNum: any = 0;
    gamePause: any = false;
    cunminOpen: any = false;
    cardItemNum: any = 0;
    is_openJinBei: any = false;
    battleId: any = 0;
    rukou_index: any = 1;
    jiesuan: any = false;
    renEatFoodIndex: any = 0;
    renNodes: any = [];
    is_chushou: any = false;
    fun: any = null;
    is_btn: any = false;
    cardList: any = [];
    cardItemList: any = [];
    TaskList: any = new Map();
    gameIndex: any = 0;
    renwu_index: any = 0;
    renwuId: any = null;
    renwu_class: any = null;
    chengjiuMap: any = null;
    baozhaCardList: any = new Map();
    baozhaCardItemList: any = new Map();
    is_wanhui: any = false;
    game_over: any = false;
    siwang_num: any = 0;
    maxRennum: any = 0;
    Rennum: any = 0;
    rankData: any = [];
    xiaoDaoIndex: any = 0;
    levelGameTime: any = 0;
    touch_id: any = 0;
    startGame: any = false;
    piaoliuNum: any = 0;
    guangArray: any = [cardNameOrId.探照者, cardNameOrId.萤火虫群, cardNameOrId.萤火虫灯, cardNameOrId.灯泡, cardNameOrId.无限灯塔, cardNameOrId.燃油灯, cardNameOrId.火把, cardNameOrId.篝火, cardNameOrId.火坑];
    piaoLiuArray: any = [cardNameOrId.海洋垃圾, cardNameOrId.漂流木, cardNameOrId.漂流瓶, cardNameOrId.木桶, cardNameOrId.漂浮海藻, cardNameOrId.小岛];
    kaichuan: any = false;
    guaiwuNum: any = 0;
    timeOpen: any = false;
    _finish: any = false;
    tempDrawPoints: any = [];
    maskOpen: any = false;
    calcDebugger: any = false;
    polygonPointsList: any = [];

    inint(...args: any[]) {
        throw new Error("Method not implemented.")
    }

    onOpen(e?: any, ...args: any[]) {
        const openData = e || {};
        this.reset();
        this.ScrollView.enabled = false;
        _gameStateData.is_pause = false;
        this.game_over = false;
        this.gamePause = false;
        _duidie_view = this;

        platfrom_fun.getInstance().stopCreateVideo();
        platfrom_fun.getInstance().startCreateVideo();
        this.scheduleOnce(() => {
            platfrom_fun.getInstance().stopCreateVideo();
        }, 20);

        if (openData.gameIndex || openData.gameIndex === 0) {
            this.gameIndex = openData.gameIndex;
        }

        this.init_data(openData._duidie_view_class);
        this.chengjiuMap = new Map();
        cardUtil.parent = this.card_parent;

        if (openData.gameIndex || openData.gameIndex === 0) {
            this.gameIndex = openData.gameIndex;
            if (this.gameIndex === 2) {
                _game_ui.renwu_tips.node.parent.active = false;
                this.getRankData();
            }

            this.bg2.active = false;
            this.bg.active = true;
            const cardItemNode = this.node.getChildByName("cardItem");
            cardItemNode.children[0].getComponent(shop).updateSprite();
            this.card_parent.y = -60;

            if (this.gameIndex >= 3) {
                if (this.gameIndex === 3) {
                    _audioMager.stopBGM();
                    _audioMager.playBGM("bgm3");
                    this.bg2.active = true;
                    this.bg2.getComponent(cc.UITransform).setContentSize(
                        1.5 * cc.view.getVisibleSize().width,
                        2 * cc.view.getVisibleSize().height
                    );
                } else {
                    this.bg3.active = true;
                    this.bg3.getComponent(cc.UITransform).setContentSize(
                        1.5 * cc.view.getVisibleSize().width,
                        2 * cc.view.getVisibleSize().height
                    );
                }

                this.ScrollView.enabled = true;
                this.bg.active = false;
                this.content.getComponent(cc.Widget).enabled = false;
                this.card_parent.getComponent(cc.Widget).enabled = false;
                this.card_effect.getComponent(cc.Widget).enabled = false;
                this.content.getComponent(cc.UITransform).setContentSize(
                    1.5 * cc.view.getVisibleSize().width,
                    2 * cc.view.getVisibleSize().height
                );
                this.card_parent.y = 0;
                this.card_parent.getComponent(cc.UITransform).setContentSize(
                    1.5 * cc.view.getVisibleSize().width,
                    2 * cc.view.getVisibleSize().height
                );
                this.card_effect.y = 0;
                this.card_effect.getComponent(cc.UITransform).setContentSize(
                    1.5 * cc.view.getVisibleSize().width,
                    2 * cc.view.getVisibleSize().height
                );
                for (let i = 1; i < this.shop_parent.childrenCount; i++) {
                    this.shop_parent.children[i].active = false;
                }
                cardItemNode.children[0].getComponent(shop).updateSprite("chushoukapian3");
            } else {
                this.piaoLiuArray = [];
            }

            this.mask2.node.active = false;
            if (this.gameIndex === 4) {
                _audioMager.stopBGM();
                _audioMager.playBGM("bgm4");
                if (!window.tt || (window.tt && !tt.env.VERSION)) {
                    this.mask2.node.active = true;
                }
                if (this.dayNum >= 2) {
                    this.mask2.node.active = true;
                }
                _game_ui.renwu_lingqu.node.parent.y = 270;
            }

            const shouldShowLevelTip =
                !openData._duidie_view_class &&
                (this.gameIndex === 2 || this.gameIndex === 3 || this.gameIndex === 4);
            if (shouldShowLevelTip) {
                this.shop_parent.active = false;
                _game_ui.node.active = false;
                _game_ui.renwu_tips.node.parent.active = false;

                let tipTime = window.tt ? 10 : 1;
                const tipNode = this.node.getChildByName(`tip${this.gameIndex}`);
                tipNode.active = true;

                if (this.gameIndex === 3) {
                    tipNode
                        .getChildByName("shouzhi")
                        .runAction(cc.repeatForever(cc.sequence(cc.moveBy(1, 200, 0), cc.moveBy(1, -200, 0))));
                }

                this.schedule(() => {
                    tipTime -= 1;
                    tipNode.getChildByName("time").getComponent(cc.Label).string = `(${tipTime}秒)`;
                    if (tipTime === 0) {
                        this.add_cardItem(8, cc.v3(0, 0));
                        _game_ui.node.active = true;
                        this.shop_parent.active = true;
                        tipNode.active = false;
                        _game_ui.renwu_tips.node.parent.active = true;
                        if (this.gameIndex >= 3) {
                            cardItemNode.children[0].getComponent(shop).updateSprite("chushoukapian3");
                        }
                    }
                }, 1, tipTime);
            }

            if (window.tt) {
                platfrom_fun
                    .getInstance()
                    .add_reportAnalytics(`event_Level${this.gameIndex + 1}StartCount`);
            }
            if (_duidie_view.gameIndex === 2) {
                _game_ui.node.getChildByName("right").getChildByName("on_rank").active = true;
            }
        }

        if (cc.sys.isNative && AndroidApi.get().sendJavaGetChannel() === "233") {
            this.schedule(() => {
                platfrom_fun.getInstance().showInterstitalAd(true);
            }, AndroidApi.get().gameChaPingInterval_233);
        }
        this.start_gameTiming();
    }

    onClose(e?: any, ...args: any[]) {
        this.game_over = true;
        if (this.gameIndex >= 3) {
            _audioMager.stopAllAudioEff("huadonshuihua");
            _audioMager.stopBGM();
            _audioMager.playBGM(KEY.audioName.bgm);
        }
        this.stop_gameTiming();
        if (this.cardNum > 0) {
            this.preData();
        }
        if (e === "清空") {
            _userData.gameCun[this.gameIndex] = null;
            UserDataManger.preData();
        }
        _game_ui.onClose(1);
        this.node_off();
        this.unscheduleAllCallbacks();
        _gameStateData.selectCardLists = [];
        _winNodeMager.hideWinNode(this.node.name);
        _mainScene.update_ui_active(true);
    }

    onClear(...args: any[]) {
        throw new Error("Method not implemented.")
    }

    touchScrollView(...args: any[]) {
        this.bg2.position = this.content.position,
                this.bg3.position = this.content.position
    }

    start_gameTiming(...args: any[]) {
        this.levelGameTime = 0,
                this.schedule(this.gameTiming, 1)
    }

    gameTiming(...args: any[]) {
        this.levelGameTime += 1
    }

    stop_gameTiming(...args: any[]) {
        this.unschedule(this.gameTiming),
                window.tt && platfrom_fun.getInstance().add_reportAnalytics("event_Level" + (this.gameIndex + 1) + "Time", "time", this.levelGameTime)
    }

    updateChengjiuMap(e?: any, ...args: any[]) {
        var t = 1;
                this.chengjiuMap && this.chengjiuMap.size > 0 && this.chengjiuMap.has(e) && (t = this.chengjiuMap.get(e) + 1),
                this.chengjiuMap.set(e, t);
                var a = 1;
                switch (e) {
                    case "1":
                    case "2":
                    case "3":
                    case "4":
                    case "5":
                    case "6":
                    case "7":
                    case "8":
                    case "9":
                    case "11":
                    case "12":
                    case "13":
                    case "14":
                    case "17":
                    case "24":
                    case "27":
                        a = 100;
                    break;
                    case "10":
                        a = 1e4;
                    break;
                    case "15":
                    case "26":
                        a = 1;
                    break;
                    case "16":
                    case "20":
                    case "23":
                        a = 20;
                    break;
                    case "18":
                    case "25":
                        a = 50;
                    break;
                    case "19":
                        a = 30;
                    break;
                    case "21":
                    case "22":
                    case "28":
                    case "29":
                        a = 10;
                }
                if (t >= a && -1 == _userData.chengjiuList.indexOf(e)) {
                    _userData.chengjiuList.push(e);
                    var o = _gameStateData.Achievement[e].Title;
                    o = o.substring(3),
                    _poolNodeMager.getPoolNode(KEY.poolName.tipNode3, null, true, {
                        str: o
                    })
                }
                UserDataManger.preData()
    }

    onLoad(...args: any[]) {
        _duidie_view = this,
                this.node_on()
    }

    node_on(...args: any[]) {
        _EventTargetMager.on("add_cardItem", this.add_cardItem, this);
        _EventTargetMager.on("add_card", this.add_card, this);
        _EventTargetMager.on("del_card", this.del_cardCount, this);
        _EventTargetMager.on("gamePauseFun", this.gamePauseFun, this);
        _EventTargetMager.on("startSchedule", this.startSchedule, this);
        _EventTargetMager.on("stopSchedule", this.stopSchedule, this);
    }

    node_off(...args: any[]) {
        _EventTargetMager.off("add_cardItem", this.add_cardItem, this);
        _EventTargetMager.off("add_card", this.add_card, this);
        _EventTargetMager.off("del_card", this.del_cardCount, this);
        _EventTargetMager.off("gamePauseFun", this.gamePauseFun, this);
        _EventTargetMager.off("startSchedule", this.startSchedule, this);
        _EventTargetMager.off("stopSchedule", this.stopSchedule, this);
    }

    gamePauseFun(e?: any, ...args: any[]) {
        this.gamePause = e;
        if (e == 0) {
            console.log("啥时候进来的");
        }
        if (e) {
            _gameStateData.is_pause = true;
            _EventTargetMager.emit("stopSchedule");
            _EventTargetMager.emit("stoppiaoLiuMove");
        } else if (this.startGame) {
            _gameStateData.is_pause = false;
            _EventTargetMager.emit("startSchedule");
            _EventTargetMager.emit("startpiaoLiuMove");
        }
        _EventTargetMager.emit("cardGamePauseFun", e);
    }

    init_data(e?: any, ...args: any[]) {
        if (undefined === e) {
            e = null;
        }
        this.daySecond = _gameStateData.daySecond;
        _game_ui.jindutiao_vector = 1 / (10 * _gameStateData.daySecond);

        if (e) {
            if (e.TaskList.size > 0) {
                e.TaskList.forEach((taskValue, taskKey) => {
                    _gameStateData.TaskList.set(taskKey, taskValue);
                });
            }

            for (const key in e) {
                if (Object.prototype.hasOwnProperty.call(e, key)) {
                    this[key] = e[key];
                }
            }

            _game_ui.renwu_index = this.renwu_index;
            _game_ui.renwu_class = this.renwu_class;
            _game_ui.renwuId = this.renwuId;
            this.gamePause = false;
            _gameStateData.TaskList.set(this.renwuId, this.renwu_class);
            this.startGame = true;

            for (let index = 0; index < this.cardList.length; index++) {
                const cardData = this.cardList[index];
                const openData = {
                    cradId: cardData.card_class.cradId,
                    id: this.id,
                    crad_fly_id: null,
                    position: cc.v3(cardData.positionX, cardData.positionY),
                    card_attr_class: cardData,
                    callBack: () => {
                        this.mask.active = true;
                        if (index == this.cardList.length - 1) {
                            this.scheduleOnce(() => {
                                _EventTargetMager.emit("updateCardIdList");
                                this.scheduleOnce(() => {
                                    this.mask.active = false;
                                }, .5);
                            }, .5);
                        }
                    }
                };
                _poolNodeMager.getPoolNode(KEY.poolName.card, this.card_parent, true, openData);
            }

            if (this.cardItemList.length > 0) {
                for (let itemIndex = 0; itemIndex < this.cardItemList.length; itemIndex++) {
                    const itemData = this.cardItemList[itemIndex];
                    this.add_cardItem(itemData[3], cc.v3(itemData[1], itemData[2]), false, null, itemData[0]);
                }
            }

            _game_ui.init_uiData();
            this.mask.active = true;
            this.scheduleOnce(() => {
                this.mask.active = false;
                this.startSchedule();
            }, 1);
            return;
        }

        _gameStateData.TaskList.forEach((task) => {
            task.is_result = false;
        });
        this.time = 10 * this.daySecond;
        if (this.gameIndex < 2) {
            this.add_cardItem(8, cc.v3(0, 0));
        }

        for (let i = 0; i < _gameStateData.selectCardLists.length; i++) {
            const cardId = _gameStateData.selectCardLists[i];
            this.add_card(cardId, cc.v3(0, 0), NumberUtil.randomNum(1, 8));
        }

        const cardItemNode = this.node.getChildByName("cardItem");
        for (let i = 1; i < cardItemNode.children.length; i++) {
            const cardName = _gameStateData.CardAttri[i - 1 + ""].CardName;
            commonTool.updateSprite("shopcard/" + cardName, cardItemNode.children[i]);
        }
    }

    on_return(...args: any[]) {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        this.gamePauseFun(true);
        _poolNodeMager.getPoolNode(KEY.poolName.gamePause_panel, null, true, {
            callBack: () => {
                this.onClose(1);
            }
        });
    }

    TOUCH_START(...args: any[]) {
    }

    TOUCH_MOVE(e?: any, ...args: any[]) {
        const touches = e.getTouches();
        if (touches.length == 2) {
            const touchA = touches[0];
            const touchB = touches[1];
            const deltaA = touchA.getDelta();
            const deltaB = touchB.getDelta();
            const posA = this.node.parent.convertToNodeSpaceAR(touchA.getLocation());
            const posB = this.node.parent.convertToNodeSpaceAR(touchB.getLocation());
            const posDiff = posA.sub(posB);
            const deltaDiff = deltaA.sub(deltaB);
            let scale = 1;

            if (Math.abs(posDiff.x) > Math.abs(posDiff.y)) {
                scale = (posDiff.x + deltaDiff.x) / posDiff.x * this.camera.getComponent(cc.Camera).zoomRatio;
                scale = (posDiff.x + deltaDiff.x) / posDiff.x * this.card_parent.scale;
            } else {
                scale = (posDiff.y + deltaDiff.y) / posDiff.y * this.camera.getComponent(cc.Camera).zoomRatio;
                scale = (posDiff.y + deltaDiff.y) / posDiff.y * this.card_parent.scale;
            }

            if (scale >= 1.3) {
                scale = 1.3;
            }
            const nextScale = scale <= 1 ? 1 : scale;
            this.card_parent.setScale(nextScale, nextScale, 1);
        }
    }

    on_kabao(e?: any, t?: any, ...args: any[]) {
        var a = this,
                o = e.target;
                if (this.disableClick(), _audioMager.playAudioEff(KEY.audioName.btn), o.setScale(1.1, 1.1, 1), this.scheduleOnce(function() {
                    o.setScale(1, 1, 1)
                },
                .1), !this.jiesuan && !this.is_btn) {
                    _EventTargetMager.emit("clear_cardItem", 0),
                    this.is_btn = true;
                    var i = parseInt(t),
                    n = _gameStateData.CardAttri[i + ""].Price;
                    console.log("要多少钱", n);
                    for (var r = 0,
                    c = 0,
                    d = [], u = [], p = o.parent.convertToWorldSpaceAR(o.position), _ = this.card_parent.convertToNodeSpaceAR(p), f = 0; f < this.card_parent.childrenCount; f++) {
                        var g = this.card_parent.children[f].getComponent(card).card_class,
                        v = g.cradId;
                        v != cardNameOrId.金币 && v != cardNameOrId.金币箱 || (v == cardNameOrId.金币 ? (d.push(this.card_parent.children[f]), r += 1) : (c += g.Price, u.push(this.card_parent.children[f])))
                    }
                    if (r + c >= n ? (this.is_btn = true, 0 == i && _EventTargetMager.emit("updateRenWuList", 104)) : this.is_btn = false, r >= n) {
                        var N = 0;
                        for (f = 0; f < d.length - 1; f++) for (var S = 0; S < d.length - 1 - f; S++) if (d[S].getComponent(card).card_index < d[S + 1].getComponent(card).card_index) {
                            var b = d[S];
                            d[S] = d[S + 1],
                            d[S + 1] = b
                        }
                        for (d.splice(n), f = 0; f < d.length; f++) if ((j = d[f].getComponent(card)).is_enable = false, j.cards.length > 1) {
                            j.cards.splice(j.card_index, 1);
                            for (var O = 0; O < j.cards.length; O++) j.cards[O].cards = j.cards.slice(),
                            j.cards[O].card_index = O,
                            j.cards[O].updateCard(j.cards.slice(), O)
                        }
                        var I = 1 / d.length,
                        C = function(e) {
                            M.scheduleOnce(function() {
                                var i = d[e];
                                N += i.getComponent(card).card_class.Price,
                                i.getComponent(card).goldMoveAction(_, N,
                                function(e) {
                                    if (e >= n && a.is_btn) return a.scheduleOnce(function() {
                                        a.is_btn = false
                                    },
                                    1),
                                    void a.add_cardItem(parseInt(t), o.position, true)
                                })
                            },
                            I * e)
                        },
                        M = this;
                        for (f = 0; f < d.length; f++) C(f)
                    } else if (r + c >= n) {
                        var A = d.length,
                        E = 0;
                        for (I = 0, d.length > 0 && (I = 1 / d.length), f = 0; f < d.length; f++) {
                            var j;
                            if ((j = d[f].getComponent(card)).is_enable = false, j.cards.length > 1) {
                                j.cards.splice(j.card_index, 1);
                                for (var x = 0; x < j.cards.length; x++) j.cards[x].cards = j.cards.slice(),
                                j.cards[x].card_index = x,
                                j.cards[x].updateCard(j.cards.slice(), x)
                            }
                        }
                        var P = function(e) {
                            D.scheduleOnce(function() {
                                d[e].getComponent(card).goldMoveAction(_, A, null)
                            },
                            I * e)
                        },
                        D = this;
                        for (f = 0; f < d.length; f++) P(f);
                        for (f = 0; f < u.length - 1; f++) for (S = 0; S < u.length - 1 - f; S++) if (u[S].getComponent(card).card_class.Price > u[S + 1].getComponent(card).card_class.Price) {
                            var F = u[S];
                            u[S] = u[S + 1],
                            u[S + 1] = F
                        }
                        this.scheduleOnce(function() {
                            E = n - A;
                            for (var e = function(e) {
                                var o, i = u[e].getComponent(card).card_class.Price;
                                if (o = i - E >= 0 ? E: i, E > 0) {
                                    u[e].getComponent(card).updateDataAttr("Price", -1 * o),
                                    E -= o;
                                    for (var n = 1 / o,
                                    r = function(i) {
                                        a.scheduleOnce(function() {
                                            a.add_card(cardNameOrId.金币, u[e].position, null, 1,
                                            function(e) {
                                                e.getComponent(card).goldMoveAction(_, E,
                                                function(n) {
                                                    if (n <= 0 && a.is_btn && i == o - 1) return a.is_btn = false,
                                                    void a.add_cardItem(parseInt(t), e.position, true)
                                                })
                                            })
                                        },
                                        n * i)
                                    },
                                    c = 0; c < o; c++) r(c)
                                }
                            },
                            o = 0; o < u.length; o++) e(o)
                        },
                        I)
                    }
                }
    }

    startSchedule(...args: any[]) {
        this.timeOpen = true;
        _game_ui.update_datTime(this.time);
    }

    updateTime(...args: any[]) {
        this.time -= 1;
        _game_ui.update_datTime(this.time);
        if (this.time <= 0) {
            this.stopSchedule();
            this.day_jiesuan();
        }
    }

    stopSchedule(...args: any[]) {
        this.timeOpen = false;
        if (_game_ui.jinduAction) {
            _game_ui.jinduAction.stop();
        }
    }

    add_card(e?: any, t?: any, a?: any, o?: any, i?: any, ...args: any[]) {
        var n = this;
                if (undefined === e && (e = 0), undefined === a && (a = null), undefined === o && (o = 1), undefined === i && (i = null), -1 == this.piaoLiuArray.indexOf(e) && _audioMager.playAudioEff("diaoluo_0" + NumberUtil.randomNum(1, 5)), this.id += 1, 1 == o) {
                    var r = {
                        cradId: e,
                        id: this.id,
                        crad_fly_id: a,
                        position: t
                    };
                    _poolNodeMager.getPoolNode(KEY.poolName.card, this.card_parent, true, r, i)
                } else _poolNodeMager.getCountPoolNode(KEY.poolName.card, o,
                function(o) {
                    for (var i = 0; i < o.length; i++) {
                        o[i].parent = n.card_parent;
                        var r = {
                            cradId: e,
                            id: n.id,
                            crad_fly_id: a,
                            position: t,
                            cards: o.slice(),
                            card_index: i
                        };
                        o[i].getComponent(card).onOpen(r)
                    }
                })
    }

    add_cardItem(e?: any, t?: any, a?: any, o?: any, i?: any, ...args: any[]) {
        undefined === a && (a = false),
                undefined === o && (o = []),
                undefined === i && (i = 0),
                this.id += 1;
                var n = this.id;
                i > 0 && (n = i),
                _poolNodeMager.getPoolNode(KEY.poolName.cardItem, this.card_parent, true, {
                    cardItemId: e,
                    id: n,
                    is_move: a,
                    position: t,
                    result: o
                })
    }

    add_cardMaxCount(e?: any, ...args: any[]) {
        e = Math.abs(e),
                this.maxCardNum += e,
                this.maxCardNum < 0 && (this.maxCardNum = 0),
                _EventTargetMager.emit("init_uiData")
    }

    del_cardMaxCount(e?: any, ...args: any[]) {
        e = Math.abs(e),
                this.maxCardNum -= e,
                this.maxCardNum < 0 && (this.maxCardNum = 0),
                _EventTargetMager.emit("init_uiData")
    }

    add_cardCount(...args: any[]) {
        this.cardNum += 1,
                _EventTargetMager.emit("init_uiData")
    }

    del_cardCount(...args: any[]) {
        this.cardNum -= 1,
                _EventTargetMager.emit("init_uiData")
    }

    add_gold(e?: any, ...args: any[]) {
        undefined === e && (e = 1),
                e = Math.abs(e),
                this.gold_num += e,
                this.gold_num < 0 && (this.gold_num = 0),
                _EventTargetMager.emit("init_uiData")
    }

    del_gold(e?: any, ...args: any[]) {
        undefined === e && (e = 1),
                e = Math.abs(e),
                this.gold_num -= e,
                this.gold_num < 0 && (this.gold_num = 0),
                _EventTargetMager.emit("init_uiData")
    }

    add_maxFood_num(e?: any, ...args: any[]) {
        undefined === e && (e = 2),
                e = Math.abs(e),
                this.maxFood_num += e,
                this.maxFood_num < 0 && (this.maxFood_num = 0),
                _EventTargetMager.emit("init_uiData")
    }

    del_maxFood_num(e?: any, ...args: any[]) {
        undefined === e && (e = 2),
                e = Math.abs(e),
                this.maxFood_num -= e,
                this.maxFood_num < 0 && (this.maxFood_num = 0),
                _EventTargetMager.emit("init_uiData")
    }

    add_haveFood_num(e?: any, ...args: any[]) {
        undefined === e && (e = 1),
                e = Math.abs(e),
                this.haveFood_num += e,
                this.haveFood_num < 0 && (this.haveFood_num = 0),
                _EventTargetMager.emit("init_uiData")
    }

    del_haveFood_num(e?: any, ...args: any[]) {
        undefined === e && (e = 1),
                e = Math.abs(e),
                this.haveFood_num -= e,
                this.haveFood_num < 0 && (this.haveFood_num = 0),
                _EventTargetMager.emit("init_uiData")
    }

    sellCard(e?: any, ...args: any[]) {
        for (var t = 0; t < e; t++) this.add_card(cardNameOrId.金币, this.shop_parent.children[0].position, 9);
                console.log("执行了几次"),
                this.cardNum <= this.maxCardNum ? (this.is_chushou && (this.is_chushou = false, this.xiayitian()), _game_ui.showCardExcess_tipsTpis(this.is_chushou), _EventTargetMager.emit("update_is_zuhe", true)) : this.is_chushou && _game_ui.showCardExcess_tipsTpis(this.is_chushou)
    }

    day_jiesuan(...args: any[]) {
        var e = this;
                if (!this.jiesuan) {
                    this.preData(),
                    this.jiesuan = true,
                    this.mask.active = true,
                    _audioMager.playAudioEff("lingsheng"),
                    _EventTargetMager.emit("gamePauseFun", true),
                    _poolNodeMager.getPoolNode(KEY.poolName.day_result_panel, null, true, {
                        callBack: function() {
                            e.renNodes = [],
                            e.renEatFoodIndex = 0;
                            for (var t = e.card_parent.height / 2 - 66,
                            a = -t,
                            o = e.card_parent.width / 2 - 54,
                            i = -o,
                            n = 0; n < e.card_parent.childrenCount; n++) {
                                var r = e.card_parent.children[n],
                                c = r.getComponent(card);
                                c.card_class.Type != card_type.renlei || c.is_siwang || c.card_class.cradId == cardNameOrId.尸体 || (c.DemandSatiety = c.card_class.DemandSatiety, e.renNodes.push(r)),
                                (r.x < i || r.x > o || r.y < a || r.y > t) && -1 == e.piaoLiuArray.indexOf(c.card_class.cradId) && c.card_class.cradId != cardNameOrId.中型岛屿 && c.card_class.cradId != cardNameOrId.大型岛屿 && c.card_class.cradId != cardNameOrId.海盗基地 && c.card_class.cradId != cardNameOrId.暗流 && r.setPosition(cc.v3(0, 0))
                            }
                            e.scheduleOnce(function() {
                                e.eatFood()
                            },
                            .5)
                        }
                    });
                    for (var t = 0; t < this.card_parent.childrenCount; t++) {
                        var a = this.card_parent.children[t].getComponent(card);
                        a.card_class.cradId != cardNameOrId.旅行马车 && a.card_class.cradId != cardNameOrId.流浪商人 || (_audioMager.playAudioEff("tishi"), a.onClose(1))
                    }
                }
    }

    getFood(...args: any[]) {
        for (var e = [], t = [], a = [], o = 0; o < this.card_parent.childrenCount; o++) {
                    var i = (d = this.card_parent.children[o].getComponent(card)).card_class; - 1 != _gameStateData.foodNameArray.indexOf(i.CardName) && (0 == d.is_duidie ? a.push(this.card_parent.children[o]) : t.push(this.card_parent.children[o]))
                }
                var n = [],
                r = [];
                for (o = 0; o < _gameStateData.foodNameArray.length; o++) for (var c = 0; c < t.length; c++) {
                    var d = t[c].getComponent(card);
                    if (_gameStateData.foodNameArray[o] == d.card_class.CardName) {
                        for (var l = false,
                        u = 0; u < n.length; u++) if (n[u].getComponent(card).id == d.id) {
                            l = true;
                            break
                        }
                        0 == (l as any) && n.push(d.node)
                    }
                }
                for (o = 0; o < _gameStateData.foodNameArray.length; o++) for (c = 0; c < a.length; c++) if (d = a[c].getComponent(card), _gameStateData.foodNameArray[o] == d.card_class.CardName) {
                    for (l = false, u = 0; u < r.length; u++) if (r[u].getComponent(card).id == d.id) {
                        l = true;
                        break
                    }
                    0 == (l as any) && r.push(d.node)
                }
                for (o = 0; o < n.length; o++) e.push(n[o]);
                for (o = 0; o < r.length; o++) e.push(r[o]);
                return e
    }

    eatFood(...args: any[]) {
        var e = this;
                if (this.renEatFoodIndex >= this.renNodes.length) this.cardNum > this.maxCardNum ? this.card_chaochu() : this.xiayitian();
                else {
                    var t = this.renNodes[this.renEatFoodIndex],
                    a = t.getComponent(card).DemandSatiety,
                    o = this.getFood();
                    if (o.length > 0) {
                        var i = o[0].getComponent(card),
                        n = i.card_class.Satiety;
                        t.getComponent(card).DemandSatiety -= n,
                        i.foodMoveAction(t.position, a,
                        function(t) {
                            t < 0 ? (e.renEatFoodIndex += 1, e.eatFood()) : 0 == t ? (e.renEatFoodIndex += 1, e.eatFood()) : e.eatFood()
                        },
                        t)
                    } else {
                        for (var r = this.renEatFoodIndex; r < this.renNodes.length; r++) this.renNodes[r].getComponent(card).onClose("饿死");
                        this.renEatFoodIndex <= 0 ? _poolNodeMager.getPoolNode(KEY.poolName.fuhuo_all_panel, null, true, {
                            callBack: function(t) {
                                1 == t ? (console.log("饿死所致", t), _EventTargetMager.emit("renlei_fuhuo"), e.cardNum > e.maxCardNum ? e.card_chaochu() : e.xiayitian()) : e.onClose(1)
                            }
                        }) : _poolNodeMager.getPoolNode(KEY.poolName.fuhuo_panel, null, true, {
                            callBack: function(t) {
                                1 == t ? (_EventTargetMager.emit("renlei_fuhuo"), e.cardNum > e.maxCardNum ? e.card_chaochu() : e.xiayitian()) : e.cardNum > e.maxCardNum ? e.card_chaochu() : e.xiayitian()
                            }
                        })
                    }
                }
    }

    card_chaochu(...args: any[]) {
        var e = this;
                this.mask.active = false,
                this.is_chushou = true,
                _poolNodeMager.getPoolNode(KEY.poolName.cardExcess_panel, null, true, {
                    callBack: function(t) {
                        t ? (e.is_chushou = false, _game_ui.showCardExcess_tipsTpis(e.is_chushou), e.xiayitian()) : _game_ui.showCardExcess_tipsTpis(e.is_chushou)
                    }
                })
    }

    xiayitian(...args: any[]) {
        var e = this;
                _audioMager.playAudioEff("lingsheng"),
                this.siwang_num = 0,
                _poolNodeMager.getPoolNode(KEY.poolName.day_start_panel, null, true, {
                    callBack: function() {
                        e.mask.active = false,
                        e.dayNum += 1,
                        _EventTargetMager.emit("updateRenWuList", 110),
                        e.dayNum >= 5 && _EventTargetMager.emit("updateRenWuList", 126),
                        e.dayNum >= 100 && _duidie_view.updateChengjiuMap("11"),
                        e.daySecond = _gameStateData.daySecond,
                        e.time = 10 * e.daySecond,
                        _game_ui.clear_jindutiao(),
                        _EventTargetMager.emit("init_uiData"),
                        _EventTargetMager.emit("gamePauseFun", false),
                        e.baocun(),
                        e.shijian(),
                        e.jiesuan = false,
                        e.updateDayData()
                    }
                })
    }

    updateDayData(e?: any, ...args: any[]) {
        if (undefined === e && (e = null), 2 == this.gameIndex && (_duidie_view.dayNum > _gameStateData.userMaxDayNum || _duidie_view.maxRennum > _gameStateData.userCardRenNum)) {
                    var t = _duidie_view.dayNum;
                    _duidie_view.dayNum - _gameStateData.userMaxDayNum > 1 && (t = _duidie_view.dayNum - (_gameStateData.userMaxDayNum + (_duidie_view.dayNum - _gameStateData.userMaxDayNum)) - 1);
                    var o = {
                        dayNum: t,
                        cardRenNum: _duidie_view.maxRennum
                    };
                    getDataFromServer.setUserData(o,
                    function(t) {
                        t && (_duidie_view.dayNum > _gameStateData.userMaxDayNum && (_gameStateData.userMaxDayNum = _duidie_view.dayNum), _duidie_view.maxRennum > _gameStateData.userCardRenNum && (_gameStateData.userCardRenNum = _duidie_view.maxRennum)),
                        e && e()
                    })
                }
    }

    shijian(...args: any[]) {
        let eventStartDay = 5;
        let eventPeriod = 3;
        let eventOffset = 1;
        if (this.gameIndex > 0 && this.gameIndex != 3 && this.gameIndex != 4) {
            eventStartDay = 10;
            eventPeriod = 5;
            eventOffset = 0;
        }

        const halfWidth = this.card_parent.width / 2 - this.card_parent.children[0].width / 2;
        const halfHeight = this.card_parent.height / 2 - this.card_parent.children[0].height / 2;

        if (this.dayNum == eventStartDay || ((this.dayNum + eventOffset) % eventPeriod == 0 && this.dayNum > eventStartDay + 1)) {
            let entryCardId = cardNameOrId.奇怪的入口;
            if (this.gameIndex == 3) {
                entryCardId = cardNameOrId.暗流;
            }
            if (this.gameIndex == 4) {
                entryCardId = cardNameOrId.掠夺者
            }
            const randomPos = cc.v3(
                NumberUtil.randomNum(-halfWidth, halfWidth),
                NumberUtil.randomNum(-halfHeight, halfHeight)
            );
            this.add_card(entryCardId, randomPos, null);
        }

        if (this.gameIndex < 3) {
            for (const timelineKey in _gameStateData.EventTimeline) {
                if (!Object.prototype.hasOwnProperty.call(_gameStateData.EventTimeline, timelineKey)) {
                    continue;
                }
                const timelineEvent = _gameStateData.EventTimeline[timelineKey];
                if (!timelineEvent) {
                    continue;
                }
                if (NumberUtil.randomNum(0, 100) >= timelineEvent.Rate) {
                    continue;
                }
                const eventId = timelineEvent.EventID;
                const createCardId = _gameStateData.EventList[eventId + ""].CreateCardID;
                const createCount = _gameStateData.EventList[eventId + ""].Number;
                for (let i = 0; i < createCount; i++) {
                    const randomPos = cc.v3(
                        NumberUtil.randomNum(-halfWidth, halfWidth),
                        NumberUtil.randomNum(-halfHeight, halfHeight)
                    );
                    this.add_card(createCardId, randomPos, null);
                }
            }
        }

        if (_duidie_view.gameIndex == 2) {
            for (let i = 0; i < this.card_parent.children.length; i++) {
                const node = this.card_parent.children[i];
                const cardComp = node.getComponent(card);
                if (cardComp.card_class.Type == card_type.renlei && cardComp.is_siwang == 0) {
                    this.add_card(cardComp.card_class.cradId, node.position, NumberUtil.randomNum(1, 8));
                }
            }
        }

        if (this.gameIndex == 4) {
            this.calcProgress();
            this.shuaxinziyuan();

            if (this.dayNum == 50) {
                const randomPos = cc.v3(
                    NumberUtil.randomNum(-halfWidth, halfWidth),
                    NumberUtil.randomNum(-halfHeight, halfHeight)
                );
                this.add_card(cardNameOrId.生化巨人, randomPos, null);
            }

            if (this.dayNum >= 2) {
                _duidie_view.node.getChildByName("huohjiantip4").active = false;
                this.mask2.node.active = true;

                let enemyPool = [cardNameOrId.丧尸, cardNameOrId.疯狗, cardNameOrId.蜘蛛, cardNameOrId.老鼠];
                if (this.dayNum >= 20) {
                    enemyPool = [cardNameOrId.丧尸, cardNameOrId.疯狗, cardNameOrId.蜘蛛, cardNameOrId.老鼠, cardNameOrId.狂暴丧尸, cardNameOrId.生化病毒];
                }

                if (this.maskOpen) {
                    const removeList = [cardNameOrId.丧尸, cardNameOrId.蜘蛛, cardNameOrId.老鼠, cardNameOrId.狂暴丧尸];
                    for (let i = 0; i < removeList.length; i++) {
                        const removeIndex = enemyPool.indexOf(removeList[i]);
                        if (removeIndex != -1) {
                            enemyPool.splice(removeIndex, 1);
                        }
                    }
                }

                for (let i = 0; i < this.card_parent.children.length; i++) {
                    const cardComp = this.card_parent.children[i].getComponent(card);
                    if (cardComp.card_class.cradId == cardNameOrId.无限灯塔) {
                        const removeZombieIndex = enemyPool.indexOf(cardNameOrId.丧尸);
                        if (removeZombieIndex != -1) {
                            enemyPool.splice(removeZombieIndex, 1);
                        }
                    }
                }

                const randomEnemy = NumberUtil.getRandomArrayElements(enemyPool, 1)[0];
                const enemyPos = cardUtil.randomPos(randomEnemy);
                if (enemyPos) {
                    this.add_card(randomEnemy, enemyPos, null);
                }
            }

            if (NumberUtil.randomNum(1, 100) < 21) {
                const randomPos = cc.v3(
                    NumberUtil.randomNum(-halfWidth, halfWidth),
                    NumberUtil.randomNum(-halfHeight, halfHeight)
                );
                this.add_card(cardNameOrId.流浪商人, randomPos, null);
            }
        }
    }

    baocun(...args: any[]) {
        var e = "第" + this.dayNum + "天\n进度已保存";
                _game_ui.select_ui(null, true, e)
    }

    preData(...args: any[]) {
        if (!this.is_chushou) {
                    var e = new _duidie_view_class;
                    for (var t in this.cardList = [], e) Object.prototype.hasOwnProperty.call(e, t) && (e[t] = this[t]);
                    e.TaskList = _gameStateData.TaskList,
                    e.renwuId = _game_ui.renwuId,
                    e.renwu_class = _game_ui.renwu_class,
                    e.renwu_index = _game_ui.renwu_index,
                    this.cardItemList.length > 0 && (this.cardItemList = []);
                    for (var a = 0; a < this.card_parent.childrenCount; a++) {
                        var o = this.card_parent.children[a];
                        "cardItem" != o.name ? this.cardList.push(cardUtil.cardDataPre(o)) : !o.getChildByName("shuaxin").active && this.cardItemList.push([o.getComponent("cardItem").id, o.x, o.y, o.getComponent("cardItem").cardItem_class.cardItemId]),
                        a == this.card_parent.childrenCount - 1 && (e.cardList = this.cardList, _userData.gameCun[this.gameIndex] = e, this.maxFood_num <= 0 && cardUtil.getTypeCard(card_type.renlei) <= 0 && (_userData.gameCun[this.gameIndex] = null), UserDataManger.preData())
                    }
                }
    }

    getRankData(e?: any, ...args: any[]) {
        undefined === e && (e = null),
                console.log("为什么来了");
                var t = {
                    userName: _userData.gameName,
                    headIconUrl: _userData.headIconUrl,
                    dayNum: _duidie_view.dayNum,
                    cardRenNum: _duidie_view.maxRennum
                },
                o = this;
                getDataFromServer.getRank(t,
                function(t, a) {
                    e && e(t, a),
                    t && a.length > 0 && (o.rankData = a)
                })
    }

    shuaxinziyuan(...args: any[]) {
        const resourceIds = [cardNameOrId.垃圾堆, cardNameOrId.建筑残骸, cardNameOrId.土坡, cardNameOrId.遗弃背包, cardNameOrId.萤火虫群];
        const recycleList: cc.Node[] = [];

        for (const key in this.card_parent.children) {
            if (!Object.prototype.hasOwnProperty.call(this.card_parent.children, key)) {
                continue;
            }
            const node = this.card_parent.children[key];
            const cardComp = node.getComponent(card);
            const cardId = cardComp.card_class.cradId;

            if (resourceIds.indexOf(cardId) != -1) {
                recycleList.push(node);
            }
            if (cardId == cardNameOrId.尸体) {
                cardComp.dayNum += 1;
                if (cardComp.dayNum >= 3) {
                    const cardPos = cardComp.node.position;
                    cardComp.onClose("回收");
                    this.add_card(cardNameOrId.丧尸, cardPos, null);
                }
            }
            if (cardId == cardNameOrId.求生者 && cardComp.isLueDuo == 1) {
                cardComp.dayNum += 1;
                if (cardComp.dayNum >= 3) {
                    cardComp.onClose("回收");
                }
            }
            if (cardComp.dumoguTime > 0) {
                cardComp.diankuang();
            }
        }

        for (let i = 0; i < recycleList.length; i++) {
            const node = recycleList[i];
            if (!node.getComponent(card).cardJinDu) {
                node.getComponent(card).onClose(1);
            }
        }

        const halfWidth = this.card_parent.width / 2 - this.card_parent.children[0].width / 2;
        const halfHeight = this.card_parent.height / 2 - this.card_parent.children[0].height / 2;
        for (let i = 0; i < resourceIds.length; i++) {
            const resourceId = resourceIds[i];
            const randomRate = NumberUtil.randomNum(1, 100);
            let createCount = 1;
            if (randomRate < 50) {
                createCount = 2;
            }
            if (resourceId == cardNameOrId.萤火虫群 && randomRate <= 5) {
                createCount = 3;
            }
            if (resourceId == cardNameOrId.遗弃背包) {
                createCount = 1;
            }

            for (let count = 0; count < createCount; count++) {
                const randomPos = cc.v3(
                    NumberUtil.randomNum(-halfWidth, halfWidth),
                    NumberUtil.randomNum(-halfHeight, halfHeight)
                );
                this.add_card(resourceId, randomPos, null);
            }
        }

        if (NumberUtil.randomNum(1, 100) < 5) {
            const randomPos = cc.v3(
                NumberUtil.randomNum(-halfWidth, halfWidth),
                NumberUtil.randomNum(-halfHeight, halfHeight)
            );
            this.add_card(cardNameOrId.补给箱, randomPos, null);
        }
    }

    mask_graphics(e?: any, t?: any, a?: any, ...args: any[]) {
        if (undefined === a && (a = false), a) {
                    if (this.mask2.node.active) {
                        this.mask2._graphics.clear(),
                        this.reset();
                        for (var o = [cardNameOrId.探照者, cardNameOrId.萤火虫群, cardNameOrId.萤火虫灯, cardNameOrId.灯泡, cardNameOrId.无限灯塔, cardNameOrId.燃油灯, cardNameOrId.火把, cardNameOrId.篝火, cardNameOrId.火坑], i = 0; i < this.card_parent.children.length; i++) {
                            var n = this.card_parent.children[i];
                            if ( - 1 != o.indexOf(n.getComponent(card).card_class.cradId)) {
                                if (n.getComponent(card).card_class.cradId == cardNameOrId.探照者 && n.getComponent(card).is_siwang) continue;
                                var r = n.getComponent(card).guangSize;
                                this.mask2._graphics.circle(n.x, n.y, r),
                                this.mask2._graphics.fill(),
                                this.clearMask(t, r)
                            }
                        }
                    }
                } else this.mask2.node.active && (this.mask2._graphics.circle(t.x, t.y, e), this.mask2._graphics.fill(), this.clearMask(t, e))
    }

    clearMask(e?: any, t?: any, ...args: any[]) {
        this.mask2._graphics,
                this.tempDrawPoints.push(e),
                this.polygonPointsList.forEach(function(a) {
                    a.isHit || cc.v3(a.rect.x, a.rect.y).sub(e).len() - E / 2 <= t && (a.isHit = true)
                }),
                this.calcProgress()
    }

    calcProgress(...args: any[]) {
        var e = 0;
                this.polygonPointsList.forEach(function(t) {
                    t.isHit && (e += 1)
                }),
                this.polygonPointsList.length,
                Math.ceil(e / this.polygonPointsList.length * 100) >= 99 ? (this.maskOpen = true, this._finish = true) : (this._finish = false, this.maskOpen = false)
    }

    reset(...args: any[]) {
        this.tempDrawPoints = [],
                this.polygonPointsList = [];
                for (var e = this.mask2.node.children[0], t = 0; t < e.width; t += E) for (var a = 0; a < e.height; a += E) this.polygonPointsList.push({
                    rect: cc.rect(t - e.width / 2, a - e.height / 2, E, E),
                    isHit: false
                })
    }

}


