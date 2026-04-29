import * as cc from "cc";
const { ccclass } = cc._decorator;

/**
 * 背景节点拖拽组件：支持触摸拖动并把背景限制在父节点范围内。
 */
@ccclass
export default class bg extends cc.Component {
    onLoad(): void {
        this.node.on(cc.Node.EventType.TOUCH_START, this.TOUCH_START, this);
        this.node.on(cc.Node.EventType.TOUCH_MOVE, this.TOUCH_MOVE, this);
        this.node.on(cc.Node.EventType.TOUCH_END, this.TOUCH_END, this);
        this.node.on(cc.Node.EventType.TOUCH_CANCEL, this.TOUCH_END, this);
    }

    start(): void {}

    TOUCH_START(event: cc.EventTouch): void {
        event.getID();
    }

    TOUCH_MOVE(event: cc.EventTouch): void {
        event.getID();
        const parentTransform = this.node.parent!.getComponent(cc.UITransform)!;
        let pos = parentTransform.convertToNodeSpaceAR(event.getUILocation());
        pos = this.updatePos(pos);
        this.node.setPosition(pos);
    }

    TOUCH_END(event: cc.EventTouch): void {
        event.getID();
    }

    /**
     * 把传入的位置限制在父节点的可视区域内，保证背景不会被拖出可见范围。
     */
    updatePos(pos: cc.Vec3): cc.Vec3 {
        const selfUi = this.node.getComponent(cc.UITransform)!;
        const parentUi = this.node.parent!.getComponent(cc.UITransform)!;
        const halfDx = selfUi.width / 2 - parentUi.width / 2;
        const halfDy = selfUi.height / 2 - parentUi.height / 2;

        if (pos.x > halfDx) {
            pos.x = halfDx;
        } else if (pos.x < -halfDx) {
            pos.x = -halfDx;
        } else if (pos.y < -halfDy) {
            pos.y = -halfDy;
        } else if (pos.y > halfDy) {
            pos.y = halfDy;
        }

        return pos;
    }
}
