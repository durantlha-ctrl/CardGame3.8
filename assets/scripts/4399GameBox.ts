import * as cc from "cc";
/**
 * 4399 GameBox 平台广告 SDK 桥接（单例）。
 * 仅在 4399 平台运行时 `window.gamebox` 才会存在；其它平台调用方法是空实现/会报错。
 *
 * 暴露到 `window.GameBoxApiAd`，供旧代码访问。
 */
export default class GameBox4399 {
    static instance: GameBox4399 | null = null;

    enabled: boolean = false;
    isCreating: boolean = false;
    channel: string = "";
    javaUrl: string = "";
    isRelease: boolean = true;
    closeBtnShowTime: number = 0;
    gameChaPingInterval_233: number = 500;

    gamebox: any = null;
    videoAd: any = null;
    interstitialAd: any = null;
    bannerAd: any = null;

    callback: (() => void) | null = null;
    failCallBack: (() => void) | null = null;
    private t: number = 0;
    private e: number = 0;

    static get(): GameBox4399 {
        if (GameBox4399.instance == null) {
            GameBox4399.instance = new GameBox4399();
        }
        if (GameBox4399.instance.gamebox == null) {
            GameBox4399.instance.gamebox = (window as any).gamebox;
        }
        return GameBox4399.instance;
    }

    /** 初始化：预加载视频/Banner/插屏。 */
    init(): void {
        console.log("初始化4399广告");
        this.loadVideo();
        this.loadBanner();
        this.loadInterstitialAd();
    }

    loadVideo(): void {
        this.videoAd = this.gamebox.createRewardedVideoAd();
        this.videoAd.load();
        this.videoAd.onLoad((info: any) => console.info("RewardedVideo onLoad" + info));
        this.videoAd.onError((err: any) => console.info("RewardedVideo onError" + err));
        this.videoAd.onClose((res: any) => {
            console.info("RewardedVideo onClose" + res);
            if (res.isEnded && this.callback) {
                this.callback();
            }
        });
        this.videoAd.onCompleted((res: any) => console.info("RewardedVideo onCompleted" + res));
    }

    loadInterstitialAd(): void {
        this.interstitialAd = this.gamebox.createInterstitialAd();
        this.interstitialAd.onLoad((info: any) => console.info("InterstitialAd onLoad" + info));
        this.interstitialAd.onClose((info: any) => console.info("InterstitialAd onClose" + info));
        this.interstitialAd.onError((err: any) => console.info("InterstitialAd onError" + err));
    }

    showInterstitialAd(): void {
        this.interstitialAd.show();
    }

    loadBanner(): void {
        const sysInfo = this.gamebox.getSystemInfoSync();
        const pixelRatio = sysInfo.pixelRatio;
        const width = 320 * pixelRatio;
        const height = 50 * pixelRatio;
        const left = (sysInfo.screenWidth * pixelRatio - width) / 2;
        const top = sysInfo.screenHeight * pixelRatio - height;

        this.bannerAd = this.gamebox.createBannerAd({
            style: { width, height, left, top },
        });
        this.bannerAd.onLoad((info: any) => console.info("Banner onLoad" + info));
        this.bannerAd.onError((err: any) => console.info("Banner onError" + err));
    }

    showBanner(): void {
        this.bannerAd.show();
    }

    hideBanner(): void {
        this.bannerAd.hide();
    }

    showVideoAd(callback: () => void, _enable: boolean = true, failCallBack?: () => void): void {
        this.callback = callback;
        if (failCallBack) {
            this.failCallBack = failCallBack;
        }
        this.t = new Date().getTime();
        this.videoAd.show();
    }

    runCallBack(): void {
        this.e = new Date().getTime();
        // 真实播放时间需要 > 5s 才认为视频被完整观看，避免快速回调被误判。
        if (this.e - this.t > 5000) {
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
}

(window as any).GameBoxApiAd = GameBox4399.get();
