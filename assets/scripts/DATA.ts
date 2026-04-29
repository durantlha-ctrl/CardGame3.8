import * as cc from "cc";
/**
 * 用户存档默认数据。
 * 只声明默认值，实际加载/写入由 storageManager / gameDataManager 处理。
 */
export const DATA = {
    userData: {
        username: "",
        isNewUser: 0,
        userGender: 0,
        addShortcut: false,
        version_num: 0,
        openId: "",
        money: 1000,
        gameName: "萝卜加大棒",
        openDesktopTime: "",
        headIconUrl: "null",
        isFollow: false,
        isEffect_Open: true,
        isBgm_Open: true,
        lantu_data: [70001],
        gameCun: [] as any[],
        chengjiuList: [] as any[],
        levelList: [0],
        lantuOpen: false,
    },
};
