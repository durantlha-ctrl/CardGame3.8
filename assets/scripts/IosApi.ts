// @ts-nocheck
import "./cocos24-compat";
import * as cc from "cc";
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
 * iOS 平台 SDK 桥接（单例）。
 * 与 AndroidApi 类似，但使用 jsb.reflection 调 OC（Objective-C）端方法。
 */
export default class IosApi {
    static instance: IosApi | null = null;

    enabled: boolean = false;
    isCreating: boolean = false;
    channel: string = "";
    ocUrl: string = "jsCallJavaMager";
    isRelease: boolean = true;
    closeBtnShowTime: number = 0;
    isdebug: boolean = false;

    callback: (() => void) | null = null;
    failCallBack: (() => void) | null = null;
    private t: number = 0;
    private e: number = 0;

    static get(): IosApi {
        if (IosApi.instance == null) {
            IosApi.instance = new IosApi();
        }
        return IosApi.instance;
    }

    reLoadVideo(): void {}
    createInterstitialAd(): void {}

    showInterstitialAd(): void {
        this.showAd(1);
    }

    showBanner(): void {
        this.showAd(2);
    }

    hideBanner(): void {
        this.showAd(3);
    }

    showVideoAd(callback: () => void, failCallBack?: () => void): void {
        if (this.isdebug) {
            // 调试模式直接当作播放成功，便于本地排查。
            if (callback) {
                callback();
            }
            return;
        }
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
                console.log("ios插屏广告类型");
                break;
            case 2:
                console.log("ios显示banner");
                break;
            case 3:
                console.log("ios隐藏banner");
                break;
            case 4:
                console.log("ios激励视频");
                break;
            case 6:
                console.log("ios原生广告");
                break;
        }
        this.t = new Date().getTime();
        if (cc.sys.os === cc.sys.OS_IOS && cc.sys.isNative) {
            (jsb.reflection.callStaticMethod as any)(this.ocUrl, "callShowAd:", adType);
        }
    }

    runCallBack(): void {
        this.e = new Date().getTime();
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

    loadAdConfig(): void {
        if (!(cc.sys.os === cc.sys.OS_IOS && cc.sys.isNative)) {
            return;
        }
        // 简单时间戳作为远端 URL，避免 CDN 缓存。
        const remotePath = "" + new Date().getTime();
        cc.assetManager.loadRemote(remotePath, cc.JsonAsset, (err: any, asset: cc.JsonAsset) => {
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
            const fanhuiAd = Number(cfg.fanhui_AD);
            const intervalTime = cfg.interval_time_AD.toFixed(1);
            const yuanshengAd = Number(cfg.yuansheng_mubanxuanran_AD);
            const quanpingAd = Number(cfg.quanpingshiping_AD);
            if (cfg.isdebug != null) {
                this.isdebug = cfg.isdebug;
            }
            if (cc.sys.os === cc.sys.OS_IOS && cc.sys.isNative) {
                (jsb.reflection.callStaticMethod as any)(
                    IosApi.get().ocUrl,
                    "initAdConfig:interval_time_AD:yuansheng_mubanxuanran_AD:quanpingshiping_AD:",
                    fanhuiAd,
                    intervalTime,
                    yuanshengAd,
                    quanpingAd,
                );
            }
        });
    }

    open(url: string): void {
        console.log("url:", url);
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_IOS) {
            jsb.reflection.callStaticMethod(IosApi.get().ocUrl, "showUrl:", url);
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
        root.width = viewOpts.width;
        root.height = viewOpts.height;
        root.parent = viewOpts.parent != null ? (viewOpts.parent as cc.Node) : cc.find("Canvas")!;

        const webNode = new cc.Node();
        webNode.width = viewOpts.width;
        webNode.height = viewOpts.height;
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
        node.width = opts.width;
        node.height = opts.height;
        node.x = opts.x;
        node.y = opts.y;
        node.parent = parent;

        const sprite = node.addComponent(cc.Sprite);
        cc.resources.load(opts.url!, cc.SpriteFrame, (err: any, frame: cc.SpriteFrame) => {
            if (err) {
                console.log("按钮加载错误 err:" + err);
            } else {
                sprite.spriteFrame = frame;
                node.width = opts.width;
                node.height = opts.height;
            }
        });

        if (opts.callBack) {
            node.once(cc.Node.EventType.TOUCH_END, opts.callBack);
        }
    }

    createTextBtn(parent: cc.Node, opts: CreateTextBtnOptions, callback: () => void): void {
        const node = new cc.Node();
        node.color = (cc.Color.BLACK as any).fromHEX(opts.color ? opts.color : "#51AAF6");
        node.setPosition(opts.pos as any);
        node.parent = parent;
        const label = node.addComponent(cc.Label);
        label.fontSize = 28;
        label.enableUnderline = true;
        label.string = opts.str;
        node.on(cc.Node.EventType.TOUCH_END, callback, this);
    }

    sendJavaGetChannel(): string {
        if (this.channel === "" && cc.sys.os === cc.sys.OS_ANDROID && cc.sys.isNative) {
            this.channel = jsb.reflection.callStaticMethod(
                this.ocUrl,
                "getSdkChannel",
                "()Ljava/lang/String;",
            );
            console.log("sdk渠道:", this.channel);
        }
        return this.channel;
    }
}

window.IosApi = IosApi.get();
