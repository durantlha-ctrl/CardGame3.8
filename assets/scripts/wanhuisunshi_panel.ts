import "./cocos24-compat";
import * as cc from "cc";
import { _duidie_view } from "./duidie_view";
import winRootNode from "./winRootNode";
import { KEY } from "./KEY";
import { _audioMager } from "./audioMager";
import { _poolNodeMager } from "./poolNodeMager";
import platfrom_fun from "./platfrom_fun";
import AndroidApi from "./AndroidApi";
import GameBox from "./4399GameBox";

const { ccclass } = cc._decorator;

/**
 * "挽回损失"弹窗（爆炸/雷击后看广告恢复物品）。
 *
 * 看完激励视频后：
 * - 把 baozhaCardList 中的卡按原 attr 重新生成（card_attr_class 即原 attr 快照）；
 * - 把 baozhaCardItemList 里的物品也重新放回原位置。
 */
@ccclass
export default class wanhuisunshi_panel extends winRootNode {
    callBack: ((restored: any) => void) | null = null;

    inint(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    onOpen(args?: { callBack?: (restored: any) => void }, ..._rest: any[]): void {
        this.node.getChildByName("node").y = cc.view.getVisibleSize().height + 200;
        this.moveShow(this.node.getChildByName("node"), cc.v3(0, 0), null);

        if (args && args.callBack) {
            this.callBack = args.callBack;
        }

        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().showBanner();
        } else if (window.gamebox) {
            GameBox.get().showBanner();
        }
    }

    onClose(...args: any[]): void {
        _duidie_view.is_wanhui = false;

        if (cc.sys.isNative && cc.sys.os === cc.sys.OS_ANDROID) {
            AndroidApi.get().hideBanner();
        } else if (window.gamebox) {
            GameBox.get().hideBanner();
        }

        _duidie_view.baozhaCardList.clear();
        _duidie_view.baozhaCardItemList.clear();

        this.moveHide(this.node.getChildByName("node"), cc.v3(0, cc.view.getVisibleSize().height + 200), () => {
            _poolNodeMager.putPoolNode(this.node.name, this.node);
        });
    }

    onClear(...args: any[]): void {
        throw new Error("Method not implemented.");
    }

    on_close(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);

        if (this.callBack) {
            this.callBack(false);
        }
        this.onClose(true);

        if (cc.sys.isNative || window.kwaigame) {
            platfrom_fun.getInstance().showInterstitalAd();
        }
    }

    on_wanhui(...args: any[]): void {
        this.disableClick();
        _audioMager.playAudioEff(KEY.audioName.btn);

        platfrom_fun.getInstance().showAdVideo(() => {
            platfrom_fun.getInstance().add_reportAnalytics("event_TotalVedioCount");
            platfrom_fun.getInstance().add_reportAnalytics("event_WanHuiVedio");

            _duidie_view.baozhaCardList.forEach((attr: any, key: any) => {
                const opts = {
                    cradId: attr.card_class.cradId,
                    id: parseInt(key),
                    crad_fly_id: null,
                    position: cc.v3(attr.positionX, attr.positionY),
                    card_attr_class: attr,
                };
                _poolNodeMager.getPoolNode(KEY.poolName.card, _duidie_view.card_parent, true, opts);
            });

            _duidie_view.baozhaCardItemList.forEach((entry: any[]) => {
                _duidie_view.add_cardItem(entry[4], cc.v3(entry[2], entry[3]), null);
            });

            if (this.callBack) {
                this.callBack(true);
            }
            this.onClose(1);
        });
    }
}
