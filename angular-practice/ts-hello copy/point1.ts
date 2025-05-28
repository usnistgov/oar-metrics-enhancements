// exporting to allow access to file
export class Point1 {
    constructor(private x?: number, private y?: number) {
    }

    draw() {
        console.log("X: " + this.x + " Y: " + this.y);
    }
}