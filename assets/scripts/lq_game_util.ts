// @ts-nocheck
import "./cocos24-compat";
import * as cc from "cc";
/**
 * lq 框架内的游戏通用工具方法。
 * 主要包含：图片缓存加载、Canvas 适配策略、节点路径查找、延时等待等。
 */
export class LQGameUtil {
    /** 远程图片缓存：URL -> SpriteFrame。 */
    static image_cache: { [url: string]: cc.SpriteFrame } = {};

    /**
     * 加载远程 PNG 并转换成 SpriteFrame，命中缓存时直接返回。
     * @param url           图片地址
     * @param callback      回调 (success, spriteFrame)
     * @param useCache      是否写入缓存（默认 true）
     */
    static get_image(
        url: string,
        callback: (success: boolean, frame: cc.SpriteFrame | undefined) => void,
        useCache: boolean = true,
    ): void {
        if (!url || url === "") {
            callback(false, undefined);
            return;
        }

        if (LQGameUtil.image_cache[url]) {
            callback(true, LQGameUtil.image_cache[url]);
            return;
        }

        cc.loader.load(
            { url, type: "png" },
            (err: Error, texture: any) => {
                if (err) {
                    console.error("err:" + err);
                    callback(false, undefined);
                    return;
                }
                const frame = new cc.SpriteFrame(texture);
                callback(true, frame);
                if (useCache) {
                    LQGameUtil.image_cache[url] = frame;
                }
            },
        );
    }

    /**
     * 根据可视区域宽高比决定 cc.Canvas 用 fitWidth 还是 fitHeight。
     * @param canvas      目标 cc.Canvas
     * @param designWidth 设计分辨率宽
     * @param designHeight 设计分辨率高
     */
    static canvas_policy(canvas: cc.Canvas, designWidth: number, designHeight: number): boolean {
        const rect = cc.visibleRect;
        if (rect.height / rect.width > designHeight / designWidth) {
            canvas.fitHeight = false;
            canvas.fitWidth = true;
        } else {
            canvas.fitHeight = true;
            canvas.fitWidth = false;
        }
        return canvas.fitHeight;
    }

    /**
     * 沿父节点链累乘指定属性值（用于把局部缩放转成"世界"缩放等场景）。
     * @param node 起点节点
     * @param data { key, value } 容器；value 会被原地修改成累乘结果
     */
    static recursion_node_property(node: cc.Node, data: { key: string; value: number }): void {
        if (node.parent) {
            data.value *= (node.parent as any)[data.key];
            LQGameUtil.recursion_node_property(node.parent, data);
        }
    }

    /**
     * 通过 "Canvas/A/B/C" 形式的路径查找节点。
     */
    static find_node(path: string): cc.Node | void {
        if (!path || path.length <= 0) {
            console.warn("路径不正确");
            return;
        }

        const parts = path.split("/");
        let current = cc.find(parts[0]);
        if (!current) {
            console.warn("没找到节点:" + parts[0]);
            return;
        }

        for (let i = 1; i < parts.length; i++) {
            const child = current.getChildByName(parts[i]);
            if (!child) {
                console.warn("没找到节点:" + parts[i]);
                return;
            }
            current = child;
        }
        return current;
    }

    /** 等待若干秒后 resolve 的 Promise，便于 async/await 用法。 */
    static wait(seconds: number): Promise<void> {
        return new Promise<void>((resolve) => {
            cc.tween(cc.director.getScene())
                .delay(seconds)
                .call(() => {
                    resolve();
                })
                .start();
        });
    }

    /**
     * 把动画 clip 中所有 position 关键帧整体偏移 / 翻转。
     * @param clip   cc.AnimationClip
     * @param offset 整体平移
     * @param flipX  是否水平翻转
     * @param flipY  是否垂直翻转
     */
    static set_clip(clip: any, offset: cc.Vec2, flipX: boolean, flipY: boolean): void {
        const transformPoints = (points: number[]) => {
            for (let i = 0; i < points.length; i++) {
                if (i % 2 === 0) {
                    if (flipX) points[i] = -points[i];
                    points[i] += offset.x;
                } else {
                    if (flipY) points[i] = -points[i];
                    points[i] += offset.y;
                }
            }
        };

        const positionFrames: any[] = clip.curveData.props.position;
        for (let i = 0; i < positionFrames.length; i++) {
            const motionPath = positionFrames[i].motionPath;
            const value = positionFrames[i].value;

            if (motionPath) {
                for (let j = 0; j < motionPath.length; j++) {
                    transformPoints(motionPath[j]);
                }
            }
            transformPoints(value);
        }
    }

    /**
     * 让 Layout 的子节点循环滚动（横向 / 纵向自适应）。
     * @param layout Layout 组件
     * @param speed  完成一轮所需秒数（默认 50s）
     */
    static scroll_layout(layout: cc.Layout, speed: number = 50): void {
        layout.updateLayout();
        const length = layout.type === cc.Layout.Type.HORIZONTAL ? layout.node.width : layout.node.height;
        const duration = length / speed;

        if (layout.type === cc.Layout.Type.HORIZONTAL) {
            const dx = layout.node.anchorX === 1 ? 0.5 * layout.node.width : -0.5 * layout.node.width;
            layout.node.runAction(
                cc.repeatForever(
                    cc.sequence(
                        cc.moveBy(duration, cc.v2(dx, 0)),
                        cc.callFunc(() => {
                            layout.node.x -= dx;
                        }),
                    ) as any,
                ),
            );
        } else if (layout.type === cc.Layout.Type.VERTICAL || layout.type === cc.Layout.Type.GRID) {
            const dy = layout.node.anchorY === 1 ? 0.5 * layout.node.height : -0.5 * layout.node.height;
            layout.node.runAction(
                cc.repeatForever(
                    cc.sequence(
                        cc.moveBy(duration, cc.v2(0, dy)),
                        cc.callFunc(() => {
                            layout.node.y -= dy;
                        }),
                    ) as any,
                ),
            );
        }
    }
}
