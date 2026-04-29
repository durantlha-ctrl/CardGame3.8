import * as cc from "cc";
const { ccclass, property } = cc._decorator;

/**
 * 通用节点动画基类。
 * 把项目里反复出现的"呼吸/缩放/淡入淡出/顶部弹出"等 tween 动作封装成一组方法，
 * 子类（如 winRootNode）继承以后可以通过 nodeAction / showAction / hideAction
 * 用名字来分发调用，方便配在编辑器里。
 */
@ccclass
export default class baseNodeAction extends cc.Component {
    private getOpacity(node: cc.Node): cc.UIOpacity {
        let opacity = node.getComponent(cc.UIOpacity) as cc.UIOpacity | null;
        if (!opacity) opacity = node.addComponent(cc.UIOpacity);
        return opacity;
    }

    /** 动画名常量集合，方便外部以字符串方式调用。 */
    actionType: { [key: string]: string } = {
        breathAction: "breathAction",
        minbreathAction: "minbreathAction",
        upanddownAction: "upanddownAction",
        rotateAction: "rotateAction",
        fadeAction: "fadeAction",
        scaleSmallHide: "scaleSmallHide",
        moveHide: "moveHide",
        fadeOut: "fadeOut",
        scaleBigShow: "scaleBigShow",
        moveShow: "moveShow",
        fadeIn: "fadeIn",
        showTopPopUp: "showTopPopUp",
        itemShowScaleBig: "itemShowScaleBig",
        angleChange: "angleChange",
    };

    hideAction(name: string, target: cc.Node, callback?: () => void): void {
        (this as any)[name](target, callback);
    }

    showAction(name: string, target: cc.Node, callback?: () => void): void {
        (this as any)[name](target, callback);
    }

    nodeAction(name: string, target: cc.Node): void {
        (this as any)[name](target);
    }

    /** 大幅度呼吸动画（横向缩放更明显），默认无限循环。 */
    breathAction(node: cc.Node): void {
        const baseScale = node.scale;
        const sx = baseScale.x;
        const sy = baseScale.y;
        cc.tween(node)
            .sequence(
                cc.tween().to(1.2, { scale: new cc.Vec3(sx + 0.2, sy + 0.1, baseScale.z) }, { easing: "sineOut", number: 1.3 } as any),
                cc.tween().to(0.5, { scale: new cc.Vec3(sx + 0.18, sy + 0.16, baseScale.z) }),
                cc.tween().to(0.8, { scale: baseScale }, { easing: "sineIn", number: 1.3 } as any),
            )
            .repeatForever()
            .start();
    }

    /** 持续旋转 360°，主要用于 loading / 高亮提示。 */
    rotateAction(node: cc.Node): void {
        cc.tween(node)
            .sequence(cc.tween().by(3, { angle: -180 }), cc.tween().by(3, { angle: -180 }))
            .repeatForever()
            .start();
    }

    /** 重复淡入淡出。 */
    fadeAction(node: cc.Node): void {
        cc.Tween.stopAllByTarget(node);
        const opacity = this.getOpacity(node);
        cc.tween(opacity)
            .sequence(cc.tween().to(0.6, { opacity: 0 }), cc.tween().to(0.6, { opacity: 255 }))
            .repeatForever()
            .start();
    }

    /** 小幅度呼吸动画。 */
    minbreathAction(node: cc.Node): void {
        const baseScale = node.scale;
        const sx = baseScale.x;
        const sy = baseScale.y;
        cc.tween(node)
            .sequence(
                cc.tween().to(1.2, { scale: new cc.Vec3(sx + 0.1, sy + 0.05, baseScale.z) }, { easing: "sineOut", number: 1.3 } as any),
                cc.tween().to(0.5, { scale: new cc.Vec3(sx + 0.09, sy + 0.08, baseScale.z) }),
                cc.tween().to(0.8, { scale: baseScale }, { easing: "sineIn", number: 1.3 } as any),
            )
            .repeatForever()
            .start();
    }

    /** 道具展示用：从极小弹出到指定缩放，并附带轻微抖动。 */
    itemShowScaleBig(node: cc.Node, targetScale: number, callback?: () => void): void {
        cc.Tween.stopAllByTarget(node);
        node.setScale(new cc.Vec3(0.1, 0.1, 1));
        cc.tween(node)
            .to(0.2, { scale: targetScale }, { easing: "sineIn", number: 5 } as any)
            .to(0.1, { angle: 5 })
            .to(0.2, { angle: -5 })
            .to(0.1, { angle: 3 })
            .to(0.1, { angle: 0 })
            .call(() => {
                if (callback) callback();
            })
            .start();
    }

    /** 在 ±5° 之间持续摆动。 */
    angleChange(node: cc.Node): void {
        node.angle = -5;
        cc.tween(node)
            .sequence(
                cc.tween().to(1, { angle: 5 }, { easing: "sineOut" } as any),
                cc.tween().to(1, { angle: -5 }, { easing: "sineInOut" } as any),
            )
            .repeatForever()
            .start();
    }

    /** 上下浮动。 */
    upanddownAction(node: cc.Node): void {
        cc.tween(node)
            .sequence(
                cc.tween().by(1, { y: 15 }, { easing: "sineOut" } as any),
                cc.tween().by(0.8, { y: -15 }, { easing: "sineInOut" } as any),
            )
            .repeatForever()
            .start();
    }

    /** 弹出展示：从 0 缩放 + 透明 -> 1 + 不透明。 */
    scaleBigShow(node: cc.Node, _arg: any, callback?: () => void): void {
        const opacity = this.getOpacity(node);
        node.setScale(0.5, 0.5, 1);
        opacity.opacity = 0;
        node.setScale(new cc.Vec3(0, 0, 1));
        cc.Tween.stopAllByTarget(node);
        cc.tween(node)
            .parallel(
                cc.tween().sequence(cc.tween().to(0.2, { scale: new cc.Vec3(1.1, 1.1, 1.1) }), cc.tween().to(0.1, { scale: new cc.Vec3(1, 1, 1) })),
                cc.tween(opacity).to(0.2, { opacity: 255 }),
            )
            .call(() => {
                if (callback) callback();
            })
            .start();
    }

    /** 缩小消失。 */
    scaleSmallHide(node: cc.Node, _arg: any, callback?: () => void): void {
        const opacity = this.getOpacity(node);
        cc.Tween.stopAllByTarget(node);
        cc.tween(node)
            .parallel(
                cc.tween().sequence(cc.tween().to(0.1, { scale: new cc.Vec3(1.1, 1.1, 1.1) }), cc.tween().to(0.2, { scale: new cc.Vec3(0, 0, 1) })),
                cc.tween(opacity).to(0.2, { opacity: 0 }),
            )
            .call(() => {
                if (callback) callback();
            })
            .start();
    }

    /** 移动到指定位置后回收。 */
    moveHide(node: cc.Node, target: cc.Vec2 | cc.Vec3, callback?: () => void, easing?: string): void {
        if (easing == null || easing === "") {
            easing = "backIn";
        }
        cc.Tween.stopAllByTarget(node);
        cc.tween(node)
            .to(0.7, { position: target as cc.Vec3 }, { easing } as any)
            .call(() => {
                if (callback) callback();
            })
            .start();
    }

    /** 从外部位置滑入到 target。 */
    moveShow(node: cc.Node, target: cc.Vec2 | cc.Vec3, callback?: () => void, easing?: string): void {
        if (easing == null || easing === "") {
            easing = "backOut";
        }
        cc.Tween.stopAllByTarget(node);
        cc.tween(node)
            .to(0.7, { position: target as cc.Vec3 }, { easing } as any)
            .call(() => {
                if (callback) callback();
            })
            .start();
    }

    /** 渐显，并在结束时回调。 */
    fadeIn(node: cc.Node, _arg: any, callback?: () => void): void {
        const opacity = this.getOpacity(node);
        opacity.opacity = 0;
        cc.tween(opacity)
            .to(0.6, { opacity: 255 }, { easing: "sineIn" } as any)
            .call(() => {
                if (callback) callback();
            })
            .start();
    }

    /** 渐隐，并在结束时回调。 */
    fadeOut(node: cc.Node, _arg: any, callback?: () => void): void {
        const opacity = this.getOpacity(node);
        cc.tween(opacity)
            .to(0.5, { opacity: 0 }, { easing: "sineIn" } as any)
            .call(() => {
                if (callback) callback();
            })
            .start();
    }

    /** 顶部下拉弹出：从屏幕顶部下落到指定位置。 */
    showTopPopUp(node: cc.Node, target: cc.Vec2 | cc.Vec3, callback?: () => void): void {
        const visible = cc.view.getVisibleSize();
        node.setPosition(cc.v3(0, visible.height));
        cc.Tween.stopAllByTarget(node);
        cc.tween(node)
            .to(1, { position: target as cc.Vec3 }, { easing: "backOut" } as any)
            .call(() => {
                if (callback) callback();
            })
            .start();
    }
}
