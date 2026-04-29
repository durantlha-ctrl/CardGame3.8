import * as cc from "cc";
const { ccclass } = cc._decorator;

/**
 * 单向（从下往上才能穿过）平台。
 *
 * 通过 PhysicsContact 的 `disabled` 标志，在合适的时机让 PhysicsCollider 视为"未发生碰撞"，
 * 从而让 group 为 "lead" 的角色能从下方穿过、又能站在平台上面。
 */
@ccclass
export default class OneSidePlatform extends cc.Component {
    private pointVelPlatform: cc.Vec2 = cc.v2();
    private pointVelOther: cc.Vec2 = cc.v2();
    private relativeVel: cc.Vec2 = cc.v2();
    private relativePoint: cc.Vec2 = cc.v2();

    onLoad(): void {
        this.pointVelPlatform = cc.v2();
        this.pointVelOther = cc.v2();
        this.relativeVel = cc.v2();
        this.relativePoint = cc.v2();
    }

    /**
     * 自定义接触判定（与 onPreSolve 的逻辑一致）：
     * 当对方（group=lead）的 y 在平台之下时，禁用本次接触。
     */
    onPreSolveOneSidedPlatform(contact: any, _self: any, other: any): void {
        if (other.node.y < this.node.y && other.node.group === "lead") {
            contact.disabled = true;
        }
    }

    onBeginContact(contact: any, _self: any, other: any): void {
        let edge = this.node.y + this.node.height / 2;
        if (this.node.y < 0) {
            edge = this.node.y - this.node.height / 2;
        }
        if (other.node.y + 7 < edge && other.node.group === "lead") {
            contact.disabled = true;
        }
    }

    onEndContact(): void {
    }

    onPreSolve(contact: any, _self: any, other: any): void {
        let edge = this.node.y + this.node.height / 2;
        if (this.node.y < 0) {
            edge = this.node.y - this.node.height / 2;
        }
        if (other.node.y + 7 < edge && other.node.group === "lead") {
            contact.disabled = true;
        }
    }
}
