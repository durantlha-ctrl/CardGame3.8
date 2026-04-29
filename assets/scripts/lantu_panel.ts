import "./cocos24-compat";
import * as cc from "cc";
const { ccclass, property } = cc._decorator;
import { _duidie_view } from "./duidie_view";
import { cardNameOrId, lantu_type } from "./enum_type";
import { _game_ui } from "./game_ui";
import { _poolNodeMager } from "./poolNodeMager";
import { _gameStateData, _userData, UserDataManger } from "./gameDataManager";
import winRootNode from "./winRootNode";
import { KEY } from "./KEY";
import { _audioMager } from "./audioMager";
import { commonTool } from "./commonFunction";
import { _EventTargetMager } from "./EventTargetMager";
import platfrom_fun from "./platfrom_fun";

@ccclass
export default class lantu_panel extends winRootNode {
    callBack: any = null;

    @property({
        type: cc.Toggle,
        tooltip: "复选框",
    })
    toogle: any = null;

    @property({
        type: cc.Node,
        tooltip: "滚动式图",
    })
    content: any = null;

    @property({
        type: cc.Node,
        tooltip: "红色阴影框",
    })
    shadow: any = null;

    @property({
        type: cc.Label,
        tooltip: "蓝图描述",
    })
    card_dec: any = null;

    @property({
        type: cc.Label,
        tooltip: "蓝图配方",
    })
    card_demand: any = null;

    @property({
        type: cc.Node,
        tooltip: "蓝图卡牌",
    })
    card: any = null;

    is_btn = false;
    lantuId = 0;
    lantu_item: any = null;

    inint() {
    }

    onOpen() {
        this.is_btn = true;

        const panelNode = this.node.getChildByName("node");
        panelNode.x = -(cc.view.getVisibleSize().width + panelNode.width);

        const targetX = -(cc.view.getVisibleSize().width / 2 - panelNode.width / 2);
        this.moveShow(panelNode, cc.v3(targetX + 30, 0), () => {
            this.is_btn = false;
        });

        this.init_data();
    }

    onClose(closeType?: number) {
        this.shadow.parent = null;

        const panelNode = this.node.getChildByName("node");
        const targetX = -(cc.view.getVisibleSize().width + panelNode.width);
        this.moveHide(panelNode, cc.v3(targetX, 0), () => {
            if (_duidie_view.jiesuan === 0) {
                _EventTargetMager.emit("gamePauseFun", false);
            }

            this.clear_data();
            _poolNodeMager.putPoolNode(this.node.name, this.node);

            if (closeType === 2 && this.callBack) {
                this.callBack();
            }
        });
    }

    onClear() {
    }

    on_close() {
        if (this.is_btn) {
            return;
        }

        this.is_btn = true;
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        this.onClose(1);

        if (cc.sys.isNative || window.kwaigame) {
            platfrom_fun.getInstance().showInterstitalAd();
        }
    }

    on_show() {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);

        if (this.card_demand.string === "? ? ? ? ? ?") {
            return;
        }

        const synthesis = _gameStateData.CardSynthesis.get(this.lantu_item.data.SynthesisID);
        const lantuId = parseInt(synthesis.result[0][0], 10);
        this.lantuId = lantuId;

        _EventTargetMager.emit("updateRenWuList", 119);
        _EventTargetMager.emit("update_lantuPeifang", this.toogle.isChecked, this.card_demand.string, lantuId);
    }

    update_data(item: any) {
        this.shadow.parent = item.node;
        this.shadow.setPosition(-90, 0);
        this.card_demand.string = "? ? ? ? ? ?";
        this.toogle.isChecked = false;
        this.lantu_item = item;
        this.card_dec.string = item.data.Content;
        this.card.color = cc.color(255, 255, 255);

        commonTool.updateSprite("card/" + item.data.IdeaName, this.card, null, _duidie_view.gameIndex);

        const lockNode = this.node.getChildByName("node").getChildByName("buchushou");
        lockNode.active = true;

        if (!item.is_open) {
            return;
        }

        lockNode.active = false;

        const peifang = _gameStateData.CardSynthesis.get(item.data.SynthesisID).peifang;
        let demandText = item.data.IdeaName.slice(3) + " = ";

        for (let i = 0; i < peifang.length; i++) {
            demandText += _gameStateData.CardsList[peifang[i][0]].CardName + "x" + peifang[i][1] + "  ";
        }

        this.card_demand.string = demandText;
        this.card.color = cc.color(255, 255, 255);
        this.toogle.isChecked = demandText === _game_ui.lantu_peifang.string;
    }

    init_data() {
        const ideaAttr = _gameStateData.IdeaAttr;
        let index = 0;

        for (const ideaId in ideaAttr) {
            if (!Object.prototype.hasOwnProperty.call(ideaAttr, ideaId)) {
                continue;
            }

            const ideaData = ideaAttr[ideaId];
            for (const typeName in lantu_type) {
                if (!Object.prototype.hasOwnProperty.call(lantu_type, typeName) || ideaData.IdeaType !== lantu_type[typeName]) {
                    continue;
                }

                index += 1;
                ideaData.SynthesisID = String(ideaData.SynthesisID);

                _poolNodeMager.getPoolNode(KEY.poolName.lantu_item, this.content.getChildByName(typeName), true, {
                    data: ideaData,
                    lantuId: ideaId,
                    parent_com: this,
                    index,
                });
            }
        }
    }

    clear_data() {
        for (let i = 0; i < this.content.children.length; i++) {
            const groupNode = this.content.children[i];
            for (let j = 1; j < groupNode.children.length; j++) {
                groupNode.children[j].destroy();
            }
        }
    }

    jiesuo() {
        platfrom_fun.getInstance().showAdVideo(() => {
            const lantuId = this.lantu_item.lantuId;
            if (!lantuId || _userData.lantu_data.indexOf(lantuId) !== -1) {
                return;
            }

            platfrom_fun.getInstance().add_reportAnalytics("event_TotalVedioCount");
            platfrom_fun.getInstance().add_reportAnalytics("event_PeiFangVedioCount");

            _userData.lantu_data.push(lantuId);
            UserDataManger.preData();

            this.node.getChildByName("node").getChildByName("buchushou").active = false;
            this.lantu_item.is_open = true;
            this.lantu_item.show();
            this.update_data(this.lantu_item);

            const taskLantuIds = [
                cardNameOrId["蓝图-大炮"],
                cardNameOrId["蓝图-龙骨"],
                cardNameOrId["蓝图-船帆"],
                cardNameOrId["蓝图-船锚"],
                cardNameOrId["蓝图-甲板"],
            ];

            if (taskLantuIds.indexOf(lantuId) !== -1) {
                _EventTargetMager.emit("updateRenWuList", 337);
            }
        });
    }

}
