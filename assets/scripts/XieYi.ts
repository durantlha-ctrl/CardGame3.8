import "./cocos24-compat";
import * as cc from "cc";
import AndroidApi from "./AndroidApi";
import IosApi from "./IosApi";

const { ccclass } = cc._decorator;

/**
 * 启动用户协议页（Android/iOS 等渠道审核合规页面）。
 *
 * - 同意 → 根据渠道走实名（showShiMing）或直接进热更（showHotUpdate）；
 * - 拒绝 → 退出游戏；
 * - 用户/隐私协议在 ShanWan 等小渠道直接打开 WebView，
 *   MoMoYu 走原生提供的 showMoMoYuXieYi。
 */
@ccclass
export default class XieYi extends cc.Component {
    clickJuJueNum: number = 0;

    click_tongyi(...args: any[]): void {
        cc.sys.localStorage.setItem("tongYiXieYi", "yes");
        const channel = AndroidApi.get().sendJavaGetChannel();
        if (
            channel === "VIVO" ||
            channel === "OPPO" ||
            channel === "IOS" ||
            channel === "MoMoYu" ||
            channel === "tongyong"
        ) {
            this.showHotUpdate();
        } else {
            this.showShiMing();
        }
        this.node.active = false;
    }

    click_jujue(...args: any[]): void {
        cc.game.end();
    }

    click_yonghu(...args: any[]): void {
        const channel = AndroidApi.get().sendJavaGetChannel();
        if (
            channel === "ShanWan" ||
            channel === "7723" ||
            channel === "XiaZaiZhan" ||
            channel === "XiaZaiZhan2" ||
            channel === "XiaZaiZhan3" ||
            channel === "XiaZaiZhan4"
        ) {
            this.open("");
        } else if (channel === "MoMoYu") {
            (AndroidApi.get() as any).showMoMoYuXieYi(1);
        } else {
            this.open("");
        }
    }

    click_yinsi(...args: any[]): void {
        const channel = AndroidApi.get().sendJavaGetChannel();
        if (
            channel === "ShanWan" ||
            channel === "7723" ||
            channel === "XiaZaiZhan" ||
            channel === "XiaZaiZhan2" ||
            channel === "XiaZaiZhan3" ||
            channel === "XiaZaiZhan4"
        ) {
            this.open("");
        } else if (channel === "MoMoYu") {
            (AndroidApi.get() as any).showMoMoYuXieYi(2);
        } else {
            this.open("");
        }
    }

    open(url?: string, ..._rest: any[]): void {
        console.log("url:", url);
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_IOS) {
            (IosApi.get() as any).open(url);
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
            }
        );
    }

    createWebView(
        webOpts: { url: string; width: number; height: number; parent: cc.Node | null },
        btnOpts: { btnUrl: string; width: number; height: number; x: number; y: number }
    ): void {
        const root = new cc.Node();
        root.width = webOpts.width;
        root.height = webOpts.height;
        root.parent = webOpts.parent != null ? webOpts.parent : cc.find("Canvas");

        const webNode = new cc.Node();
        webNode.width = webOpts.width;
        webNode.height = webOpts.height;
        webNode.parent = root;
        webNode.y = -35;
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

    createMask(...args: any[]): void {}

    createBtn(
        parent: cc.Node,
        opts: { url: string; width: number; height: number; x: number; y: number; callBack: () => void }
    ): void {
        const btnNode = new cc.Node();
        btnNode.width = opts.width;
        btnNode.height = opts.height;
        btnNode.x = opts.x;
        btnNode.y = opts.y;
        btnNode.parent = parent;

        const sprite = btnNode.addComponent(cc.Sprite);
        cc.resources.load(opts.url, cc.SpriteFrame, (err: any, frame: cc.SpriteFrame) => {
            if (err) {
                console.log("按钮加载错误 err:" + err);
            } else {
                sprite.spriteFrame = frame;
                btnNode.width = opts.width;
                btnNode.height = opts.height;
                console.log("node:", btnNode);
            }
        });
        btnNode.once(cc.Node.EventType.TOUCH_END, opts.callBack);
    }

    showShiMing(...args: any[]): void {
        console.log("发送");
        cc.game.emit("showShiMing");
    }

    showHotUpdate(...args: any[]): void {
        cc.game.emit("shiMingComplete");
    }
}
