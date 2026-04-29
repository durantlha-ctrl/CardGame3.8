// @ts-nocheck
import * as cc from "cc";
const { ccclass, property } = cc._decorator;

/**
 * 字节平台（tt）摄像头预览 + 表情识别。
 *
 * 把摄像头画面绘到 cc.Sprite 上，再调用 tt.createFaceDetector 检测嘴部动作，
 * 识别为"跳"或"移动"，并通过 window.videoCatNode 把动作分发给业务层。
 *
 * 仅在抖音/字节小游戏环境下生效，其它环境下因为 tt 不存在会直接报错——
 * 调用方需要自行判断 typeof tt !== "undefined" 后再使用。
 */
@ccclass
export default class videoCon extends cc.Component {
    @property
    camera: any = null;

    @property
    video: any = null;

    @property
    detector: any = null;

    @property
    frame: number = 0;

    @property(cc.Sprite)
    videoSprite: cc.Sprite = null;

    @property(cc.Texture2D)
    videoTexture: cc.Texture2D = null;

    private _moveFlag: number = 0;
    private _jumpFlag: number = 0;

    onLoad(): void {
        this._moveFlag = 0;
        this._jumpFlag = 0;
        window.videoCon = this;
        this.videoSprite = this.node.getComponent(cc.Sprite);
        this.startCamera();
        this.handleDetectionResult();
        this.judgeMove();
    }

    onDisable(): void {
        if (this.camera) {
            this.camera.destroy();
        }
    }

    startCamera(): void {
        this.camera = tt.createCamera();
        this.detector = tt.createFaceDetector();
        tt.setKeepScreenOn();

        this.camera.start("back", true)
            .then((video: any) => {
                this.video = video;
                this.initVideo();
            })
            .catch((err: any) => {
                tt.showToast({ title: "摄像机需要授权" });
                console.log(err);
            });

        this.camera.setBeautifyParam(0.5, 0.5, 0.5, 0.5);
    }

    initVideo(): void {
        this.videoTexture = new cc.Texture2D();
        (this.videoTexture as any).initWithElement(this.video);
        (this.videoTexture as any).handleLoadedTexture();
        this.videoSprite.spriteFrame = new cc.SpriteFrame(this.videoTexture);
        this.setVideoWidth(cc.view.getVisibleSize().width);
        this.videoSprite.node.width = this.video.width;
        this.videoSprite.node.height = this.video.height;
    }

    /**
     * 单次脸部表情识别（嘴张开 -> 跳，嘴撅起 -> 移动），结果转发到 window.videoCatNode。
     */
    startDetector(): void {
        if (!this.detector || !this.video) {
            return;
        }

        this.detector.detectFaces(this.video).then((faces: any[]) => {
            if (faces && faces.length > 0 && faces[0].actions) {
                const actions = faces[0].actions;

                if (actions.mouth_ah === 1) {
                    if (this._jumpFlag === 1) {
                        return;
                    }
                    if (this._moveFlag === 2) {
                        window.videoCatNode.changeEndMove();
                    }
                    this._moveFlag = 2;
                    this._jumpFlag = 1;
                    window.videoCatNode.jumpCall();
                    return;
                }

                if (actions.mouth_pout === 1) {
                    if (this._moveFlag === 2) {
                        return;
                    }
                    if (this._jumpFlag === 1) {
                        window.videoCatNode.changeEndJump();
                    }
                    this._moveFlag = 2;
                    this._jumpFlag = 0;
                    return;
                }

                if (actions.mouth_ah !== 1 && actions.mouth_pout !== 1) {
                    if (this._jumpFlag === 1) {
                        window.videoCatNode.changeEndJump();
                    }
                    if (this._moveFlag === 2) {
                        window.videoCatNode.changeEndMove();
                    }
                    this._jumpFlag = 0;
                    this._moveFlag = 0;
                }
            } else {
                if (this._jumpFlag === 1) {
                    window.videoCatNode.changeEndJump();
                }
                if (this._moveFlag === 2) {
                    window.videoCatNode.changeEndMove();
                }
                this._jumpFlag = 0;
                this._moveFlag = 0;
            }
        });
    }

    handleDetectionResult(): void {
    }

    setVideoWidth(width: number): void {
        if (this.video) {
            this.video.width = width;
            this.video.height = (this.video.videoHeight / this.video.videoWidth) * width;
        }
    }

    judgeMove(): void {
        tt.onAccelerometerChange((data: { x: number; y: number; z: number }) => {
            console.log("x轴数据：" + data.x);
            console.log("y轴数据：" + data.y);
            console.log("z轴数据：" + data.z);
        });
    }

    update(): void {
        if (this.videoTexture && this.video) {
            (this.videoTexture as any).update({
                image: this.video,
                flipY: false,
            });
        }
    }
}
