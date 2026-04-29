import * as cc from "cc";
/**
 * 资源 / 视图 / 对象池 / 音效命名常量集合。
 *
 * 把所有"魔法字符串"集中到 KEY 命名空间下，业务模块通过
 *   KEY.ViewName.xxx / KEY.poolName.xxx / KEY.audioName.xxx
 * 来引用，避免到处散落硬编码。
 */
export namespace KEY {
    /** 视图（场景级界面）名称。 */
    export enum ViewName {
        seletgame_view = "seletgame_view",
        duidie_view = "duidie_view",
        reselectCard = "reselectCard",
    }

    /** 对象池命名（对应预制体路径会写在 POOLCF 中）。 */
    export enum poolName {
        medalNode = "medalNode",
        tipNode = "tipNode",
        tipNode2 = "tipNode2",
        tipNode3 = "tipNode3",
        selectCard = "selectCard",
        chengjiu_item = "chengjiu_item",
        paihang_item = "paihang_item",
        card = "card",
        card_xuxian = "card_xuxian",
        card_bolang = "card_bolang",
        selectcard_bolang = "selectcard_bolang",
        lantu_item = "lantu_item",
        cardItem = "cardItem",
        cundang = "cundang",
        yanwu = "yanwu",
        cardJinDu = "cardJinDu",
        hurt = "hurt",
        baozha = "baozha",
        huojianyanwu = "huojianyanwu",
        suipian = "suipian",
        shiling_panel = "shiling_panel",
        setup_panel = "setup_panel",
        closecundang_panel = "closecundang_panel",
        lantu_panel = "lantu_panel",
        fuhuo_all_panel = "fuhuo_all_panel",
        fuhuo_panel = "fuhuo_panel",
        taskComplete_panel = "taskComplete_panel",
        taskComplete_panel2 = "taskComplete_panel2",
        gamePause_panel = "gamePause_panel",
        cardExcess_panel = "cardExcess_panel",
        day_result_panel = "day_result_panel",
        day_start_panel = "day_start_panel",
        gameStop_panel = "gameStop_panel",
        notice_panel = "notice_panel",
        chengjiu_panel = "chengjiu_panel",
        wanhuisunshi_panel = "wanhuisunshi_panel",
        levelOpen_panel = "levelOpen_panel",
        rank_panel = "rank_panel",
        duidiexiuxian_panel = "duidiexiuxian_panel",
    }

    /** 音效名称。 */
    export enum audioName {
        btn = "anjian_01",
        bgm = "beijing",
    }

    /** 视图配置：prefab 路径 + 是否常驻。 */
    export const ViewCF: { [key: string]: { prefab: string; isCommonlyUsed: boolean } } = {
        [ViewName.seletgame_view]: { prefab: "seletgame_view", isCommonlyUsed: false },
        [ViewName.duidie_view]: { prefab: "duidie_view", isCommonlyUsed: false },
        [ViewName.reselectCard]: { prefab: "reselectCard", isCommonlyUsed: false },
    };

    /** 对象池配置：prefab 路径 / 是否启用池 / 最大缓存数量。 */
    export const POOLCF: { [key: string]: { prefab: string; usePool: boolean; maxCount: number } } = {
        [poolName.medalNode]: { prefab: "common/medalNode", usePool: true, maxCount: 10 },
        [poolName.tipNode]: { prefab: "common/tipNode", usePool: true, maxCount: 3 },
        [poolName.tipNode2]: { prefab: "common/tipNode2", usePool: true, maxCount: 3 },
        [poolName.tipNode3]: { prefab: "common/tipNode3", usePool: true, maxCount: 3 },
        [poolName.selectCard]: { prefab: "ui/selectCard", usePool: true, maxCount: 300 },
        [poolName.chengjiu_item]: { prefab: "ui/chengjiu_item", usePool: true, maxCount: 300 },
        [poolName.paihang_item]: { prefab: "ui/paihang_item", usePool: true, maxCount: 300 },
        [poolName.card]: { prefab: "game/card", usePool: true, maxCount: 300 },
        [poolName.card_xuxian]: { prefab: "game/card_xuxian", usePool: true, maxCount: 300 },
        [poolName.card_bolang]: { prefab: "game/card_bolang", usePool: true, maxCount: 300 },
        [poolName.selectcard_bolang]: { prefab: "game/selectcard_bolang", usePool: true, maxCount: 300 },
        [poolName.yanwu]: { prefab: "game/yanwu", usePool: true, maxCount: 300 },
        [poolName.cardJinDu]: { prefab: "game/cardJinDu", usePool: true, maxCount: 300 },
        [poolName.hurt]: { prefab: "game/hurt", usePool: true, maxCount: 100 },
        [poolName.baozha]: { prefab: "game/baozha", usePool: true, maxCount: 100 },
        [poolName.huojianyanwu]: { prefab: "game/huojianyanwu", usePool: true, maxCount: 100 },
        [poolName.suipian]: { prefab: "game/suipian", usePool: true, maxCount: 100 },
        [poolName.cardItem]: { prefab: "game/cardItem", usePool: true, maxCount: 50 },
        [poolName.lantu_item]: { prefab: "game/lantu_panel/lantu_item", usePool: true, maxCount: 100 },
        [poolName.cundang]: { prefab: "ui/cundang", usePool: true, maxCount: 5 },
        [poolName.shiling_panel]: { prefab: "panel/shiling_panel", usePool: true, maxCount: 1 },
        [poolName.setup_panel]: { prefab: "panel/setup_panel", usePool: true, maxCount: 1 },
        [poolName.closecundang_panel]: { prefab: "panel/closecundang_panel", usePool: true, maxCount: 1 },
        [poolName.lantu_panel]: { prefab: "panel/lantu_panel", usePool: true, maxCount: 1 },
        [poolName.fuhuo_all_panel]: { prefab: "panel/fuhuo_all_panel", usePool: true, maxCount: 1 },
        [poolName.fuhuo_panel]: { prefab: "panel/fuhuo_panel", usePool: true, maxCount: 1 },
        [poolName.taskComplete_panel]: { prefab: "panel/taskComplete_panel", usePool: true, maxCount: 1 },
        [poolName.taskComplete_panel2]: { prefab: "panel/taskComplete_panel2", usePool: true, maxCount: 1 },
        [poolName.gamePause_panel]: { prefab: "panel/gamePause_panel", usePool: true, maxCount: 1 },
        [poolName.cardExcess_panel]: { prefab: "panel/cardExcess_panel", usePool: true, maxCount: 1 },
        [poolName.day_result_panel]: { prefab: "panel/day_result_panel", usePool: true, maxCount: 1 },
        [poolName.day_start_panel]: { prefab: "panel/day_start_panel", usePool: true, maxCount: 1 },
        [poolName.gameStop_panel]: { prefab: "panel/gameStop_panel", usePool: true, maxCount: 1 },
        [poolName.notice_panel]: { prefab: "panel/notice_panel", usePool: true, maxCount: 1 },
        [poolName.chengjiu_panel]: { prefab: "panel/chengjiu_panel", usePool: true, maxCount: 1 },
        [poolName.wanhuisunshi_panel]: { prefab: "panel/wanhuisunshi_panel", usePool: true, maxCount: 1 },
        [poolName.levelOpen_panel]: { prefab: "panel/levelOpen_panel", usePool: true, maxCount: 1 },
        [poolName.rank_panel]: { prefab: "panel/rank_panel", usePool: true, maxCount: 1 },
        [poolName.duidiexiuxian_panel]: { prefab: "panel/duidiexiuxian_panel", usePool: true, maxCount: 1 },
    };
}
