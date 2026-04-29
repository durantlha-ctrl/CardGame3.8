import * as cc from "cc";
import { Point } from "./Point";

/**
 * A* 寻路用的二维网格。
 * 内部以 _nodes[col][row] 存储 Point；提供 setWalkable / setGridNode 等接口。
 */
export class Grid {
    private _numCols: number;
    private _numRows: number;
    private _nodes: Point[][];
    private _startNode: Point;
    private _endNode: Point;

    constructor(numCols: number, numRows: number) {
        this._numCols = numCols;
        this._numRows = numRows;
        this._nodes = [];

        for (let c = 0; c < numCols; c++) {
            this._nodes[c] = [];
            for (let r = 0; r < numRows; r++) {
                this._nodes[c][r] = new Point(c, r);
            }
        }
    }

    getNode(col: number, row: number): Point {
        return this._nodes[col][row];
    }

    setGridNode(startCol: number, startRow: number, endCol: number, endRow: number): void {
        this._endNode = this._nodes[endCol][endRow];
        this._startNode = this._nodes[startCol][startRow];
    }

    setWalkable(col: number, row: number, walkable: boolean): void {
        this._nodes[col][row].walkable = walkable;
    }

    get startNode(): Point {
        return this._startNode;
    }

    get endNode(): Point {
        return this._endNode;
    }

    get numCols(): number {
        return this._numCols;
    }

    get numRows(): number {
        return this._numRows;
    }
}

export default Grid;
