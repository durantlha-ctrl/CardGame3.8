import * as cc from "cc";
export enum LQCollideInfoList {
    default = 0,
    role = 1,
    role_bullet = 2,
    enemy = 3,
    enemy_bullet = 4,
    prop = 5,
}

export let LQCollideConfig: any = {
    switch_auto_run: true,
    switch_print_log: false,
    switch_quad_tree: true,
    max_node_len: 10,
    per_frame: 60,
    max_node_level: 4,
    active_area_x: 0,
    active_area_y: 0,
    active_area_width: 1000,
    active_area_height: 1000,
    collide_group_map: {
        default: {
            id: 1,
            category: 1,
            index: LQCollideInfoList.default,
            mask: 3,
        },
        role: {
            id: 2,
            category: 2,
            index: LQCollideInfoList.role,
            mask: 3,
        },
        role_bullet: {
            id: 3,
            category: 4,
            index: LQCollideInfoList.role_bullet,
            mask: 0,
        },
        enemy: {
            id: 4,
            category: 8,
            index: LQCollideInfoList.enemy,
            mask: 0,
        },
        enemy_bullet: {
            id: 5,
            category: 16,
            index: LQCollideInfoList.enemy_bullet,
            mask: 0,
        },
        prop: {
            id: 6,
            category: 32,
            index: LQCollideInfoList.prop,
            mask: 0,
        },
    },
};
