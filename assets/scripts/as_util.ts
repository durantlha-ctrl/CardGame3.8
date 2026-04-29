import * as cc from "cc";
/**
 * 原生 / 通用工具集（单例 as_util）。
 *
 * - 通过 jsb.reflection 调 Android/iOS 原生层；
 * - 提供激励视频回调入口（jili_video_reward / jili_video_back 由原生层回调）；
 * - 通用 HTTP/JSON 与 WebView 创建工具。
 *
 * 同时导出 ad_type 枚举给原生 callShowAd 用，并把 as_util 挂到 window 上。
 */

export enum ad_type {
    quanping = 0,
    chaping = 1,
    jili = 2,
    back_ui = 3,
    show_banner = 4,
    hide_banner = 5,
    kaiping = 6,
    yinsi = 100,
    yonghu = 101,
}

class AsUtil {
    private static _instace: AsUtil | null = null;

    iosClassPath: string = "jsCallJavaMager";
    video_callback: (() => void) | null = null;

    static get Instance(): AsUtil {
        if (!AsUtil._instace) {
            AsUtil._instace = new AsUtil();
        }
        return AsUtil._instace;
    }

    getJsons(url: string): Promise<any> {
        console.log("----------------getJsons url:", url);
        return new Promise<any>((resolve) => {
            const xhr = new XMLHttpRequest();
            xhr.onreadystatechange = () => {
                if (xhr.readyState === 4 && xhr.status >= 200 && xhr.status < 400) {
                    resolve(JSON.parse(xhr.responseText));
                } else if (xhr.readyState === 4 && xhr.status !== 200) {
                    console.error("jss网络请求错了啊");
                    console.log("jss readyState", xhr.readyState);
                    console.log("jss status", xhr.status);
                    console.log("jss 地址", url);
                    resolve(null);
                }
            };
            xhr.open("GET", url, true);
            xhr.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
            xhr.send();
        });
    }

    show_jili_video(callback?: () => void): void {
        console.log("显示激励视频类型");
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS.ANDROID) {
            if (callback) this.video_callback = callback;
            ((jsb as any).reflection.callStaticMethod as any)(
                "org/cocos2dx/javascript/jcjSdk/jsCallJavaMager",
                "callShowAd",
                "(I)V",
                4
            );
        } else if (cc.sys.isNative && cc.sys.os === cc.sys.OS.IOS) {
            if (callback) this.video_callback = callback;
            (((jsb as any).reflection.callStaticMethod) as any)(this.iosClassPath, "callShowAd:", 4);
        } else if (callback) {
            callback();
        }
    }

    jili_video_reward(): void {
        console.log("激励视频发奖励");
        if (this.video_callback) {
            this.video_callback();
            this.video_callback = null;
        }
    }

    jili_video_back(): void {
        console.log("激励视频被退出");
        this.video_callback = null;
    }

    back_ui(): void {
        console.log("弹出全屏");
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS.ANDROID) {
            (((jsb as any).reflection.callStaticMethod) as any)(
                "org/cocos2dx/javascript/jcjSdk/jsCallJavaMager",
                "callShowAd",
                "(I)V",
                1
            );
        } else if (cc.sys.isNative && cc.sys.os === cc.sys.OS.IOS) {
            (((jsb as any).reflection.callStaticMethod) as any)(this.iosClassPath, "callShowAd:", 1);
        }
    }

    show_banner(): void {
        console.log("显示原生banner");
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS.ANDROID) {
            (((jsb as any).reflection.callStaticMethod) as any)(
                "org/cocos2dx/javascript/jcjSdk/jsCallJavaMager",
                "callShowAd",
                "(I)V",
                2
            );
        } else if (cc.sys.isNative && cc.sys.os === cc.sys.OS.IOS) {
            (((jsb as any).reflection.callStaticMethod) as any)(this.iosClassPath, "callShowAd:", 2);
        }
    }

    hide_banner(): void {
        console.log("隐藏原生banner");
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS.ANDROID) {
            (((jsb as any).reflection.callStaticMethod) as any)(
                "org/cocos2dx/javascript/jcjSdk/jsCallJavaMager",
                "callShowAd",
                "(I)V",
                3
            );
        } else if (cc.sys.isNative && cc.sys.os === cc.sys.OS.IOS) {
            (((jsb as any).reflection.callStaticMethod) as any)(this.iosClassPath, "callShowAd:", 3);
        }
    }

    sendJavaGetChannel(): string {
        let channel = "";
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS.ANDROID) {
            channel = (jsb as any).reflection.callStaticMethod(
                "org/cocos2dx/javascript/jcjSdk/jsCallJavaMager",
                "setSdk",
                "()Ljava/lang/String;"
            );
            console.log("渠道:", channel);
        } else if (cc.sys.isNative && cc.sys.os === cc.sys.OS.IOS) {
            channel = "IOS";
            console.log("渠道:", channel);
        }
        return channel;
    }

    sendJavaGetDeviceId(): string {
        let id = "";
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS.ANDROID) {
            id = (jsb as any).reflection.callStaticMethod(
                "org/cocos2dx/javascript/jcjSdk/jsCallJavaMager",
                "getDeviceId",
                "()Ljava/lang/String;"
            );
            console.log("DeviceId:", id);
        }
        return id;
    }

    open(url: string): void {
        console.log("url:", url);
        const winSize = cc.view.getVisibleSize();
        this.createWebView(
            {
                url: url + "?time=" + new Date().getTime(),
                width: winSize.width,
                height: winSize.height - 50,
                parent: null,
            },
            {
                btnUrl: "image/guanBi",
                width: 40,
                height: 40,
                x: winSize.width / 2 - 25 - 10,
                y: winSize.height / 2 - 25 - 5,
            }
        );
    }

    createWebView(
        webOpts: { url: string; width: number; height: number; parent: cc.Node | null },
        btnOpts: { btnUrl: string; width: number; height: number; x: number; y: number }
    ): void {
        const root = new cc.Node();
        setNodeSize(root, webOpts.width, webOpts.height);
        root.parent = webOpts.parent != null ? webOpts.parent : cc.find("Canvas");
        root.setSiblingIndex(9999);

        const webNode = new cc.Node();
        setNodeSize(webNode, webOpts.width, webOpts.height);
        webNode.parent = root;
        webNode.y = -30;
        webNode.addComponent(cc.WebView).url = webOpts.url;

        this.createMask(root);
        this.createBtn(root, {
            url: btnOpts.btnUrl,
            width: btnOpts.width,
            height: btnOpts.height,
            x: btnOpts.x,
            y: btnOpts.y,
            callBack: () => {
                root.destroy();
            },
        });
    }

    createMask(parent?: cc.Node): void {}

    createBtn(
        parent: cc.Node,
        opts: { url: string; width: number; height: number; x: number; y: number; callBack: () => void }
    ): void {
        const btnNode = new cc.Node();
        setNodeSize(btnNode, opts.width, opts.height);
        btnNode.x = opts.x;
        btnNode.y = opts.y;
        btnNode.parent = parent;

        const sprite = btnNode.addComponent(cc.Sprite);
        cc.resources.load(opts.url, cc.SpriteFrame, (err: any, frame: cc.SpriteFrame) => {
            if (err) {
                console.log("按钮加载错误 err:" + err);
            } else {
                sprite.spriteFrame = frame;
                setNodeSize(btnNode, opts.width, opts.height);
            }
        });
        btnNode.once(cc.Node.EventType.TOUCH_END, opts.callBack);
    }

    createTextBtn(
        parent: cc.Node,
        opts: { color?: string; pos: cc.Vec2 | cc.Vec3; str: string },
        callback: () => void
    ): void {
        const node = new cc.Node();
        node.setPosition(opts.pos as any);
        node.parent = parent;

        const label = node.addComponent(cc.Label);
        label.fontSize = 28;
        label.string = opts.str;
        label.color = cc.Color.fromHEX(new cc.Color(), opts.color ? opts.color : "#51AAF6");

        node.on(cc.Node.EventType.TOUCH_END, callback, this);
    }
}

export const as_util: AsUtil = AsUtil.Instance;
window.as_util = as_util;

function setNodeSize(node: cc.Node, width: number, height: number): void {
    let ui = node.getComponent(cc.UITransform) as cc.UITransform | null;
    if (!ui) ui = node.addComponent(cc.UITransform) as cc.UITransform;
    ui.setContentSize(width, height);
}
