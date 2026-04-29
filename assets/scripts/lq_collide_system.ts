import * as cc from "cc";
import { LQCollideShape } from "./lq_const";
import { LQMathUtil } from "./lq_math_util";
import { LQCollideConfig } from "./lq_collide_config";
import { LQRect } from "./lq_data";

interface QuadTreeItem {
    node: cc.Node;
    isValid: boolean;
    is_enable: boolean;
    is_open_func: boolean;
    collide_id: number;
    collide_category: number;
    collide_mask: number;
    collide_map: { [key: string]: any };
    _collide_shape: number;
    _offset: cc.Vec2;
    _polygon_points: cc.Vec2[];
    radius: number;
    world_rect: any;
    cache_polygon_points?: number[];
    follow_target_category?: number;
    update_lq_collide(): void;
    on_enter(other: QuadTreeItem): void;
    on_exit(other: QuadTreeItem): void;
    on_collide(other: QuadTreeItem): void;
}

class QuadTree {
    static tempCollideList: QuadTreeItem[] = [];
    static allCollideAreas: QuadTreeItem[][] = [];

    private collideList: QuadTreeItem[] = [];
    private childNodes: QuadTree[] = [];

    constructor(
        private rect: any,
        private maxObject: number = 10,
        private maxLevel: number = 4,
        private level: number = 0,
    ) {
    }

    split() {
        const nextLevel = this.level + 1;
        const halfWidth = this.rect.width * 0.5;
        const halfHeight = this.rect.height * 0.5;
        const x = this.rect.x;
        const y = this.rect.y;

        this.childNodes[0] = new QuadTree(new LQRect(x + halfWidth, y, halfWidth, halfHeight), this.maxObject, this.maxLevel, nextLevel);
        this.childNodes[1] = new QuadTree(new LQRect(x, y, halfWidth, halfHeight), this.maxObject, this.maxLevel, nextLevel);
        this.childNodes[2] = new QuadTree(new LQRect(x, y + halfHeight, halfWidth, halfHeight), this.maxObject, this.maxLevel, nextLevel);
        this.childNodes[3] = new QuadTree(new LQRect(x + halfWidth, y + halfHeight, halfWidth, halfHeight), this.maxObject, this.maxLevel, nextLevel);
    }

    getIndex(item: QuadTreeItem): number[] {
        const result: number[] = [];
        const middleX = this.rect.x + this.rect.half_width;
        const middleY = this.rect.y + this.rect.half_height;
        const inTop = item.world_rect.y + item.world_rect.half_height > middleY;
        const inLeft = item.world_rect.x - item.world_rect.half_width < middleX;
        const inRight = item.world_rect.x + item.world_rect.half_width > middleX;
        const inBottom = item.world_rect.y - item.world_rect.half_height < middleY;

        if (inRight && inTop) {
            result.push(0);
        }
        if (inLeft && inTop) {
            result.push(1);
        }
        if (inLeft && inBottom) {
            result.push(2);
        }
        if (inBottom && inRight) {
            result.push(3);
        }

        return result;
    }

    insert(item: QuadTreeItem) {
        if (this.childNodes.length > 0) {
            const indexes = this.getIndex(item);
            for (let i = 0; i < indexes.length; i++) {
                this.childNodes[indexes[i]].insert(item);
            }
            return;
        }

        this.collideList.push(item);

        if (this.collideList.length <= this.maxObject || this.level >= this.maxLevel) {
            return;
        }

        if (this.childNodes.length === 0) {
            this.split();
        }

        for (let i = 0; i < this.collideList.length; i++) {
            const indexes = this.getIndex(this.collideList[i]);
            for (let j = 0; j < indexes.length; j++) {
                this.childNodes[indexes[j]].insert(this.collideList[i]);
            }
        }

        this.collideList = [];
    }

    retrieve(item: QuadTreeItem) {
        if (this.collideList.length > 0) {
            QuadTree.tempCollideList.push.apply(QuadTree.tempCollideList, this.collideList);
        }

        if (this.childNodes.length === 0) {
            return;
        }

        const indexes = this.getIndex(item);
        for (let i = 0; i < indexes.length; i++) {
            this.childNodes[indexes[i]].retrieve(item);
        }
    }

    collectAllAreas() {
        if (this.collideList.length > 0) {
            QuadTree.allCollideAreas.push(this.collideList);
        }

        for (let i = 0; i < this.childNodes.length; i++) {
            this.childNodes[i].collectAllAreas();
        }
    }

    clear() {
        this.collideList = [];
        for (let i = 0; i < this.childNodes.length; i++) {
            this.childNodes[i].clear();
        }
        this.childNodes = [];
    }
}

function transformMat4(out: any, point: cc.Vec2, matrix: any) {
    const input = new cc.Vec3(point.x, point.y, 0);
    const world = new cc.Vec3();
    cc.Vec3.transformMat4(world, input, matrix);
    out.x = world.x;
    out.y = world.y;
    return out;
}

function getNodeWorldMatrix(node: any) {
    if (!node) {
        return null;
    }

    if (node.worldMatrix) {
        return node.worldMatrix;
    }

    if (typeof node.getWorldMatrix === "function") {
        const mat = new cc.Mat4();
        node.getWorldMatrix(mat);
        if (mat) {
            return mat;
        }
    }

    if (node._worldMatrix) {
        return node._worldMatrix;
    }

    return null;
}

function linePoint(x1: number, y1: number, x2: number, y2: number, px: number, py: number): boolean {
    const lineLength = distance(x1, y1, x2, y2);
    const pointDistance = distance(x1, y1, px, py) + distance(x2, y2, px, py);
    return Math.abs(lineLength - pointDistance) <= 1;
}

function distance(x1: number, y1: number, x2: number, y2: number): number {
    return Math.sqrt(Math.pow(x1 - x2, 2) + Math.pow(y1 - y2, 2));
}

function lineCircle(x1: number, y1: number, x2: number, y2: number, cx: number, cy: number, radius: number): boolean {
    const circleVector = [cx - x1, cy - y1];
    const lineVector = [x2 - x1, y2 - y1];
    const lineLength = dot(lineVector, lineVector);
    let percent = dot(circleVector, lineVector) / lineLength;

    percent = percent < 0 ? 0 : percent;
    percent = percent > 1 ? 1 : percent;

    const nearest = [
        lineVector[0] * percent + x1 - cx,
        lineVector[1] * percent + y1 - cy,
    ];

    return dot(nearest, nearest) <= radius * radius;
}

function dot(left: number[], right: number[]): number {
    return left[0] * right[0] + left[1] * right[1];
}

function polygonPoint(points: number[], x: number, y: number): boolean {
    let inside = false;

    for (let i = 0, j = points.length - 2; i < points.length; i += 2) {
        const crosses = points[i + 1] > y !== points[j + 1] > y
            && x < ((points[j] - points[i]) * (y - points[i + 1])) / (points[j + 1] - points[i + 1]) + points[i];
        if (crosses) {
            inside = !inside;
        }
        j = i;
    }

    if (inside) {
        return true;
    }

    for (let i = 0; i < points.length; i += 2) {
        const nextIndex = i === points.length - 2 ? 0 : i + 2;
        if (linePoint(points[i], points[i + 1], points[nextIndex], points[nextIndex + 1], x, y)) {
            return true;
        }
    }

    return false;
}

function polygonCircle(points: number[], x: number, y: number, radius: number): boolean {
    if (polygonPoint(points, x, y)) {
        return true;
    }

    for (let i = 0; i < points.length - 2; i += 2) {
        if (lineCircle(points[i], points[i + 1], points[i + 2], points[i + 3], x, y, radius)) {
            return true;
        }
    }

    return lineCircle(points[0], points[1], points[points.length - 2], points[points.length - 1], x, y, radius);
}

function polygonPolygon(left: number[], right: number[]): boolean {
    const shapes = [left, right];

    for (let shapeIndex = 0; shapeIndex < shapes.length; shapeIndex++) {
        const shape = shapes[shapeIndex];

        for (let pointIndex = 0; pointIndex < shape.length; pointIndex += 2) {
            const nextIndex = (pointIndex + 2) % shape.length;
            const normal = {
                x: shape[nextIndex + 1] - shape[pointIndex + 1],
                y: shape[pointIndex] - shape[nextIndex],
            };

            let leftMin: number = null;
            let leftMax: number = null;
            for (let i = 0; i < left.length; i += 2) {
                const projection = normal.x * left[i] + normal.y * left[i + 1];
                leftMin = leftMin === null || projection < leftMin ? projection : leftMin;
                leftMax = leftMax === null || projection > leftMax ? projection : leftMax;
            }

            let rightMin: number = null;
            let rightMax: number = null;
            for (let i = 0; i < right.length; i += 2) {
                const projection = normal.x * right[i] + normal.y * right[i + 1];
                rightMin = rightMin === null || projection < rightMin ? projection : rightMin;
                rightMax = rightMax === null || projection > rightMax ? projection : rightMax;
            }

            if (leftMax < rightMin || rightMax < leftMin) {
                return false;
            }
        }
    }

    return true;
}

function canCollide(left: QuadTreeItem, right: QuadTreeItem): boolean {
    return left !== right && (left.collide_category & right.collide_mask) !== 0;
}

function ensurePolygonCache(item: QuadTreeItem) {
    if (!item.cache_polygon_points) {
        LQCollideSystem.cache_polygon(item);
    }

    return item.cache_polygon_points;
}

function intersects(left: QuadTreeItem, right: QuadTreeItem): boolean {
    const leftShape = left._collide_shape;
    const rightShape = right._collide_shape;

    if (leftShape === LQCollideShape.Rect && rightShape === LQCollideShape.Rect) {
        return LQMathUtil.intersects_rect(left.world_rect, right.world_rect);
    }

    if (leftShape === LQCollideShape.Rect && rightShape === LQCollideShape.Circle) {
        return LQMathUtil.intersects_circle_rect(right.world_rect, right.radius, left.world_rect);
    }

    if (leftShape === LQCollideShape.Circle && rightShape === LQCollideShape.Rect) {
        return LQMathUtil.intersects_circle_rect(left.world_rect, left.radius, right.world_rect);
    }

    if (leftShape === LQCollideShape.Circle && rightShape === LQCollideShape.Circle) {
        return LQMathUtil.intersects_circle(left.world_rect, left.radius, right.world_rect, right.radius);
    }

    if (leftShape === LQCollideShape.Polygon && rightShape === LQCollideShape.Circle) {
        return polygonCircle(ensurePolygonCache(left), right.world_rect.x, right.world_rect.y, right.radius);
    }

    if (leftShape === LQCollideShape.Circle && rightShape === LQCollideShape.Polygon) {
        return polygonCircle(ensurePolygonCache(right), left.world_rect.x, left.world_rect.y, left.radius);
    }

    return polygonPolygon(ensurePolygonCache(left), ensurePolygonCache(right));
}

class CollideUpdateRunner {
    private flag = true;

    update() {
        if (LQCollideConfig.per_frame === 60) {
            LQCollideSystem.update_logic();
            return;
        }

        if (this.flag) {
            this.flag = false;
            LQCollideSystem.update_logic();
        } else {
            this.flag = true;
        }
    }
}

export let LQCollideSystem: any = {
    is_enable: false,
    collide_arr: [] as QuadTreeItem[],
    quad_tree: new QuadTree(
        new LQRect(
            LQCollideConfig.active_area_x,
            LQCollideConfig.active_area_y,
            LQCollideConfig.active_area_width,
            LQCollideConfig.active_area_height,
        ),
        LQCollideConfig.max_node_len,
        LQCollideConfig.max_node_level,
    ),
    tmp_bool: false,

    cache_polygon(item: QuadTreeItem) {
        item.cache_polygon_points = [];

        if (item._collide_shape === LQCollideShape.Rect) {
            const points = [
                item.world_rect.top_left(),
                item.world_rect.bottom_left(),
                item.world_rect.bottom_right(),
                item.world_rect.top_right(),
            ];

            for (let i = 0; i < points.length; i++) {
                item.cache_polygon_points.push(points[i].x, points[i].y);
            }
            return;
        }

        if (item._collide_shape !== LQCollideShape.Polygon) {
            return;
        }

        const angle = item.node.angle;
        const radians = cc.misc.degreesToRadians(angle);
        const sin = Math.sin(radians);
        const cos = Math.cos(radians);

        for (let i = 0; i < item._polygon_points.length; i++) {
            const point = item._polygon_points[i];
            const worldPoint = angle === 0
                ? item.world_rect.add(point)
                : new cc.Vec2(point.x * cos - point.y * sin + item.world_rect.x, point.x * sin + point.y * cos + item.world_rect.y);

            item.cache_polygon_points.push(worldPoint.x, worldPoint.y);
        }
    },

    updateWorldMatrix(node: any) {
        if (!node) {
            return;
        }

        if (node._parent) {
            this.updateWorldMatrix(node._parent);
        }

        if (typeof node.updateWorldTransform === "function") {
            node.updateWorldTransform();
            return;
        }

        if (!node._worldMatDirty || typeof node._calculWorldMatrix !== "function") {
            return;
        }

        this.tmp_bool = true;
        node._calculWorldMatrix();
        for (let i = 0; i < node._children.length; i++) {
            node._children[i]._worldMatDirty = true;
        }
    },

    update_world_rect(item: QuadTreeItem) {
        if (!item.world_rect) {
            return;
        }

        this.tmp_bool = false;
        this.updateWorldMatrix(item.node);

        if (this.tmp_bool) {
            item.cache_polygon_points = undefined;
        }

        const worldMatrix = getNodeWorldMatrix(item.node as any);
        if (!worldMatrix) {
            return;
        }

        transformMat4(item.world_rect, item._offset, worldMatrix);
    },

    update_collide_logic(item: QuadTreeItem) {
        if (item.is_open_func) {
            for (const id in item.collide_map) {
                if (!Object.prototype.hasOwnProperty.call(item.collide_map, id)) {
                    continue;
                }

                const collideInfo = item.collide_map[id];
                if (collideInfo.status === 1) {
                    collideInfo.status = 2;
                } else {
                    delete item.collide_map[id];
                    item.on_exit(collideInfo.collide);
                }
            }
        }

        item.update_lq_collide();
    },

    collide_other(left: QuadTreeItem, right: QuadTreeItem) {
        if (left.is_open_func) {
            const leftInfo = left.collide_map[right.collide_id];
            if (leftInfo) {
                leftInfo.status = 1;
            } else {
                left.collide_map[right.collide_id] = { collide: right, status: 1 };
                left.on_enter(right);
            }
        }

        if (right.is_open_func) {
            const rightInfo = right.collide_map[left.collide_id];
            if (rightInfo) {
                rightInfo.status = 1;
            } else {
                right.collide_map[left.collide_id] = { collide: left, status: 1 };
                right.on_enter(left);
            }
        }

        left.on_collide(right);
        right.on_collide(left);
    },

    add_collide(item: QuadTreeItem) {
        this.update_world_rect(item);
        this.collide_arr.push(item);
    },

    remove_collide(item: QuadTreeItem) {
        for (let i = this.collide_arr.length - 1; i >= 0; i--) {
            if (this.collide_arr[i].collide_id === item.collide_id) {
                this.collide_arr.splice(i, 1);
                break;
            }
        }
    },

    update_logic() {
        if (!this.is_enable) {
            return;
        }

        if (LQCollideConfig.switch_quad_tree) {
            this.update_logic_with_quad_tree();
        } else {
            this.update_logic_with_list();
        }
    },

    update_logic_with_quad_tree() {
        this.quad_tree.clear();

        for (let i = this.collide_arr.length - 1; i >= 0; i--) {
            const item = this.collide_arr[i];
            if (!item) {
                return;
            }

            if (!item.isValid) {
                this.collide_arr.splice(i, 1);
                continue;
            }

            this.update_collide_logic(item);
            if (item.is_enable) {
                this.update_world_rect(item);
                this.quad_tree.insert(item);
            }
        }

        QuadTree.allCollideAreas = [];
        this.quad_tree.collectAllAreas();

        for (let i = 0; i < QuadTree.allCollideAreas.length; i++) {
            const area = QuadTree.allCollideAreas[i];
            for (let leftIndex = 0; leftIndex < area.length; leftIndex++) {
                const left = area[leftIndex];
                for (let rightIndex = leftIndex + 1; rightIndex < area.length; rightIndex++) {
                    const right = area[rightIndex];
                    if (canCollide(left, right) && intersects(left, right)) {
                        this.collide_other(left, right);
                    }
                }
            }
        }
    },

    update_logic_with_list() {
        const activeList: QuadTreeItem[] = [];

        for (let i = this.collide_arr.length - 1; i >= 0; i--) {
            const item = this.collide_arr[i];
            if (!item) {
                return;
            }

            if (!item.isValid) {
                this.collide_arr.splice(i, 1);
                continue;
            }

            this.update_collide_logic(item);
            if (item.is_enable) {
                this.update_world_rect(item);
                activeList.push(item);
            }
        }

        for (let leftIndex = 0; leftIndex < activeList.length; leftIndex++) {
            const left = activeList[leftIndex];
            for (let rightIndex = leftIndex + 1; rightIndex < activeList.length; rightIndex++) {
                const right = activeList[rightIndex];
                if (canCollide(left, right) && intersects(left, right)) {
                    this.collide_other(left, right);
                }
            }
        }
    },

    get_group_by_index(index: number) {
        for (const key in LQCollideConfig.collide_group_map) {
            if (Object.prototype.hasOwnProperty.call(LQCollideConfig.collide_group_map, key)) {
                const info = LQCollideConfig.collide_group_map[key];
                if (info.index === index) {
                    return info;
                }
            }
        }
    },

    get_info_by_id(id: number) {
        let defaultInfo: any = null;

        for (const key in LQCollideConfig.collide_group_map) {
            if (!Object.prototype.hasOwnProperty.call(LQCollideConfig.collide_group_map, key)) {
                continue;
            }

            const info = LQCollideConfig.collide_group_map[key];
            if (info.id === id) {
                return info;
            }

            if (!defaultInfo) {
                defaultInfo = info;
            }
        }

        return defaultInfo;
    },

    find_nearest_collide(target: QuadTreeItem) {
        const list: QuadTreeItem[] = [];

        for (let i = this.collide_arr.length - 1; i >= 0; i--) {
            const item = this.collide_arr[i];
            if (target === item || !item.is_enable) {
                continue;
            }

            if (target.follow_target_category) {
                if (item.collide_category === target.follow_target_category) {
                    list.push(item);
                }
            } else if ((item.collide_category & target.collide_mask) !== 0) {
                list.push(item);
            }
        }

        list.sort((left, right) => {
            return target.world_rect.sub(left.world_rect).magSqr() - target.world_rect.sub(right.world_rect).magSqr();
        });

        return list[0];
    },

    clear(destroyNode: boolean = false) {
        if (destroyNode) {
            for (let i = this.collide_arr.length - 1; i >= 0; i--) {
                const item = this.collide_arr[i];
                if (item.isValid) {
                    item.node.destroy();
                }
            }
        }

        this.collide_arr = [];
    },

    check_collide(target: QuadTreeItem) {
        let list: QuadTreeItem[] = this.collide_arr;
        const result: QuadTreeItem[] = [];

        if (LQCollideConfig.switch_quad_tree) {
            QuadTree.tempCollideList = [];
            this.quad_tree.retrieve(target);
            list = QuadTree.tempCollideList;
        }

        for (let i = 0; i < list.length; i++) {
            const item = list[i];
            if (canCollide(target, item) && intersects(target, item)) {
                result.push(item);
            }
        }

        return result;
    },
};

cc.game.on(cc.game.EVENT_GAME_INITED, () => {
    if (!LQCollideConfig.switch_auto_run) {
        return;
    }

    const runner = new CollideUpdateRunner();
    const scheduler = cc.director.getScheduler();
    scheduler.enableForTarget(runner);
    scheduler.scheduleUpdate(runner, cc.Scheduler.PRIORITY_SYSTEM, false);
});
