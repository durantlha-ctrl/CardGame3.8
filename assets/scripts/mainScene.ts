// @ts-nocheck
import * as cc from "cc";
const { ccclass, property } = cc._decorator;

import { _winNodeMager } from "./winNodeMager";
import { KEY } from "./KEY";
import { _audioMager } from "./audioMager";
import { _poolNodeMager } from "./poolNodeMager";
import { _gameStateData, _userData, UserDataManger } from "./gameDataManager";
import { card_type } from "./enum_type";
import { commonTool } from "./commonFunction";
import platfrom_fun from "./platfrom_fun";
import IosApi from "./IosApi";
import AndroidApi from "./AndroidApi";
import getDataFromServer from "./getDataFromServer";
import cardUtil from "./cardUtil";

declare const tt: any;



export let _mainScene: mainScene = null;

@ccclass
export default class mainScene extends cc.Component {
    @property({
        type: cc.Node,
        tooltip: "游戏视图父节点",
    })
    game: cc.Node = null;

    @property({
        type: cc.Node,
        tooltip: "ui父节点",
    })
    ui: cc.Node = null;

    onLoad() {
        platfrom_fun.getInstance().loadViedeo();
        _gameStateData.scene = this.node;
        _mainScene = this;
        _audioMager.playBGM(KEY.audioName.bgm);
        this.getLanTuData();

        if (window.tt && platfrom_fun.getInstance().appName && platfrom_fun.getInstance().appName === platfrom_fun.getInstance().appNames[0]) {
            this.ui.getChildByName("tianjaizuomian").active = true;
            this.ui.getChildByName("guanzhuwomen").active = true;
        }

        if (cc.sys.isNative || window.hasOwnProperty("h5api")) {
            this.ui.getChildByName("600").active = false;
        }

        if (cc.sys.isNative && AndroidApi.get().sendJavaGetChannel() === "4399") {
            this.ui.getChildByName("on_shiling").active = true;
        } else if (cc.sys.isNative && AndroidApi.get().sendJavaGetChannel() === "OPPO") {
            this.ui.getChildByName("oppoMoreBtn").active = true;
        }

        if (window.kwaigame) {
            this.ui.getChildByName("on_setup").getComponent(cc.Widget).top = 85;
        }

        if (_userData.openId === "") {
            getDataFromServer.getOpenId(null);
        }

        this.getOpenTting();
        this.forceSystemFont(this.node);
    }

    private forceSystemFont(root: cc.Node): void {
        if (!root || !root.isValid) {
            return;
        }
        const labelCtor = cc.Label as any;
        if (!labelCtor) {
            return;
        }
        const stack: cc.Node[] = [root];
        while (stack.length > 0) {
            const current = stack.pop();
            if (!current || !current.isValid) {
                continue;
            }
            try {
                const comps = (current as any)._components as any[];
                if (comps && comps.length > 0) {
                    for (let ci = 0; ci < comps.length; ci++) {
                        const comp = comps[ci] as any;
                        if (!comp || !(comp instanceof labelCtor) || !comp.node || !comp.node.isValid) {
                            continue;
                        }
                        comp.font = null;
                        comp.useSystemFont = true;
                        if (!comp.fontFamily) {
                            comp.fontFamily = "Arial";
                        }
                    }
                }
            } catch (_err) {
            }
            const children = current.children || [];
            for (let i = 0; i < children.length; i++) {
                const child = children[i];
                if (child) {
                    stack.push(child);
                }
            }
        }
    }

    getOpenTting() {
        if (!window.tt) {
            return;
        }

        tt.getSetting({
            success: (res: any) => {
                if (res.authSetting["scope.userInfo"] === false) {
                    tt.authorize({
                        scope: "scope.userInfo",
                        success: () => {
                            tt.getUserInfo({
                                success: (res: any) => {
                                    _userData.gameName = res.userInfo.nickName;
                                    _userData.headIconUrl = res.userInfo.avatarUrl;
                                    UserDataManger.preData();
                                },
                                fail: () => {},
                            });
                        },
                    });
                }
            },
            fail: () => {
                console.log("getSetting 调用失败");
            },
        });
    }

    getLanTuData() {
        const cardsList = _gameStateData.CardsList;

        for (const id in cardsList) {
            if (Object.prototype.hasOwnProperty.call(cardsList, id) && cardsList[id].Type === card_type.lantu) {
                _gameStateData.lantuCardList.push(parseInt(id));
            }
        }

        cc.resources.load("json/TaskList", cc.JsonAsset, (err: Error, asset: cc.JsonAsset) => {
            if (err) {
                return commonTool.appLog("加载TaskList.json文件出错:", err);
            }

            const taskList = asset.json;
            for (const id in taskList) {
                if (Object.prototype.hasOwnProperty.call(taskList, id)) {
                    _gameStateData.renwuIdArray.push(id);
                }
            }
        });
    }

    on_setup() {
        _audioMager.playAudioEff(KEY.audioName.btn);
        _poolNodeMager.getPoolNode(KEY.poolName.setup_panel);
    }

    on_chengjiu() {
        _audioMager.playAudioEff(KEY.audioName.btn);
        _poolNodeMager.getPoolNode(KEY.poolName.chengjiu_panel);
    }

    on_shiling() {
        _audioMager.playAudioEff(KEY.audioName.btn);
        _poolNodeMager.getPoolNode(KEY.poolName.shiling_panel);
    }

    start() {
        cc.macro.ENABLE_MULTI_TOUCH = false;
    }

    update_ui_active(active: boolean) {
        this.ui.active = active;
    }

    on_startGame() {
        _audioMager.playAudioEff(KEY.audioName.btn);
        this.update_ui_active(false);

        // 直接进入第一关并按新游戏处理（清空第一关存档）
        const firstGameIndex = 0;
        if (firstGameIndex < _userData.gameCun.length && _userData.gameCun[firstGameIndex]) {
            _userData.gameCun[firstGameIndex] = null;
            UserDataManger.preData();
        }

        // 第一关读取默认配置
        cardUtil.getDataJson();
        _winNodeMager.showWinNode(KEY.ViewName.duidie_view, this.game, true, {
            _duidie_view_class: null,
            gameIndex: firstGameIndex,
        });

        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().hideBanner();
        } else if (cc.sys.isNative && cc.sys.os === cc.sys.OS_IOS) {
            IosApi.get().hideBanner();
        }
    }

    douyinguanzhu() {
        _audioMager.playAudioEff(KEY.audioName.btn);
        platfrom_fun.getInstance().openAwemeUserProfile(this.guanzhuFun.bind(this));
    }

    guanzhuFun(result: number) {
        if (result === 1) {
            return;
        }

        _poolNodeMager.getPoolNode("tipNode", undefined, true, {
            str: result === 2 ? "关注失败" : "请在抖音平台关注",
        });
    }

    tianjia() {
        _audioMager.playAudioEff(KEY.audioName.btn);

        if (window.tt) {
            tt.addShortcut({
                success: () => {
                    _poolNodeMager.getPoolNode("tipNode", undefined, true, {
                        str: "添加桌面成功",
                    });
                },
                fail: (err: any) => {
                    console.log("添加桌面失败", err.errMsg);
                    _poolNodeMager.getPoolNode("tipNode", undefined, true, {
                        str: "添加桌面失败",
                    });
                },
            });
            return;
        }

        _poolNodeMager.getPoolNode("tipNode", undefined, true, {
            str: "添加桌面成功",
        });
    }

    duidiexiuxian() {
        _audioMager.playAudioEff(KEY.audioName.btn);
        _poolNodeMager.getPoolNode(KEY.poolName.duidiexiuxian_panel);
    }

    onOPPOMoreBtn() {
        AndroidApi.get().oppoMore();
    }
}
