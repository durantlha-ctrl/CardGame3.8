import * as cc from "cc";
/**
 * 分享事件封装（仅在字节小游戏上生效）。
 */
class ShareEvent {
    init(): void {
        this.judgeReward();
    }

    onShare(): void {
        if (cc.sys.platform !== cc.sys.BYTEDANCE_GAME) {
            return;
        }
        tt.showShareMenu({ withShareTicket: true });
        tt.aldShareAppMessage({
            title: "你能生存多少天?",
            imageUrl: "./share.jpg",
        });
    }

    judgeReward(): void {
        if (cc.sys.platform !== cc.sys.BYTEDANCE_GAME) {
            return;
        }

        tt.showShareMenu({ withShareTicket: false });
        tt.onShareAppMessage(() => ({
            title: "你能生存多少天",
            imageUrl: "./share.jpg",
            query: "k1=v1&ke=v2",
        }));
        tt.onShow((e: { query?: any; refererInfo?: any }) => {
            console.log("启动参数如下：", e.query);
            console.log("来源信息如下：", e.refererInfo);
            if (e.query && e.query.roomid) {
                cc.director.loadScene("pvpScene");
            }
        });
    }
}

export default ShareEvent;
