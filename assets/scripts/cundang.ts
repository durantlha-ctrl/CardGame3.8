import * as cc from "cc";
import { _poolNodeMager } from "./poolNodeMager";
import winRootNode from "./winRootNode";
import { KEY } from "./KEY";
import { _audioMager } from "./audioMager";
import { _winNodeMager } from "./winNodeMager";
import { _mainScene } from "./mainScene";
import { _seletgame_view } from "./seletgame_view";

const { ccclass } = cc._decorator;

/**
 * 存档槽组件（每个存档槽是一个独立节点，外面会复用 3 份）。
 *
 * - 显示"存档一/二/三"标题；
 * - 已有数据 -> 子节点 [1] 可见，提供"载入旧档"按钮；
 * - 无数据 -> 子节点 [1] 隐藏，提供"新存档"按钮。
 */
@ccclass
export default class cundang extends winRootNode {
    data: any = null;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(args?: { data?: any; index?: number }, ..._rest: any[]): void {
        this.node.children[1].active = false;
        if (args && args.data) {
            this.data = args.data;
            this.node.children[1].active = true;
        }
        this.node.getChildByName("title").getComponent(cc.Label).string = "存档" + ["一", "二", "三"][args.index];
    }

    onClose(...args: any[]): void {
        _seletgame_view.onClose(2);
        _poolNodeMager.putPoolNode(this.node.name, this.node);
    }

    onClear(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    /** "新存档"按钮：开新游戏。 */
    on_xincundang(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        _winNodeMager.showWinNode(KEY.ViewName.duidie_view, _mainScene.game);
        this.onClose(1);
    }

    /** "继续游戏"按钮：从已有存档恢复。 */
    on_laocundang(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);
        _winNodeMager.showWinNode(KEY.ViewName.duidie_view, _mainScene.game, true, {});
        this.onClose(1);
    }

    /** "删除"按钮：弹出二次确认面板。 */
    on_close(...args: any[]): void {
        this.data = null;
        _poolNodeMager.getPoolNode(KEY.poolName.closecundang_panel, null, true, {
            callBack: () => {
                this.node.children[0].active = false;
            },
        });
    }
}
