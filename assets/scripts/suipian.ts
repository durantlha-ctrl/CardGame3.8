import * as cc from "cc";
import winRootNode from "./winRootNode";

const { ccclass } = cc._decorator;

/**
 * 卡牌"碎片"特效。
 *
 * 用一张 3x3 的整图（image/card/丧尸）切出 9 块小碎片；
 * 每块根据 number 的值取其中一格，然后向某个方向（_vector 主控速度）
 * 抛出去并旋转、淡出。
 */
@ccclass
export default class suipian extends winRootNode {
    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(args?: { pos: cc.Vec2 | cc.Vec3; number: number; _vector: number }, ..._rest: any[]): void {
        this.init(args.pos, args.number, args._vector);
    }

    onClose(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onClear(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    start(...args: any[]): void {
    }

    init(pos?: cc.Vec2 | cc.Vec3, sliceIndex?: number, baseSpeed?: number, ..._rest: any[]): void {
        this.node.setPosition(pos as any);
        this.node.angle = 0;
        this.node.opacity = 255;

        const sprite = this.node.getComponent(cc.Sprite);
        sprite.spriteFrame = null;

        const path = "image/card/丧尸";
        cc.resources.load(path, cc.Texture2D, (err, tex) => {
            if (err) {
                console.error("爆炸特效图片没找到", path);
                return;
            }
            if (!this.node) {
                return;
            }

            let offsetX = 0;
            let offsetY = 0;
            const cellW = (tex as cc.Texture2D).width / 3;
            const cellH = (tex as cc.Texture2D).height / 3;

            switch (sliceIndex) {
                case 0: offsetX = 0;          offsetY = 0; break;
                case 1: offsetX = cellW;      offsetY = 0; break;
                case 2: offsetX = 2 * cellW;  offsetY = 0; break;
                case 3: offsetX = 0;          offsetY = cellH; break;
                case 4: offsetX = cellW;      offsetY = cellH; break;
                case 5: offsetX = 2 * cellW;  offsetY = cellH; break;
                case 6: offsetX = 0;          offsetY = 2 * cellH; break;
                case 7: offsetX = cellW;      offsetY = 2 * cellH; break;
                case 8: offsetX = 2 * cellW;  offsetY = 2 * cellH; break;
            }

            const rect = new cc.Rect(offsetX, offsetY, cellW, cellH);
            const frame = new cc.SpriteFrame(tex as cc.Texture2D, rect);
            sprite.spriteFrame = frame;

            const dx = offsetX - (tex as cc.Texture2D).width / 3;
            const dy = -(offsetY - (tex as cc.Texture2D).height / 3);
            this.node.setPosition(this.node.x + dx, this.node.y + dy);

            const v = baseSpeed;
            const moveX = dx < 0
                ? -(Math.random() * v + v)
                : (dx === 0 ? Math.random() * v - v : Math.random() * v + v);
            const moveY = dy < 0
                ? -(Math.random() * v + v)
                : (dy === 0 ? Math.random() * v - v : Math.random() * v + v);

            let rotX = 180 * Math.random() + 90;
            if (Math.random() < 0.5) rotX = -rotX;

            let rotY = 180 * Math.random() + 90;
            if (Math.random() < 0.5) rotY = -rotY;

            let rotZ = 180 * Math.random() + 90;
            if (Math.random() < 0.5) rotZ = -rotZ;

            cc.tween(this.node)
                .by(1, {
                    position: cc.v3(moveX, moveY),
                    opacity: -255,
                    eulerAngles: cc.v3(rotX, rotY, rotZ),
                }, { easing: "quadOut" } as any)
                .call(() => {})
                .start();
        });
    }
}
