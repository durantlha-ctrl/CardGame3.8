import * as cc from "cc";
import AndroidApi from "./AndroidApi";
import IosApi from "./IosApi";

/**
 * 插屏广告事件封装。
 *
 * - Android / iOS 走 native bridge；
 * - 头条 / 快手小游戏走 SDK 的 createInterstitialAd；
 * - 60 秒一次的展示节流：每次 show 之后过 60 秒才能再次 show 并重新 createrAd。
 */
class InterstitialEvent {
    interstitialAd: any = undefined;
    adId: string = "";
    judge: boolean = false;

    init(adId: string): void {
        this.adId = adId;

        if (window.tt && tt.env.VERSION !== "development") {
            this.createrAd();
            setTimeout(() => {
                this.judge = true;
            }, 60000);
        } else if (window.kwaigame) {
            this.createrAd();
            setTimeout(() => {
                this.judge = true;
            }, 60000);
        }
    }

    createrAd(): void {
        if (window.tt && tt.createInterstitialAd) {
            this.interstitialAd = tt.createInterstitialAd({ adUnitId: this.adId });
            console.log("准备插屏广告！", this.interstitialAd);
            this.interstitialAd.onError((err: any) => {
                console.log("插屏广告异常！", err);
            });
        } else if (window.kwaigame && window.kwaigame.createInterstitialAd) {
            this.interstitialAd = window.kwaigame.createInterstitialAd({ adUnitId: this.adId });
            console.log("准备插屏广告！", this.interstitialAd);
            this.interstitialAd.onError((err: any) => {
                console.log("插屏广告异常！", err);
            });
        }
    }

    showAd(): void {
        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            console.log("显示全屏视频类型");
            AndroidApi.get().showInterstitialAd();
            return;
        }

        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_IOS) {
            console.log("ios显示全屏视频类型");
            setTimeout(() => {
                IosApi.get().showInterstitialAd();
            }, 500);
            return;
        }

        if (window.kwaigame) {
            if (!this.judge || !this.interstitialAd) {
                return;
            }
            this.judge = false;
            console.log("---------------this.interstitialAd:", this.interstitialAd);
            this.interstitialAd.show();
            setTimeout(() => {
                this.judge = true;
                this.createrAd();
            }, 60000);
            return;
        }

        if (this.judge && window.tt && this.interstitialAd) {
            this.judge = false;
            console.log("---------------this.interstitialAd:", this.interstitialAd);
            this.interstitialAd.show();
            setTimeout(() => {
                this.judge = true;
                this.createrAd();
            }, 60000);
        }
    }
}

export default InterstitialEvent;
