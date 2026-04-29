import * as cc from "cc";
/**
 * 业务数据结构定义集合（"类"声明）。
 *
 * 这些类只是普通的"数据容器"——构造函数只负责把字段初始化成默认值，
 * 业务模块再 new 出来 / 给字段赋值后传递。
 */

/** 卡牌库存条目分类计数器。 */
export class cardItem_class {
    TypeNumber: any[] = [];
    clear: any[] = [];
    ItemID: any[] = [];
}

/** 卡牌静态数据。 */
export class card_class {
    cradId: number = 0;
    CardName: string = "";
    Type: number = 0;
    isCardLimit: number = 0;
    isSellOut: number = 0;
    Price: number = 0;
    Life: number = 0;
    Satiety: number = 0;
    DemandSatiety: number = 0;
    UseTimes: number = 0;
    IsAttack: number = 0;
    Attack: any = 0;
    AttackCd: number = 0;
    HitRate: number = 0;
    isActivelyLookingForTarget: number = 0;
    TargetType: number = 0;
    IsControlled: number = 1;
    ProcessingCoefficient: number = 0;
    ExplorationCoefficient: number = 0;
    AcquisitionCoefficient: number = 0;
}

/** 合成配方静态数据。 */
export class hecheng_class {
    peifang: any[] = [];
    result: any[] = [];
    del: any[] = [];
    type: number = 1;
    id?: string;
    times?: number;
}

/** 合成进度上下文（哪两张卡 / 哪条配方 / 哪些参与卡牌）。 */
export class hechengList_class {
    type: number = 0;
    hecheng_class: hecheng_class | null = null;
    targetCard: any = null;
    selfCard: any = null;
    cardList: any = null;

    constructor(type?: number, recipe?: hecheng_class, target?: any, self?: any, cards?: any) {
        if (type !== undefined) this.type = type;
        if (recipe !== undefined) this.hecheng_class = recipe;
        if (target !== undefined) this.targetCard = target;
        if (self !== undefined) this.selfCard = self;
        if (cards !== undefined) this.cardList = cards;
    }
}

/** 任务静态数据 / 进度。 */
export class renwu_class {
    Reward: any = null;
    is_result: boolean = false;
    id?: string;
}

/** 堆叠玩法（duidie_view）的全局运行时状态。 */
export class _duidie_view_class {
    cradId: number = 10001;
    id: number = 0;
    is_all_fuhuo: number = 0;
    dayNum: number = 1;
    daySecond: number = 5;
    time: number = 5;
    xiaoDaoIndex: number = 0;
    gamePause: boolean = false;
    startGame: boolean = true;
    cunminOpen: boolean = false;
    cardItemNum: number = 0;
    is_openJinBei: boolean = false;
    battleId: number = 0;
    rukou_index: number = 0;
    cardList: any[] = [];
    cardItemList: any[] = [];
    TaskList: Map<any, any> = new Map();
    renwu_index: number = 0;
    renwuId: any = null;
    renwu_class: renwu_class | null = null;
    chengjiuMap: Map<any, any> = new Map();
}

/** 单张卡的可序列化属性快照（用于存档/恢复）。 */
export class card_attr_class {
    copycardId: number = 0;
    is_active: boolean = true;
    is_enable: boolean = false;
    dayNum: number = 0;
    guangSize: number = 0;
    guangTime: number = 0;
    isLueDuo: boolean = false;
    dumoguTime: number = 0;
    is_siwang: boolean = false;
    positionX: number = 0;
    positionY: number = 0;
    cardsIdList: any[] = [];
    battleTargetIdList: any[] = [];
    card_class: card_class = new card_class();
    card_index: number = 0;
    paichiSwitch: boolean = false;
    updateY: boolean = false;
    is_move: boolean = false;
    is_touch: boolean = false;
    id: number = 0;
    is_duidie: boolean = true;
    paiqi: boolean = false;
    is_zuhe: boolean = true;
    is_shopMove: boolean = false;
    DemandSatiety: number = 0;
    carJinduTime: number = -1;
    carJinduTimeGuang: number = -1;
}
