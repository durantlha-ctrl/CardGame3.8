// @ts-nocheck
import * as cc from "cc";
import IosApi from "./IosApi";

interface CreateWebViewOptions {
    url: string;
    width: number;
    height: number;
    parent?: cc.Node | null;
}

interface CreateBtnOptions {
    btnUrl?: string;
    url?: string;
    width: number;
    height: number;
    x: number;
    y: number;
    callBack?: () => void;
}

interface CreateTextBtnOptions {
    str: string;
    pos: cc.Vec2;
    color?: string;
}

/**
 * Android 平台 SDK 桥接（单例）。
 * 在原生 Android 环境下通过 jsb.reflection 调用 Java 层；其它平台多为空实现。
 */
export default class AndroidApi {
    static instance: AndroidApi | null = null;

    enabled: boolean = false;
    isCreating: boolean = false;
    channel: string = "";
    javaUrl: string = "org/cocos2dx/javascript/jcjSdk/jsCallJavaMager";
    isRelease: boolean = true;
    closeBtnShowTime: number = 0;
    gameChaPingInterval_233: number = 500;

    callback: (() => void) | null = null;
    failCallBack: (() => void) | null = null;
    private t: number = 0;
    private e: number = 0;

    static get(): AndroidApi {
        if (AndroidApi.instance == null) {
            AndroidApi.instance = new AndroidApi();
        }
        return AndroidApi.instance;
    }

    reLoadVideo(): void {}
    private setNodeSize(node: cc.Node, width: number, height: number): void {
        let ui = node.getComponent(cc.UITransform) as cc.UITransform | null;
        if (!ui) ui = node.addComponent(cc.UITransform) as cc.UITransform;
        ui.setContentSize(width, height);
    }

    private getNodeSize(node: cc.Node): cc.Size {
        const ui = node.getComponent(cc.UITransform) as cc.UITransform | null;
        return ui ? ui.contentSize : cc.size(0, 0);
    }

    createInterstitialAd(): void {}

    showInterstitialAd(): void {
        this.showAd(1);
    }

    showInterstitialAd2(): void {
        this.showAd(7);
    }

    showBanner(): void {
        this.showAd(2);
    }

    hideBanner(): void {
        this.showAd(3);
    }

    showVideoAd(callback: () => void, failCallBack?: () => void): void {
        this.callback = callback;
        if (failCallBack) {
            this.failCallBack = failCallBack;
        }
        this.showAd(4);
    }

    showNativeAdType(): void {
        this.showAd(6);
    }

    showAd(adType: number): void {
        switch (adType) {
            case 1:
                console.log("插屏广告类型");
                break;
            case 2:
                console.log("显示banner");
                break;
            case 3:
                console.log("隐藏banner");
                break;
            case 4:
                console.log("激励视频");
                break;
            case 6:
                console.log("原生广告");
                break;
            case 7:
                console.log("独立控制插屏广告");
                break;
        }
        this.t = new Date().getTime();
        if (cc.sys.os === cc.sys.OS.ANDROID && cc.sys.isNative) {
            (jsb as any).reflection.callStaticMethod(this.javaUrl, "callShowAd", "(I)V", adType);
        }
    }

    runCallBack(): void {
        this.e = new Date().getTime();
        // 真实生效时间 > 12s 才认为视频被完整观看，避免快速回调被误判。
        if (this.e - this.t > 12000) {
            if (this.callback) {
                this.callback();
            }
            this.callback = null;
        }
    }

    runFailCallBack(): void {
        if (this.failCallBack) {
            this.failCallBack();
        }
        this.failCallBack = null;
    }

    oppoMore(): void {
        if (cc.sys.os === cc.sys.OS.ANDROID && cc.sys.isNative) {
            (jsb as any).reflection.callStaticMethod(this.javaUrl, "oppoJumpMore", "()V");
        }
    }

    showToast(msg: string, _icon: string = "none", _duration: number = 2000): void {
        cc.game.emit("tip", msg);
    }

    loadVideoAd(): void {}
    onShareAppMessage(): void {}
    onShareAppVideo(): void {}
    openAwemeUserProfile(): void {}
    onShow(): void {}
    showShareMenu(): void {}
    startRecordVideo(): void {}
    clearVideo(): void {}
    stopRecordVideo(): void {}
    isRecordVideo(): boolean {
        return this.isCreating;
    }
    setFrameRate(): void {}
    isPlatform(): boolean {
        return true;
    }
    loadRecordVideo(): void {}
    reportAnalytics(): void {}

    /**
     * 在指定父节点上挂出"用户协议 / 隐私协议 / 客服 QQ"按钮。
     */
    showXieYiAndYongHuBtn(parent: cc.Node): void {
        const self = this;

        AndroidApi.get().createTextBtn(
            parent,
            { str: "《用户协议》", pos: cc.v2(-110, -190) },
            () => {
                console.log("用户协议");
                const channel = AndroidApi.get().sendJavaGetChannel();
                if (
                    channel === "ShanWan" ||
                    channel === "7723" ||
                    channel === "XiaZaiZhan" ||
                    channel === "XiaZaiZhan2" ||
                    channel === "XiaZaiZhan3" ||
                    channel === "XiaZaiZhan4"
                ) {
                    AndroidApi.get().open("");
                } else if (channel === "MoMoYu") {
                    self.showMoMoYuXieYi(1);
                } else {
                    AndroidApi.get().open("");
                }
            },
        );

        AndroidApi.get().createTextBtn(
            parent,
            { str: "《隐私协议》", pos: cc.v2(110, -190) },
            () => {
                console.log("隐私协议");
                const channel = AndroidApi.get().sendJavaGetChannel();
                if (channel === "233") {
                    AndroidApi.get().open("");
                } else if (
                    channel === "ShanWan" ||
                    channel === "7723" ||
                    channel === "XiaZaiZhan" ||
                    channel === "XiaZaiZhan2" ||
                    channel === "XiaZaiZhan3" ||
                    channel === "XiaZaiZhan4"
                ) {
                    AndroidApi.get().open("");
                } else if (channel === "MoMoYu") {
                    self.showMoMoYuXieYi(2);
                } else {
                    AndroidApi.get().open("");
                }
            },
        );

        const qqNode = new cc.Node();
        labelColor(qqNode, "#32130D");
        qqNode.y = -130;
        qqNode.parent = parent;
        const label = qqNode.addComponent(cc.Label);
        label.fontSize = 30;
        label.lineHeight = 30;
        const channel = AndroidApi.get().sendJavaGetChannel();
        if (channel !== "taptap" && (channel === "VIVO" || channel === "OPPO")) {
            label.string = "客服QQ：3356565961";
        }
    }

    /**
     * 拉取后台广告配置 JSON，并下发到 Java 层。
     */
    loadAdConfig(): void {
        if (!(cc.sys.os === cc.sys.OS.ANDROID && cc.sys.isNative)) {
            return;
        }
        let path = (jsb as any).reflection.callStaticMethod(this.javaUrl, "getJsonPath", "()Ljava/lang/String;");
        if (path == null || path === "") {
            return;
        }
        path += ".json?time=" + new Date().getTime();
        console.log("请求path:" + path);

        cc.assetManager.loadRemote(path, cc.JsonAsset, (err: any, asset: cc.JsonAsset) => {
            if (err) {
                console.log("加载远程广告配置失败 err:" + err);
                return;
            }
            const cfg = asset.json;
            const cfgStr = JSON.stringify(cfg);
            console.log("读取到的json:" + cfgStr);
            if (cfg.fanhui_time != null) {
                console.log("设置按钮延迟时间:", cfg.fanhui_time);
                this.closeBtnShowTime = cfg.fanhui_time;
            }
            if (cfg.gameChaPingInterval != null) {
                console.log("设置间隔时间 ", cfg.gameChaPingInterval);
                this.gameChaPingInterval_233 = cfg.gameChaPingInterval;
            }
            if (cc.sys.os === cc.sys.OS.ANDROID && cc.sys.isNative) {
                (jsb as any).reflection.callStaticMethod(
                    this.javaUrl,
                    "initAdConfig",
                    "(Ljava/lang/String;)V",
                    cfgStr,
                );
            }
        });
    }

    /**
     * 打开外部 URL。iOS 走 Native 桥，其它平台用内嵌 WebView。
     */
    open(url: string): void {
        console.log("url:", url);
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS.IOS) {
            (jsb as any).reflection.callStaticMethod(IosApi.get().ocUrl, "showUrl:", url);
            return;
        }
        const winSize = cc.view.getVisibleSize();
        this.createWebView(
            {
                url: url + "?time=" + new Date().getTime(),
                width: winSize.width,
                height: winSize.height - 70,
                parent: null,
            },
            {
                btnUrl: "texture/androidViewCloseBtn",
                width: 50,
                height: 50,
                x: winSize.width / 2 - 25 - 10,
                y: winSize.height / 2 - 25 - 15,
            },
        );
    }

    createWebView(viewOpts: CreateWebViewOptions, btnOpts: CreateBtnOptions): void {
        const root = new cc.Node();
        this.setNodeSize(root, viewOpts.width, viewOpts.height);
        root.parent = viewOpts.parent != null ? (viewOpts.parent as cc.Node) : cc.find("Canvas")!;

        const webNode = new cc.Node();
        this.setNodeSize(webNode, viewOpts.width, viewOpts.height);
        webNode.parent = root;
        webNode.y = -35;
        webNode.addComponent(cc.WebView).url = viewOpts.url;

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

    createMask(_parent: cc.Node): void {}

    createBtn(parent: cc.Node, opts: CreateBtnOptions): void {
        const node = new cc.Node();
        this.setNodeSize(node, opts.width, opts.height);
        node.x = opts.x;
        node.y = opts.y;
        node.parent = parent;

        const sprite = node.addComponent(cc.Sprite);
        cc.resources.load(opts.url!, cc.SpriteFrame, (err: any, frame: cc.SpriteFrame) => {
            if (err) {
                console.log("按钮加载错误 err:" + err);
            } else {
                sprite.spriteFrame = frame;
                this.setNodeSize(node, opts.width, opts.height);
            }
        });

        if (opts.callBack) {
            node.once(cc.Node.EventType.TOUCH_END, opts.callBack);
        }
    }

    /**
     * 创建一个带下划线的纯文本按钮（用于"用户协议"等）。
     */
    createTextBtn(parent: cc.Node, opts: CreateTextBtnOptions, callback: () => void): void {
        const node = new cc.Node();
        node.setPosition(opts.pos as any);
        node.parent = parent;
        const label = node.addComponent(cc.Label);
        label.fontSize = 28;
        label.string = opts.str;
        label.color = cc.Color.fromHEX(new cc.Color(), opts.color ? opts.color : "#51AAF6");
        node.on(cc.Node.EventType.TOUCH_END, callback, this);
    }

    /**
     * 取得当前 Android SDK 渠道；首次调用会缓存结果。
     * iOS 平台直接返回 "IOS"。
     */
    sendJavaGetChannel(): string {
        if (this.channel === "" && cc.sys.os === cc.sys.OS.ANDROID && cc.sys.isNative) {
            this.channel = (jsb as any).reflection.callStaticMethod(
                this.javaUrl,
                "getSdkChannel",
                "()Ljava/lang/String;",
            );
            console.log("sdk渠道:", this.channel);
        } else if (this.channel === "" && cc.sys.os === cc.sys.OS.IOS && cc.sys.isNative) {
            this.channel = "IOS";
            console.log("sdk渠道:", this.channel);
        }
        return this.channel;
    }

    showMoMoYuXieYi(type: number): void {
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS.ANDROID) {
            (jsb as any).reflection.callStaticMethod(
                AndroidApi.get().javaUrl,
                "showMoMoYuXieYi",
                "(I)V",
                type,
            );
        }
    }
}

window.AndroidAd = AndroidApi.get();

function labelColor(node: cc.Node, hex: string): void {
    const label = (node.getComponent(cc.Label) as cc.Label | null) || (node.addComponent(cc.Label) as cc.Label);
    label.color = cc.Color.fromHEX(new cc.Color(), hex);
}
