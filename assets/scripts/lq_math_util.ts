// @ts-nocheck
import * as cc from "cc";
export let LQMathUtil: any = {
    random(min: number, max: number): number {
        if (min === max) {
            return min;
        }

        return min < max
            ? Math.random() * (max - min) + min
            : Math.random() * (min - max) + max;
    },

    random_int(min: number, max: number): number {
        return Math.floor(this.random(min, max));
    },

    get_radians(from: cc.Vec2, to: cc.Vec2): number {
        const radians = Math.atan2(to.y - from.y, to.x - from.x);
        return radians > 0 ? radians : radians + Math.PI * 2;
    },

    intersects_rect(left: any, right: any): boolean {
        return Math.abs(left.x - right.x) < left.half_width + right.half_width
            && Math.abs(left.y - right.y) < left.half_height + right.half_height;
    },

    intersects_point_rect(point: cc.Vec2, rect: any): boolean {
        return point.x > rect.x - rect.width * 0.5
            && point.x < rect.x + rect.width * 0.5
            && point.y > rect.y - rect.height * 0.5
            && point.y < rect.y + rect.height * 0.5;
    },

    intersects_point_circle(point: cc.Vec2, center: cc.Vec2, radius: number): boolean {
        return point.sub(center).magSqr() < radius * radius;
    },

    intersects_circle(leftCenter: cc.Vec2, leftRadius: number, rightCenter: cc.Vec2, rightRadius: number): boolean {
        return leftCenter.sub(rightCenter).mag() < leftRadius + rightRadius;
    },

    intersects_circle_rect(center: any, radius: number, rect: any): boolean {
        const offsetX = center.x - rect.x;
        const offsetY = center.y - rect.y;
        const closestX = Math.max(Math.min(offsetX, rect.half_width), -rect.half_width);
        const closestY = Math.max(Math.min(offsetY, rect.half_height), -rect.half_height);

        return (closestX - offsetX) * (closestX - offsetX)
            + (closestY - offsetY) * (closestY - offsetY) <= radius * radius;
    },
};
