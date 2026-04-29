// @ts-nocheck
import "./cocos24-compat";
import * as cc from "cc";
const { ccclass, property, requireComponent, menu } = cc._decorator;
import { LQCollideShape, LQCollideStatus } from "./lq_const";
import { LQCollideConfig, LQCollideInfoList } from "./lq_collide_config";
import { LQCollideSystem } from "./lq_collide_system";
import { LQRect } from "./lq_data";
import { LQCollideBase } from "./lq_collide_base";
import { LQGameUtil } from "./lq_game_util";

@ccclass
@requireComponent(LQCollideBase)
@menu("lq/collide")
export default class LQCollide extends cc.Component {
    private static idMaker = 1;

    @property({ displayName: "绘制形状" })
    get draw_collide() {
        return this._draw_collide;
    }

    set draw_collide(value: boolean) {
        this._draw_collide = value;
        this.draw_shape();
    }

    @property
    _draw_collide = false;

    @property({
        tooltip: "碰撞形状，None就是无敌，不参与碰撞",
        type: cc.Enum(LQCollideShape),
        displayName: "碰撞形状",
    })
    get collide_shape() {
        return this._collide_shape;
    }

    set collide_shape(value: LQCollideShape) {
        this._collide_shape = value;
        this.draw_shape();
    }

    @property({ type: cc.Enum(LQCollideShape) })
    _collide_shape = LQCollideShape.Rect;

    @property({
        type: cc.Enum(LQCollideInfoList),
        tooltip: "碰撞类别",
        displayName: "碰撞类别",
    })
    get collide_group_index() {
        if (this._collide_group_index === -1) {
            this._collide_group_index = LQCollideSystem.get_info_by_id(this.collide_group_id).index;
        }
        return this._collide_group_index;
    }

    set collide_group_index(value: number) {
        if (this._collide_group_index !== value) {
            this._collide_group_index = value;
            this.collide_group_id = LQCollideSystem.get_group_by_index(value).id;
        }
    }

    @property({ serializable: false })
    _collide_group_index = -1;

    @property({ visible: false })
    collide_group_id = 0;

    @property({
        tooltip: "collide半径",
        visible() {
            return this._collide_shape === LQCollideShape.Circle;
        },
        displayName: "半径",
    })
    get radius() {
        return this._radius;
    }

    set radius(value: number) {
        this._radius = value;
        this.draw_shape();
    }

    @property({ type: cc.Float })
    _radius = 50;

    @property({
        tooltip: "collide长宽",
        visible() {
            return this._collide_shape === LQCollideShape.Rect;
        },
        displayName: "长宽",
    })
    get size() {
        return this._size;
    }

    set size(value: cc.Size) {
        this._size = value;
        if (this.world_rect) {
            this.world_rect.width = value.width;
            this.world_rect.height = value.height;
            this.world_rect.half_width = value.width * 0.5;
            this.world_rect.half_height = value.height * 0.5;
        }
        this.draw_shape();
    }

    @property({ type: cc.Size })
    _size = new cc.Size(100, 100);

    @property({
        type: cc.Vec2,
        visible() {
            return this._collide_shape === LQCollideShape.Polygon;
        },
        displayName: "多边形碰撞点",
    })
    get polygon_points() {
        return this._polygon_points;
    }

    set polygon_points(value: cc.Vec2[]) {
        this._polygon_points = value;
        this.draw_shape();
    }

    @property({ type: [cc.Vec2] })
    _polygon_points = [
        new cc.Vec2(-45, -45),
        new cc.Vec2(45, -45),
        new cc.Vec2(60, 40),
        new cc.Vec2(0, 70),
        new cc.Vec2(-60, 40),
    ];

    @property({ displayName: "位置偏移" })
    get offset() {
        return this._offset;
    }

    set offset(value: cc.Vec2) {
        this._offset = value;
        this.draw_shape();
    }

    @property({ type: cc.Vec2 })
    _offset = new cc.Vec2(0, 0);

    @property({ displayName: "自定义字符串" })
    data_string = "";
    collide_id = 0;
    collide_status = LQCollideStatus.Idle;
    is_enable = false;
    is_open_func = true;
    collide_category = 0;
    collide_mask = 0;
    collide_map: { [key: string]: any } = {};
    world_rect: LQRect = null;
    cache_polygon_points: number[] = null;
    private _debugDrawer: cc.Graphics = null;

    checkDebugDrawValid() {
        if (!this._debugDrawer || !this._debugDrawer.isValid) {
            let debugNode = this.node.getChildByName("Collide");

            if (debugNode) {
                this._debugDrawer = debugNode.getComponent(cc.Graphics);
                return;
            }

            debugNode = new cc.Node("Collide");
            debugNode.zIndex = cc.macro.MAX_ZINDEX;
            (debugNode as any)._objFlags = 1096;
            this.node.addChild(debugNode);

            this._debugDrawer = debugNode.addComponent(cc.Graphics);
            this._debugDrawer.lineWidth = 3;
            this._debugDrawer.strokeColor = cc.Color.RED;
            this._debugDrawer.fillColor = cc.Color.RED;
        }
    }

    draw_shape() {
        if (!this._draw_collide) {
            if (this._debugDrawer) {
                this._debugDrawer.clear();
            }
            return;
        }

        this.checkDebugDrawValid();
        this._debugDrawer.clear();

        const scaleX = { key: "scaleX", value: this.node.scaleX };
        const scaleY = { key: "scaleY", value: this.node.scaleY };
        LQGameUtil.recursion_node_property(this.node, scaleX);
        LQGameUtil.recursion_node_property(this.node, scaleY);

        if (scaleX.value === 0 || scaleY.value === 0) {
            return;
        }

        this._debugDrawer.node.scaleX = 1 / scaleX.value;
        this._debugDrawer.node.scaleY = 1 / scaleY.value;

        switch (this._collide_shape) {
            case LQCollideShape.Circle:
                this._debugDrawer.circle(this._offset.x, this._offset.y, this._radius);
                this._debugDrawer.stroke();
                break;
            case LQCollideShape.Rect:
                this.drawRect();
                break;
            case LQCollideShape.Polygon:
                this.drawPolygon();
                break;
        }
    }

    private drawRect() {
        const minX = -this._size.width * 0.5 + this._offset.x;
        const maxX = this._size.width * 0.5 + this._offset.x;
        const minY = -this._size.height * 0.5 + this._offset.y;
        const maxY = this._size.height * 0.5 + this._offset.y;

        this._debugDrawer.moveTo(minX, minY);
        this._debugDrawer.lineTo(minX, maxY);
        this._debugDrawer.lineTo(maxX, maxY);
        this._debugDrawer.lineTo(maxX, minY);
        this._debugDrawer.lineTo(minX, minY);
        this._debugDrawer.stroke();
    }

    private drawPolygon() {
        if (this._polygon_points.length === 0) {
            return;
        }

        this._debugDrawer.moveTo(this._polygon_points[0].x + this._offset.x, this._polygon_points[0].y + this._offset.y);
        for (let i = 1; i < this._polygon_points.length; i++) {
            this._debugDrawer.lineTo(this._polygon_points[i].x + this._offset.x, this._polygon_points[i].y + this._offset.y);
        }
        this._debugDrawer.lineTo(this._polygon_points[0].x + this._offset.x, this._polygon_points[0].y + this._offset.y);
        this._debugDrawer.stroke();
    }

    update_size(width: number, height: number) {
        width *= this.node.scale;
        height *= this.node.scale;

        this._size.width = width;
        this._size.height = height;

        if (this.world_rect) {
            this.world_rect.width = width;
            this.world_rect.height = height;
            this.world_rect.half_width = width * 0.5;
            this.world_rect.half_height = height * 0.5;
        }

        this.draw_shape();
    }

    init_lq_collide() {
        this.world_rect = new LQRect(0, 0, this._size.width, this._size.height);
        this.draw_shape();

        const groupInfo = LQCollideSystem.get_info_by_id(this.collide_group_id);
        this.collide_mask = groupInfo.mask;
        this.collide_category = groupInfo.category;
        this.collide_id = LQCollide.idMaker++;
    }

    enable_lq_collide() {
        if (this.collide_status === LQCollideStatus.Live) {
            console.warn(this.node.name + "重复添加");
            return;
        }

        this.is_enable = true;
        this.collide_status = LQCollideStatus.Live;
        LQCollideSystem.add_collide(this);
    }

    disable_lq_collide() {
        if (this.collide_status !== LQCollideStatus.Live) {
            return;
        }

        this.is_enable = false;
        this.collide_status = LQCollideStatus.Idle;
        LQCollideSystem.remove_collide(this);
    }

    update_lq_collide() {
    }

    on_collide(other?: LQCollide) {
        if (LQCollideConfig.switch_print_log) {
            console.log(this.node.name + " collide");
        }
    }

    on_enter(other?: LQCollide) {
        if (LQCollideConfig.switch_print_log) {
            console.log(this.node.name + " on_enter");
        }
    }

    on_exit(other?: LQCollide) {
        if (LQCollideConfig.switch_print_log) {
            console.log(this.node.name + " on_exit");
        }
    }

}
export { LQCollide };
