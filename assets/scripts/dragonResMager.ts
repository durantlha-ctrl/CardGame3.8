import * as cc from "cc";
const { ccclass, property } = cc._decorator;

/**
 * 龙骨动画资源管理器。
 * 负责加载并缓存指定动画名（默认 "renwu"）对应的 dragonAsset / dragonAtlas 资源。
 */
@ccclass
export default class dragonResMager extends cc.Component {
    /** 资源缓存，按动画名索引。 */
    boneRes: { [name: string]: { dragonAssets: any; dragonAtlas: any } } = {};
    amdisAtla: any = null;
    amdisAsset: any = null;

    init(): void {}

    /**
     * 获取指定龙骨动画的资源。
     * @param name     动画名（默认 "renwu"）。
     * @param callback 回调，参数依次为 atlas、asset。
     */
    getBoneRes(name: string = "renwu", callback: (atlas: any, asset: any) => void): void {
        if (this.boneRes[name] != null) {
            callback(this.boneRes[name].dragonAssets, this.boneRes[name].dragonAtlas);
            return;
        }

        cc.resources.load(
            "ske/renwu/" + name + "_tex",
            (dragonBones as any).DragonBonesAtlasAsset,
            (_atlasErr: any, atlas: any) => {
                cc.resources.load(
                    "ske/renwu/" + name + "_ske",
                    (dragonBones as any).DragonBonesAsset,
                    (_skeErr: any, asset: any) => {
                        callback(atlas, asset);
                    },
                );
            },
        );
    }

    removeBoneRes(): void {}
}
