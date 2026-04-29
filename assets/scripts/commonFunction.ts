import * as cc from "cc";
import { _gameStateData } from "./gameDataManager";

/**
 * 通用工具函数（图片加载、UI 适配、数字格式化等）。
 *
 * 历史包袱：原本是 IIFE 暴露的单例对象，已经改成普通类 + 单例实例 commonTool。
 * 直接 import { commonTool } 使用即可。
 */
class CommonTool {
    spriteUrl: string = "image/";
    prefabUrl: string = "prefab/";

    /**
     * 加载本地 SpriteFrame 并赋值给目标节点的 Sprite 组件。
     * @param path 资源相对路径（不含 spriteUrl 前缀）。
     * @param target 目标节点，会校验 activeInHierarchy。
     * @param callback 加载完成回调。
     * @param suffixFlag =3 时尝试加载 card/3/ 子目录下的资源。
     */
    updateSprite(path: string, target: cc.Node, callback?: () => void, suffixFlag: any = null): void {
        if (suffixFlag === undefined) {
            suffixFlag = null;
        }
        if (path.substring(0, 5) === "card/" && suffixFlag === 3) {
            path = path.replace("card/", "card/3/");
        }
        const resourcePath = this.spriteUrl + path;
        cc.resources.load(resourcePath, cc.SpriteFrame, (err, frame) => {
            if (err) {
                // Cocos 3.x 常见路径：image/a/b/spriteFrame（2.4 项目迁移时容易遗漏）
                const spriteFramePath = resourcePath + "/spriteFrame";
                cc.resources.load(spriteFramePath, cc.SpriteFrame, (retryErr, retryFrame) => {
                    if (retryErr) {
                        console.error("------------加载本地图片失败", {
                            inputPath: path,
                            resourcePath,
                            spriteFramePath,
                            error: retryErr,
                            firstError: err,
                        });
                    } else if (target) {
                        const sprite = target.getComponent(cc.Sprite) as cc.Sprite | null;
                        if (!sprite) {
                            console.warn("------------目标节点缺少 Sprite 组件", {
                                inputPath: path,
                                resourcePath,
                                spriteFramePath,
                                targetName: target.name,
                            });
                        } else {
                            sprite.spriteFrame = retryFrame as cc.SpriteFrame;
                        }
                    }
                    if (callback) {
                        callback();
                    }
                });
                return;
            }
            if (target) {
                const sprite = target.getComponent(cc.Sprite) as cc.Sprite | null;
                if (!sprite) {
                    console.warn("------------目标节点缺少 Sprite 组件", {
                        inputPath: path,
                        resourcePath,
                        targetName: target.name,
                    });
                } else {
                    sprite.spriteFrame = frame as cc.SpriteFrame;
                }
            }
            if (callback) {
                callback();
            }
        });
    }

    /** 加载远程图片并赋值给目标节点的 Sprite 组件。 */
    updateHttpSprite(url: string, target: cc.Node): void {
        cc.assetManager.loadRemote(url, (err, asset) => {
            const frame = new cc.SpriteFrame(asset as any);
            const sprite = target.getComponent(cc.Sprite) as cc.Sprite | null;
            if (sprite) sprite.spriteFrame = frame;
        });
    }

    /** 屏幕抖动 0.3 秒后回到原点。 */
    pingmuDouDong(node: cc.Node): void {
        cc.tween(node)
            .sequence(
                cc.tween().by(0.02, { position: cc.v3(4, 4, 0) }),
                cc.tween().by(0.04, { position: cc.v3(-8, -8, 0) }),
                cc.tween().by(0.02, { position: cc.v3(4, 4, 0) }),
            )
            .repeatForever()
            .start();
        const timer = setTimeout(() => {
            cc.Tween.stopAllByTarget(node);
            node.setPosition(0, 0);
            clearTimeout(timer);
        }, 300);
    }

    /** 加载 spine 骨骼到 sp.Skeleton 组件。 */
    loadSpine(skeleton: any, name: string): void {
        new Promise<any>((resolve) => {
            cc.resources.load("meinv/" + name, sp.SkeletonData, (err, data) => {
                if (err) {
                    console.error("骨骼数据加载失败");
                } else {
                    skeleton.skeletonData = data;
                    resolve(data);
                }
            });
        }).then(() => {
            skeleton.setAnimation(0, "daiji", true);
        });
    }

    appLog(...args: any[]): void {
        if (args.length > 1) {
            console.log("🎄🎄🎄🎄🎄🎄🎄🎄:", args[0], ":", args[1]);
        } else {
            console.log("🎄🎄🎄🎄🎄🎄🎄🎄:", args[0]);
        }
    }

    /** 根据视口宽度按比例缩放节点（最大 1）。 */
    fit(node: cc.Node): void {
        const visible = cc.view.getVisibleSize();
        const design = cc.view.getDesignResolutionSize();
        let ratio = visible.width / design.width;
        if (ratio >= 1) {
            ratio = 1;
        }
        node.setScale(ratio, ratio, 1);
    }

    /** 把当前的视口/设计比写到全局 _gameStateData.node_result。 */
    fit_number(): void {
        const visible = cc.view.getVisibleSize();
        const design = cc.view.getDesignResolutionSize();
        let ratio = visible.width / design.width;
        if (ratio >= 1) {
            ratio = 1;
        }
        _gameStateData.node_result = ratio;
    }

    /** 给 cc.Button 添加点击事件。 */
    bindClickEvent(target: cc.Node, component: string, button: cc.Button, handler: string, customData: any = null): void {
        if (customData === undefined) {
            customData = null;
        }
        const event = new cc.Component.EventHandler();
        event.target = target;
        event.component = component;
        event.handler = handler;
        event.customEventData = customData;
        button.clickEvents.push(event);
    }

    /** 节点在父节点中的子级索引。 */
    getChildIndex(node: cc.Node): number | null {
        const parent = node.parent;
        for (let i = 0; i < parent.children.length; i++) {
            if (parent.children[i] === node) {
                return i;
            }
        }
        return null;
    }

    /** 抖音平台的 SDK 版本号。 */
    get_version(): string {
        return tt.env.VERSION || "preview";
    }

    /** 大数字格式化为中文："万 / 亿 / 万亿"。 */
    number_conversion(value: number): string {
        const original = value;
        const abs = Math.abs(value);
        let result = abs + "";

        if (abs >= 1e4 && abs < 1e8) {
            result = (abs / 1e4).toFixed(1) + "万";
        } else if (abs >= 1e8) {
            const yi = abs / 1e8;
            result = abs >= 1e4 && abs < 1e8
                ? (abs / 1e4).toFixed(1) + "万亿"
                : yi.toFixed(1) + "亿";
        } else {
            result = abs + "";
        }

        if (original < 0) {
            result = "-" + result;
        }
        return result;
    }

    /** 把节点 from 的世界坐标换算到节点 to 的本地坐标。 */
    getConvertToWorld(from: cc.Node, to: cc.Node): cc.Vec3 {
        const fromUi = from.parent!.getComponent(cc.UITransform) as cc.UITransform | null;
        const toUi = to.parent!.getComponent(cc.UITransform) as cc.UITransform | null;
        if (!fromUi || !toUi) return cc.v3();
        const world = fromUi.convertToWorldSpaceAR(cc.v3(from.position.x, from.position.y, 0));
        const local = toUi.convertToNodeSpaceAR(world);
        return cc.v3(local.x, local.y);
    }

    /** 当前服务端时间戳（这里直接用本地时间）。 */
    getServerTimeStamp(): number {
        return new Date().getTime();
    }

    /** 把秒数格式化为 mm:ss。 */
    formatSeconds(totalSec: number): string {
        const minutes = Math.floor((totalSec / 60) % 60);
        const minStr = minutes < 10 ? "0" + minutes : minutes + "";
        const seconds = Math.floor(totalSec % 60);
        const secStr = seconds < 10 ? "0" + seconds : seconds + "";
        return (minStr === "00" ? "00:" : minStr + ":") + secStr;
    }

    /** 单位数补零。 */
    addZero(value: number): string | number {
        return value < 10 ? "0" + value : value;
    }
}

export const commonTool: CommonTool = new CommonTool();
