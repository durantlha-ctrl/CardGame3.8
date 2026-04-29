import * as cc from "cc";

type LegacyAction = {
    build(node: cc.Node): cc.Tween<cc.Node>;
    easing?(easing: any): LegacyAction;
};

type NodeWithLegacy = cc.Node & {
    __legacyActionMap?: Map<any, cc.Tween<cc.Node>>;
};

function getActionMap(node: NodeWithLegacy): Map<any, cc.Tween<cc.Node>> {
    if (!node.__legacyActionMap) {
        node.__legacyActionMap = new Map();
    }
    return node.__legacyActionMap;
}

function asVec3(input: any): cc.Vec3 {
    if (input instanceof cc.Vec3) return input;
    if (input instanceof cc.Vec2) return new cc.Vec3(input.x, input.y, 0);
    return new cc.Vec3(input?.x ?? 0, input?.y ?? 0, input?.z ?? 0);
}

function makeAction(builder: (node: cc.Node) => cc.Tween<cc.Node>): LegacyAction {
    let easingValue: any = null;
    return {
        build(node: cc.Node) {
            const tween = builder(node);
            return easingValue ? (tween as any).easing(easingValue) : tween;
        },
        easing(easing: any) {
            easingValue = easing;
            return this;
        },
    };
}

function patchCcActions(): void {
    const anyCc = cc as any;
    if (anyCc.__legacyActionsPatched) return;
    anyCc.__legacyActionsPatched = true;

    anyCc.color = (r: number, g: number, b: number, a: number = 255) => new cc.Color(r, g, b, a);
    anyCc.callFunc = (fn: Function) => makeAction((node) => cc.tween(node).call(() => fn && fn()));
    anyCc.delayTime = (duration: number) => makeAction((node) => cc.tween(node).delay(duration));
    anyCc.moveBy = (duration: number, arg1: any, arg2?: number) => {
        const delta = typeof arg1 === "number" ? new cc.Vec3(arg1, arg2 ?? 0, 0) : asVec3(arg1);
        return makeAction((node) => cc.tween(node).by(duration, { position: delta }));
    };
    anyCc.moveTo = (duration: number, arg1: any, arg2?: number) => {
        const target = typeof arg1 === "number" ? new cc.Vec3(arg1, arg2 ?? 0, 0) : asVec3(arg1);
        return makeAction((node) => cc.tween(node).to(duration, { position: target }));
    };
    anyCc.fadeIn = (duration: number) => makeAction((node) => cc.tween(node).to(duration, { opacity: 255 }));
    anyCc.fadeOut = (duration: number) => makeAction((node) => cc.tween(node).to(duration, { opacity: 0 }));
    anyCc.rotateTo = (duration: number, angle: number) => makeAction((node) => cc.tween(node).to(duration, { angle }));
    anyCc.rotateBy = (duration: number, angle: number) => makeAction((node) => cc.tween(node).by(duration, { angle }));
    anyCc.scaleTo = (duration: number, scale: number) =>
        makeAction((node) => cc.tween(node).to(duration, { scale } as any));
    anyCc.tintTo = (duration: number, r: number, g: number, b: number) =>
        makeAction((node) => {
            const render = (node as any).getComponent((cc as any).UIRenderer);
            if (!render || !render.color) return cc.tween(node);
            const start = render.color.clone ? render.color.clone() : new cc.Color(render.color.r, render.color.g, render.color.b, render.color.a);
            const target = new cc.Color(r, g, b, start.a);
            return cc.tween(node).to(duration, {} as any, {
                onUpdate: (_, ratio) => {
                    render.color = start.lerp(target, ratio);
                },
            } as any);
        });
    anyCc.blink = (duration: number, times: number) =>
        makeAction((node) => {
            const seg = duration / Math.max(times * 2, 1);
            const seq: cc.Tween<cc.Node>[] = [];
            for (let i = 0; i < times; i++) {
                seq.push(cc.tween(node).to(seg, { opacity: 0 }));
                seq.push(cc.tween(node).to(seg, { opacity: 255 }));
            }
            return (cc.tween(node) as any).sequence(...seq);
        });
    anyCc.spawn = (...actions: LegacyAction[]) => makeAction((node) => (cc.tween(node) as any).parallel(...actions.map((a) => a.build(node))));
    anyCc.sequence = (...actions: LegacyAction[]) => makeAction((node) => (cc.tween(node) as any).sequence(...actions.map((a) => a.build(node))));
    anyCc.repeatForever = (action: LegacyAction) => makeAction((node) => cc.tween(node).repeatForever(action.build(node)));
    anyCc.repeat = (action: LegacyAction, times: number) => makeAction((node) => cc.tween(node).repeat(times, action.build(node)));
    anyCc.easeCircleActionOut = () => "circOut";
    if (!cc.director.getCollisionManager) {
        (cc.director as any).getCollisionManager = () => ({
            enabled: false,
            enabledDebugDraw: false,
            enabledDrawBoundingBox: false,
        });
    }
    if (typeof anyCc.audioEngine === "undefined") {
        const musicNode = new cc.Node("legacy-audio");
        const musicSource = musicNode.addComponent(cc.AudioSource);
        if (cc.game && cc.game.addPersistRootNode) {
            cc.game.addPersistRootNode(musicNode);
        }
        let idSeed = 1;
        const effectMap = new Map<number, cc.AudioSource>();
        anyCc.audioEngine = {
            play(clip: cc.AudioClip, loop = false, volume = 1) {
                const node = new cc.Node(`legacy-eff-${idSeed}`);
                const source = node.addComponent(cc.AudioSource);
                source.clip = clip;
                source.loop = loop;
                source.volume = volume;
                if (cc.game && cc.game.addPersistRootNode) {
                    cc.game.addPersistRootNode(node);
                }
                source.play();
                const id = idSeed++;
                effectMap.set(id, source);
                return id;
            },
            stop(id: number) {
                const source = effectMap.get(id);
                if (!source) return;
                source.stop();
                source.node.destroy();
                effectMap.delete(id);
            },
            stopAllEffects() {
                effectMap.forEach((source) => {
                    source.stop();
                    source.node.destroy();
                });
                effectMap.clear();
            },
            playMusic(clip: cc.AudioClip, loop = true) {
                musicSource.clip = clip;
                musicSource.loop = loop;
                musicSource.play();
                return 0;
            },
            stopMusic() {
                musicSource.stop();
            },
            isMusicPlaying() {
                return musicSource.playing;
            },
            setMusicVolume(volume: number) {
                musicSource.volume = volume;
            },
        };
    }
    if (!anyCc.sys.OS_ANDROID) anyCc.sys.OS_ANDROID = "Android";
    if (!anyCc.sys.OS_IOS) anyCc.sys.OS_IOS = "iOS";
    if (!anyCc.sys.BYTEDANCE_GAME) anyCc.sys.BYTEDANCE_GAME = 1044;
    const anyJsb = anyCc.jsb || (anyCc.jsb = {});
    if (!anyJsb.reflection) {
        anyJsb.reflection = {
            callStaticMethod: (..._args: any[]) => null,
        };
    }
    if (!anyJsb.fileUtils) {
        anyJsb.fileUtils = {
            getWritablePath: () => "",
            isDirectoryExist: () => false,
            createDirectory: () => false,
            isFileExist: () => false,
            getStringFromFile: () => "",
        };
    }
    if (!anyCc.winSize) {
        Object.defineProperty(anyCc, "winSize", {
            get() {
                return cc.view.getVisibleSize();
            },
        });
    }
    if (!anyCc.loader) {
        anyCc.loader = {
            loadRes(url: string, type: any, onComplete: Function) {
                cc.resources.load(url, type, (err, asset) => onComplete && onComplete(err, asset));
            },
            load(url: string, onComplete: Function) {
                cc.assetManager.loadRemote(url, (err, asset) => onComplete && onComplete(err, asset));
            },
        };
    }
    if (!(cc.Component as any).EventHandler) {
        (cc.Component as any).EventHandler = (cc as any).EventHandler;
    }
}

function patchNodeLegacyApi(): void {
    const proto = cc.Node.prototype as any;
    if (!proto.__safeGetComponentPatched) {
        proto.__safeGetComponentPatched = true;
        const rawGetComponent = proto.getComponent;
        proto.getComponent = function (this: cc.Node, typeOrClassName: any) {
            try {
                return rawGetComponent.call(this, typeOrClassName);
            } catch (err: any) {
                const comps = (this as any)._components as any[] | undefined;
                if (!comps || comps.length === 0) {
                    return null;
                }
                if (typeof typeOrClassName === "string") {
                    for (let i = 0; i < comps.length; i++) {
                        const comp = comps[i];
                        if (!comp) {
                            continue;
                        }
                        const ctorName = comp.constructor ? comp.constructor.name : "";
                        if (ctorName === typeOrClassName) {
                            return comp;
                        }
                    }
                    return null;
                }
                for (let i = 0; i < comps.length; i++) {
                    const comp = comps[i];
                    if (!comp) {
                        continue;
                    }
                    if (comp instanceof typeOrClassName) {
                        return comp;
                    }
                }
                return null;
            }
        };
    }
    if (!Object.getOwnPropertyDescriptor(proto, "width")) {
        Object.defineProperty(proto, "width", {
            configurable: true,
            enumerable: true,
            get() {
                const ui = this.getComponent((cc as any).UITransform);
                return ui ? ui.width : 0;
            },
            set(value: number) {
                const ui = this.getComponent((cc as any).UITransform);
                if (ui) ui.width = value;
            },
        });
    }
    if (!Object.getOwnPropertyDescriptor(proto, "height")) {
        Object.defineProperty(proto, "height", {
            configurable: true,
            enumerable: true,
            get() {
                const ui = this.getComponent((cc as any).UITransform);
                return ui ? ui.height : 0;
            },
            set(value: number) {
                const ui = this.getComponent((cc as any).UITransform);
                if (ui) ui.height = value;
            },
        });
    }
    if (!Object.getOwnPropertyDescriptor(proto, "opacity")) {
        Object.defineProperty(proto, "opacity", {
            configurable: true,
            enumerable: true,
            get() {
                let opacity = this.getComponent(cc.UIOpacity);
                if (!opacity) {
                    opacity = this.addComponent(cc.UIOpacity);
                }
                return opacity.opacity;
            },
            set(value: number) {
                let opacity = this.getComponent(cc.UIOpacity);
                if (!opacity) {
                    opacity = this.addComponent(cc.UIOpacity);
                }
                opacity.opacity = value;
            },
        });
    }
    if (!Object.getOwnPropertyDescriptor(proto, "scaleX")) {
        Object.defineProperty(proto, "scaleX", {
            configurable: true,
            enumerable: true,
            get() {
                return this.scale.x;
            },
            set(value: number) {
                this.setScale(value, this.scale.y, this.scale.z);
            },
        });
    }
    if (!Object.getOwnPropertyDescriptor(proto, "scaleY")) {
        Object.defineProperty(proto, "scaleY", {
            configurable: true,
            enumerable: true,
            get() {
                return this.scale.y;
            },
            set(value: number) {
                this.setScale(this.scale.x, value, this.scale.z);
            },
        });
    }
    if (!Object.getOwnPropertyDescriptor(proto, "childrenCount")) {
        Object.defineProperty(proto, "childrenCount", {
            configurable: true,
            enumerable: true,
            get() {
                return (this as cc.Node).children.length;
            },
        });
    }
    if (!proto.runAction) {
        proto.runAction = function (this: NodeWithLegacy, action: LegacyAction) {
            const tween = action?.build ? action.build(this) : cc.tween(this);
            tween.start();
            getActionMap(this).set(action, tween);
            return action;
        };
    }
    if (!proto.stopAction) {
        proto.stopAction = function (this: NodeWithLegacy, action: LegacyAction) {
            const map = getActionMap(this);
            const tween = map.get(action);
            if (tween) {
                tween.stop();
                map.delete(action);
            }
        };
    }
    if (!proto.stopAllActions) {
        proto.stopAllActions = function (this: NodeWithLegacy) {
            cc.Tween.stopAllByTarget(this);
            getActionMap(this).clear();
        };
    }
    const descriptor = Object.getOwnPropertyDescriptor(proto, "zIndex");
    if (!descriptor) {
        Object.defineProperty(proto, "zIndex", {
            configurable: true,
            enumerable: true,
            get() {
                return (this as cc.Node).getSiblingIndex();
            },
            set(value: number) {
                (this as cc.Node).setSiblingIndex(Math.max(0, Math.floor(value)));
            },
        });
    }
    const colorDescriptor = Object.getOwnPropertyDescriptor(proto, "color");
    if (!colorDescriptor) {
        Object.defineProperty(proto, "color", {
            configurable: true,
            enumerable: true,
            get() {
                const renderer = (this as cc.Node as any).getComponent((cc as any).UIRenderer);
                return renderer ? renderer.color : cc.Color.WHITE.clone();
            },
            set(value: cc.Color) {
                const renderer = (this as cc.Node as any).getComponent((cc as any).UIRenderer);
                if (renderer) renderer.color = value;
            },
        });
    }
    if (!proto.convertToWorldSpaceAR) {
        proto.convertToWorldSpaceAR = function (this: cc.Node, point: cc.Vec2 | cc.Vec3) {
            const ui = (this as any).getComponent((cc as any).UITransform);
            return ui ? ui.convertToWorldSpaceAR(new cc.Vec3(point.x, point.y, (point as any).z ?? 0)) : asVec3(point);
        };
    }
    if (!proto.convertToNodeSpaceAR) {
        proto.convertToNodeSpaceAR = function (this: cc.Node, point: cc.Vec2 | cc.Vec3) {
            const ui = (this as any).getComponent((cc as any).UITransform);
            return ui ? ui.convertToNodeSpaceAR(new cc.Vec3(point.x, point.y, (point as any).z ?? 0)) : asVec3(point);
        };
    }
    if (!proto.getBoundingBoxToWorld) {
        proto.getBoundingBoxToWorld = function (this: cc.Node) {
            const ui = (this as any).getComponent((cc as any).UITransform);
            if (ui && ui.getBoundingBoxToWorld) {
                return ui.getBoundingBoxToWorld();
            }
            return new cc.Rect(this.worldPosition.x, this.worldPosition.y, 0, 0);
        };
    }
}

function patchVec3ToStringSafe(): void {
    const proto = (cc.Vec3 as any)?.prototype;
    if (!proto || proto.__safeStringCompatPatched) {
        return;
    }
    proto.__safeStringCompatPatched = true;
    let sampled = false;
    proto.toString = function (this: any) {
        const tx = typeof this?.x;
        const ty = typeof this?.y;
        const tz = typeof this?.z;
        const nx = tx === "number" ? this.x : 0;
        const ny = ty === "number" ? this.y : 0;
        const nz = tz === "number" ? this.z : 0;
        if (!sampled) {
            sampled = true;
        }
        return "(" + nx + ", " + ny + ", " + nz + ")";
    };
}

patchCcActions();
patchNodeLegacyApi();
patchVec3ToStringSafe();

export {};
