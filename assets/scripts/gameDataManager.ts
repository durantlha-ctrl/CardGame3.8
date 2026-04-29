import * as cc from "cc";
import { cardNameOrId } from "./enum_type";
import { hecheng_class, renwu_class } from "./classManger";
import { commonTool } from "./commonFunction";
import storageManager from "./storageManager";
import { DATA } from "./DATA";

/**
 * 全局游戏数据/用户数据管理。
 *
 * - `_gameStateData` 是运行时状态（场景、配置 JSON、各种枚举集合）。
 * - `UserDataManger` 是用户存档管理类（带单例 getInstace），持久化到 localStorage。
 * - `_userData` 是当前用户档案对象（UserDataManger 单例 getUser() 的引用）。
 *
 * 数据结构与 KEY/枚举顺序与原版一致，请勿调整字段顺序，否则存档会错位。
 */

/** 用户存档管理（单例）。 */
export class UserDataManger {
    private static _instace: UserDataManger | null = null;

    initUserData: any = DATA.userData;
    userData: any = DATA.userData;

    constructor(username: string) {
        this.initUserData = DATA.userData;
        this.userData = DATA.userData;

        storageManager.init();
        const stored = storageManager.ins.getData("userData:" + username);

        this.userData = JSON.parse(JSON.stringify(this.initUserData));
        console.log("-----------用户数据3333333：", this.userData);

        if (stored) {
            const parsed = JSON.parse(stored);
            for (const key of Object.keys(parsed)) {
                if (this.userData[key] != null) {
                    this.userData[key] = parsed[key];
                }
            }
        } else {
            this.userData = this.initUserData;
            this.userData.username = username;
        }

        this.getJsonData();
    }

    static getInstace(): UserDataManger {
        if (!UserDataManger._instace) {
            UserDataManger._instace = new UserDataManger("kgmh");
            _userData = UserDataManger._instace.getUser();
        }
        return UserDataManger._instace;
    }

    static preData(): void {
        UserDataManger.getInstace().preseverData();
    }

    getUser(): any {
        return this.userData;
    }

    getUsername(): string {
        return this.userData.username;
    }

    getAllData(): any {
        return this.userData;
    }

    updateUserData(payload: { data: { [key: string]: any } }): void {
        const data = payload.data;
        for (const key of Object.keys(data)) {
            if (data[key]) {
                this.userData[key] = data[key];
            }
        }
        this.preseverData();
    }

    preseverData(): void {
        storageManager.ins.storageData(
            "userData:" + this.userData.username,
            JSON.stringify(this.userData)
        );
    }

    removeData(key: string): void {
        storageManager.ins.removeData(key);
    }

    initData(): void {
        this.userData = this.initUserData;
        this.preseverData();
    }

    clearData(): void {
        cc.sys.localStorage.clear();
        this.initData();
    }

    getJsonData(_unused?: string): void {
        cc.resources.load("json/EventTimeline", cc.JsonAsset, (err: any, asset: cc.JsonAsset) => {
            if (err) return commonTool.appLog("加载EventTimeline.json文件出错:", err);
            _gameStateData.EventTimeline = asset.json;
        });
        cc.resources.load("json/EventList", cc.JsonAsset, (err: any, asset: cc.JsonAsset) => {
            if (err) return commonTool.appLog("加载EventList.json文件出错:", err);
            _gameStateData.EventList = asset.json;
        });
        cc.resources.load("json/StrangeEntrance", cc.JsonAsset, (err: any, asset: cc.JsonAsset) => {
            if (err) return commonTool.appLog("加载StrangeEntrance.json文件出错:", err);
            _gameStateData.StrangeEntrance = asset.json;
        });
        cc.resources.load("json/Achievement", cc.JsonAsset, (err: any, asset: cc.JsonAsset) => {
            if (err) return commonTool.appLog("加载Achievement.json文件出错:", err);
            _gameStateData.Achievement = asset.json;
        });
        cc.resources.load("json/StackableGroup", cc.JsonAsset, (err: any, asset: cc.JsonAsset) => {
            if (err) return commonTool.appLog("加载StackableGroup.json文件出错:", err);
            _gameStateData.StackableGroup = asset.json;
        });
        cc.resources.load("json/IdeaAttr", cc.JsonAsset, (err: any, asset: cc.JsonAsset) => {
            if (err) return commonTool.appLog("加载IdeaAttr.json文件出错:", err);
            _gameStateData.IdeaAttr = asset.json;
        });
        cc.resources.load("json/CardSynthesis", cc.JsonAsset, (err: any, asset: cc.JsonAsset) => {
            if (err) return commonTool.appLog("加载CardSynthesis.json文件出错:", err);
            const all: any = asset.json;
            for (const id in all) {
                if (Object.prototype.hasOwnProperty.call(all, id)) {
                    const cfg = all[id];
                    const recipe = new hecheng_class();
                    for (const key in cfg) {
                        if (Object.prototype.hasOwnProperty.call(cfg, key)) {
                            (recipe as any)[key] = cfg[key];
                            recipe.id = id;
                        }
                    }
                    _gameStateData.CardSynthesis.set(id, recipe);
                }
            }
        });
        cc.resources.load("json/CardsList", cc.JsonAsset, (err: any, asset: cc.JsonAsset) => {
            if (err) return commonTool.appLog("加载CardsList.json文件出错:", err);
            _gameStateData.CardsList = asset.json;
        });
        cc.resources.load("json/CardAttri", cc.JsonAsset, (err: any, asset: cc.JsonAsset) => {
            if (err) return commonTool.appLog("加载CardAttri.json文件出错:", err);
            _gameStateData.CardAttri = asset.json;
        });
        cc.resources.load("json/CardItemAttr", cc.JsonAsset, (err: any, asset: cc.JsonAsset) => {
            if (err) return commonTool.appLog("加载CardItemAttr.json文件出错:", err);
            _gameStateData.CardItemAttr = asset.json;
        });
        cc.resources.load("json/TaskList", cc.JsonAsset, (err: any, asset: cc.JsonAsset) => {
            if (err) return commonTool.appLog("加载TaskList.json文件出错:", err);
            const all: any = asset.json;
            for (const id in all) {
                if (Object.prototype.hasOwnProperty.call(all, id)) {
                    const cfg = all[id];
                    const task = new renwu_class();
                    for (const key in cfg) {
                        if (Object.prototype.hasOwnProperty.call(cfg, key)) {
                            (task as any)[key] = cfg[key];
                            task.id = id;
                        }
                    }
                    _gameStateData.TaskList.set(id, task);
                }
            }
        });
        cc.resources.load("json/AnimalsDropItem", cc.JsonAsset, (err: any, asset: cc.JsonAsset) => {
            if (err) return commonTool.appLog("加载AnimalsDropItem.json文件出错:", err);
            _gameStateData.AnimalsDropItem = asset.json;
        });
    }
}

/** 全局运行时状态（场景引用、JSON 配置、各种 ID 列表）。 */
class GameStateData {
    is_video: boolean = true;
    isDouBtn: boolean = false;
    isGongGao: boolean = false;
    startGmaeTime: number = 0;
    sceneName: string = "mainScene";
    scene: cc.Node | null = null;
    node_result: number = 0;
    sceneId: number = 0;
    is_pause: boolean = false;
    daySecond: number = 120;
    caozuo_state: number = 1;

    StackableGroup: any = null;
    IdeaAttr: any = null;
    CardSynthesis: Map<any, any> = new Map();
    TaskList: Map<any, any> = new Map();
    CardsList: any = null;
    CardAttri: any = null;
    CardItemAttr: any = null;
    EventList: any = null;
    EventTimeline: any = null;
    StrangeEntrance: any = null;
    AnimalsDropItem: any = null;

    lantuCardList: any[] = [];
    Achievement: any = [];

    lantuCardIdList: number[] = [
        cardNameOrId.仓库, cardNameOrId.伐木厂, cardNameOrId.农场, cardNameOrId.冶炼厂, cardNameOrId.剑,
        cardNameOrId.动物围栏, cardNameOrId.奶昔, cardNameOrId.婴儿, cardNameOrId.寺庙, cardNameOrId.房子,
        cardNameOrId.木板, cardNameOrId.树枝, cardNameOrId.棚子, cardNameOrId.水果沙拉, cardNameOrId.火炉,
        cardNameOrId.炖菜, cardNameOrId.煎蛋卷, cardNameOrId.煎饼, cardNameOrId.熟肉, cardNameOrId.矛,
        cardNameOrId.砖, cardNameOrId.砖厂, cardNameOrId.篝火, cardNameOrId.花园, cardNameOrId.采石场,
        cardNameOrId.采矿场, cardNameOrId.金币箱, cardNameOrId.铁棒, cardNameOrId.铁矿, cardNameOrId.锯木厂,
        cardNameOrId.集市, cardNameOrId.鸡,
    ];

    foodNameArray: string[] = [
        "熟肉", "奶昔", "煎饼", "水果沙拉", "煎蛋卷", "炖菜", "浆果", "牛奶", "洋葱", "蘑菇",
        "胡萝卜", "苹果", "干粮", "海藻", "鱼", "鱼干", "烤鱼", "浆果", "椰子", "鱼罐头",
        "鱼汤", "果汁", "烤肉", "树菇", "蘑菇汤", "烤蘑菇", "吃过的苹果", "饼干", "压缩干粮",
        "超级能量棒", "毒蘑菇",
    ];

    teshuCard: number[] = [
        cardNameOrId.炸弹, cardNameOrId.奇怪的入口, cardNameOrId.丧尸, cardNameOrId.病毒, cardNameOrId.地下墓穴,
        cardNameOrId.鸡, cardNameOrId.牛, cardNameOrId.兔子, cardNameOrId.金币箱, cardNameOrId.熊,
        cardNameOrId.恶魔, cardNameOrId.大老鼠, cardNameOrId.哥布林, cardNameOrId.小老鼠, cardNameOrId.骷髅,
        cardNameOrId.史莱姆, cardNameOrId.小史莱姆, cardNameOrId.狼, cardNameOrId.食人鱼, cardNameOrId.虎鲨,
        cardNameOrId.大白鲨, cardNameOrId.噬人鲨, cardNameOrId.章鱼, cardNameOrId.虎鲸, cardNameOrId.海盗,
        cardNameOrId.海盗精英, cardNameOrId.海盗船长, cardNameOrId.暗流, cardNameOrId.蜘蛛, cardNameOrId.老鼠,
        cardNameOrId.生化巨人, cardNameOrId.生化病毒, cardNameOrId.疯狗, cardNameOrId.掠夺者, cardNameOrId.丧尸,
        cardNameOrId.狂暴丧尸,
    ];

    // 注意：原版数组在 cardNameOrId.海盗 之后存在一个空洞（sparse），
    // 这里保持显式 undefined 占位以维持索引兼容性。
    guaiwuCard: (number | undefined)[] = [
        cardNameOrId.熊, cardNameOrId.恶魔, cardNameOrId.大老鼠, cardNameOrId.哥布林, cardNameOrId.小老鼠,
        cardNameOrId.骷髅, cardNameOrId.史莱姆, cardNameOrId.小史莱姆, cardNameOrId.狼, cardNameOrId.丧尸,
        cardNameOrId.病毒, cardNameOrId.食人鱼, cardNameOrId.虎鲨, cardNameOrId.大白鲨, cardNameOrId.噬人鲨,
        cardNameOrId.章鱼, cardNameOrId.虎鲸, cardNameOrId.海盗,
        undefined,
        cardNameOrId.海盗精英, cardNameOrId.海盗船长, cardNameOrId.蜘蛛, cardNameOrId.老鼠, cardNameOrId.生化巨人,
        cardNameOrId.生化病毒, cardNameOrId.疯狗, cardNameOrId.掠夺者, cardNameOrId.丧尸, cardNameOrId.狂暴丧尸,
    ];

    renwuIdArray: any[] = [];
    selectCardLists: any[] = [];
    userMaxDayNum: number = 0;
    userCardRenNum: number = 0;
}

export let _userData: any = UserDataManger.getInstace().getUser();
export const _gameStateData: GameStateData = new GameStateData();
