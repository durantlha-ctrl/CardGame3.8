import * as cc from "cc";
interface AStarNode {
    x: number;
    y: number;
    g: number;
    h: number;
    f: number;
    parent: AStarNode | null;
    walkable: boolean;
    costMultiplier: number;
}

interface AStarGrid {
    startNode: AStarNode;
    endNode: AStarNode;
    numCols: number;
    numRows: number;
    getNode(x: number, y: number): AStarNode;
}

/**
 * A* 寻路算法实现，基于网格 (Grid)。
 * 计算 startNode → endNode 的最短路径，结果可通过 `path` 取出。
 */
export class AStar {
    private _straightCost: number = 1;
    private _heuristic: (node: AStarNode) => number = this.manhattan;
    private _grid: AStarGrid;
    private _open: AStarNode[];
    private _closed: AStarNode[];
    private _startNode: AStarNode;
    private _endNode: AStarNode;
    private _path: AStarNode[];

    /** 寻路入口；成功返回 true，无可达路径返回 false。 */
    findPath(grid: AStarGrid): boolean {
        this._grid = grid;
        this._open = [];
        this._closed = [];
        this._startNode = this._grid.startNode;
        this._endNode = this._grid.endNode;
        this._startNode.g = 0;
        this._startNode.h = this._heuristic(this._startNode);
        this._startNode.f = this._startNode.g + this._startNode.h;
        return this.search();
    }

    private search(): boolean {
        let current = this._startNode;
        while (current !== this._endNode) {
            const minX = Math.max(0, current.x - 1);
            const maxX = Math.min(this._grid.numCols - 1, current.x + 1);
            const minY = Math.max(0, current.y - 1);
            const maxY = Math.min(this._grid.numRows - 1, current.y + 1);

            for (let nx = minX; nx <= maxX; nx++) {
                for (let ny = minY; ny <= maxY; ny++) {
                    if (nx !== current.x && ny !== current.y) {
                        continue;
                    }
                    const test = this._grid.getNode(nx, ny);
                    if (
                        test === current ||
                        !test.walkable ||
                        !this._grid.getNode(current.x, test.y).walkable ||
                        !this._grid.getNode(test.x, current.y).walkable
                    ) {
                        continue;
                    }

                    const cost = this._straightCost;
                    const g = current.g + cost * test.costMultiplier;
                    const h = this._heuristic(test);
                    const f = g + h;

                    if (this.isOpen(test) || this.isClosed(test)) {
                        if (test.f > f) {
                            test.f = f;
                            test.g = g;
                            test.h = h;
                            test.parent = current;
                        }
                    } else {
                        test.f = f;
                        test.g = g;
                        test.h = h;
                        test.parent = current;
                        this._open.push(test);
                    }
                }
            }

            this._closed.push(current);
            if (this._open.length === 0) {
                return false;
            }

            const len = this._open.length;
            for (let i = 0; i < len; i++) {
                for (let j = i + 1; j < len; j++) {
                    if (this._open[i].f > this._open[j].f) {
                        const tmp = this._open[i];
                        this._open[i] = this._open[j];
                        this._open[j] = tmp;
                    }
                }
            }
            current = this._open.shift()!;
        }

        this._path = [];
        let node: AStarNode = this._endNode;
        this._path.push(node);
        while (node !== this._startNode) {
            node = node.parent!;
            this._path.unshift(node);
        }
        return true;
    }

    get path(): AStarNode[] {
        return this._path;
    }

    private isOpen(node: AStarNode): boolean {
        for (let i = 0; i < this._open.length; i++) {
            if (this._open[i] === node) return true;
        }
        return false;
    }

    private isClosed(node: AStarNode): boolean {
        for (let i = 0; i < this._closed.length; i++) {
            if (this._closed[i] === node) return true;
        }
        return false;
    }

    /** 曼哈顿距离启发函数。 */
    manhattan(node: AStarNode): number {
        return (
            Math.abs(node.x - this._endNode.x) * this._straightCost +
            Math.abs(node.y + this._endNode.y) * this._straightCost
        );
    }

    get visited(): AStarNode[] {
        return this._closed.concat(this._open);
    }
}
