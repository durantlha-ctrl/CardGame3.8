import * as cc from "cc";
/**
 * Banner 广告事件封装（主要给字节小游戏使用）。
 *
 * 多 banner 轮换：每次 hide 时切到下一个 bannerId 重新 createBannerAd，
 * 以规避字节平台对同一 banner 30s 间隔的展示限制。
 */
class BannerEvent {
    isShowBanner: boolean = false;
    bannerHeight: number = 180;
    bannerIdIndex: number = 0;
    showTimes: number = 0;

    bannerAd: any = null;
    bannerIdList: string[] = [];
    systemInfo: any = null;

    init(bannerIds: string[]): void {
        this.bannerIdList = bannerIds;
        this.bannerIdIndex = Math.floor(Math.random() * this.bannerIdList.length);

        if (cc.sys.platform === cc.sys.Platform.BYTEDANCE_MINI_GAME) {
            this.systemInfo = tt.getSystemInfoSync();
        }
    }

    showBannerAd(mode: number): void {
        if (cc.sys.platform !== cc.sys.Platform.BYTEDANCE_MINI_GAME || !tt.createBannerAd) {
            return;
        }

        if (this.bannerAd) {
            if (this.isShowBanner) {
                if (mode === 2) {
                    this.showTimes++;
                    this.bannerAd.show();
                    return;
                }
            } else {
                this.bannerAd.hide();
                this.bannerIdIndex++;
                if (this.bannerIdIndex >= this.bannerIdList.length) {
                    this.bannerIdIndex = this.bannerIdIndex % this.bannerIdList.length;
                }
                this.bannerAd.destroy();
            }
        }

        this.showTimes++;
        const adId = this.bannerIdList[this.bannerIdIndex];

        this.bannerAd = tt.createBannerAd({
            adUnitId: adId,
            adIntervals: 30,
            style: {
                left: 5,
                top: 500,
                width: this.systemInfo.screenWidth - 80,
            },
        });

        this.bannerAd.onError(() => {});
        this.bannerAd.onLoad(() => {});
        this.bannerAd.onResize((size: { width: number; height: number }) => {
            this.bannerHeight = size.height;
            this.bannerAd.style.left = (this.systemInfo.screenWidth - size.width) / 2;
            this.bannerAd.style.top = this.systemInfo.screenHeight - size.height;
        });

        if (this.isShowBanner) {
            this.bannerAd.show();
        } else {
            this.bannerAd.hide();
        }
    }
}

export default BannerEvent;
