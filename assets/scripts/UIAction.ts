import * as cc from "cc";
const { ccclass, property } = cc._decorator;
import winRootNode from "./winRootNode";

const actionNames = [
    "angleChange",
    "breathAction",
    "minbreathAction",
    "upanddownAction",
    "rotateAction",
    "fadeAction",
    "scaleBigShow",
    "moveShow",
    "fadeIn",
    "showTopPopUp",
    "itemShowScaleBig",
    "scaleSmallHide",
    "moveHide",
    "fadeOut",
];

@ccclass
export default class UIAction extends winRootNode {
    @property({
        displayName: "循环播放的动画类型",
        type: cc.Enum({
            non: 10,
            angleChange: 0,
            breathAction: 1,
            minbreathAction: 2,
            upanddownAction: 3,
            rotateAction: 4,
            fadeAction: 5,
        }),
    })
    cycleAction = 9;

    @property({
        displayName: "出现时播放的动画类型",
        type: cc.Enum({
            non: 1,
            scaleBigShow: 2,
            moveShow: 3,
            fadeIn: 4,
            showTopPopUp: 5,
            itemShowScaleBig: 6,
        }),
    })
    showActionType = 1;

    @property({
        displayName: "最终出现位置",
    })
    showEndPos = new cc.Vec3();

    @property({
        displayName: "隐藏时播放的动画类型",
        type: cc.Enum({
            non: 6,
            scaleSmallHide: 7,
            moveHide: 8,
            fadeOut: 9,
        }),
    })
    hideActionType = 6;

    @property({
        displayName: "最终隐藏位置",
    })
    hideEndPos = new cc.Vec3();

    isJudge = false;
    scale = 99;

    inint() {
    }

    onOpen() {
    }

    onClose(callback?: Function) {
        if (this.hideActionType <= 6) {
            return;
        }

        this.runActionByType(this.hideActionType, this.node, this.hideEndPos, callback);
    }

    onClear() {
    }

    onLoad() {
    }

    start() {
    }

    onEnable() {
        if (this.scale === 99) {
            this.scale = this.node.scale;
        }

        this.node.setScale(this.scale, this.scale, 1);

        if (this.showActionType > 1) {
            this.runActionByType(this.showActionType, this.node, this.showEndPos, this.startCycleAction.bind(this));
        } else {
            this.startCycleAction();
        }
    }

    startCycleAction(actionType?: number) {
        const type = actionType || this.cycleAction;
        if (type < 10) {
            this.runActionByType(type, this.node);
        }
    }

    private runActionByType(actionType: number, ...args: any[]) {
        const actionName = actionNames[actionType];
        const action = (this as any)[actionName];

        if (typeof action === "function") {
            action.apply(this, args);
        }
    }

}
