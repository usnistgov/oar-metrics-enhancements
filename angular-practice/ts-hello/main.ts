// typescript tutorial


// rm main.js removes main.js file
// tsc main.ts creates a js file or reads ts file and writes into js file
// node main.js runs js code
// ls looks for files in folder
// code main.js/main.ts doesn't work (find alternative)

// practice
function log1(message) {
    console.log(message);
}

var message = "Hello World";
log1(message);


// var vs let
// var declares variable usable outside the block of code it was created in (global)
// let declares variable usable only within block of code (local)
// typescript allows to catch errors at compile time
// compile error using let i, typescript generator still compiles js code with var (no let)
function doSomething() {
    for (var i = 0; i < 5; i++) {
        console.log(i);
    }

    console.log("Finally: " + i);
}

doSomething();


// different types

// count can't be a char due to strong typing?
// let count = 5;
// count = 'a';

let a: number;
let b: boolean;
let c: string;
let d: any; // any type
let e: number[] = [1, 2, 3];
let f: any[] = [1, true, 'a', false]

// constants
const ColorRed = 0;
const ColorGreen = 1;
const ColorBlue = 2;

// enums (container)
// default values are 0-n, good practice to set vlaues
enum Color { Red = 0, Green = 1, Blue = 2, Purple = 3 };
let backgroundColor = Color.Red;


// type assertions
let word;
word = 'abc'; // since word is of type any, endsWith works with type string

// doesn't change type of variable at runtime, doesn't restructure object in memory
// only tells typescript compiler about type of variable to access intllisense
// These type assertions tells compiler that it's certain type, doesn't actually convert leading to runtime error
// let endsWithC = (<string>word).endsWith('c'); - one way of type assertion
// let alternativeWay = (word as string).endsWith('c'); - another way

// This converts and prevents runtime error message
let test = word.toString().endsWith('c');


// concept of arrow functions
let log2 = function(message) {
    console.log(message);
}

// if one line of code, can condense (ts is called arrow function, aka lambda expression)
let doLog1 = (message) => console.log(message);

// could do doLog1 = message => but readability is worse

// no parameters
let doLog2 = () => console.log();


// custom types
// better approach is using interface (declarations not implementations)
interface Point { // pascal naming convention (first letter uppercase)
    // commented out due to private variables in class
    // x: number,
    // y: number,
    draw1: () => void
}

let drawPoint1 = (point: Point) => { 
    // ...
}

// if function signature has multiple parameters (a, b, c, d, e)
// encapsulate them into one parameter
let drawPoint = (point: {x: number, y: number }) => { // inline annotations
    // ...
}
// inline works fine with simple cases
// bit verbose, don't want to repeat object literal in multiple places (like if another function uses point object)

// call drawPoint, give object with two properties
drawPoint({
    x: 1,
    y: 2
    // name: 'Mosh' gives compile time error, drawPoint is expecting (x, y) properties
})

let getDistance = (pointA: Point, pointB: Point) => {
    // ...
}


// concept of cohesion: things that are related should stay in one unit/go together
// classes
class Point {
    // instances and access modifiers
    // don't need if you add the modifier in constructor
    // private x: number;
    // private y: number;

    // constructor (typescript can't have multiple constructors)
    // constructor(x?: number, y?: number) gives compile error if private
    constructor(private x?: number, private y?: number) { // ? makes parameters optional to help with single constructor rule
        // when declaring private instance fields, they must be declared so x? don't work since also gives undefined
        // don't need these assignments because typescript compiler generates field and initializes
        // this.x = x;
        // this.y = y;
    }
    
    // methods
    draw2() {
        console.log('X: ' + this.x + ', Y: ' + this.y);
    }

    getDistance(another: Point) {
        // ...
    }

    // can use f2 and _ in front of x and y initialization to allow X to be x for method name
    // getters
    getX() {
        return this.x;
    }

    // setters
    setX(value) {
        if (value < 0)
            throw new Error("value cannot be less than 0.");

        this.x = value;
    }

    // property
    // if you have private fields that want read only access or setting values with basic validation
    // get X2() {
    //     return this.x;
    // }

    // set X2(value) {
    //     if (value < 0)
    //         throw new Error("value cannot be less than 0.");

    //     this.x = value;
    // }
}

// creating object Point
let point = new Point(1, 2);
// let x = point.X2;
// point.X2 = 10;
point.getX();
point.setX(10);
point.draw2();


// modules/modularity 
// each file is a module if exports for global access
// in {} put the types you want to import, multiple would be { a, b, c }
// ./ refers to current folder, no .ts in the end
import { Point1 } from "./point1" // name of module (related path to that module from this path)

let point1 = new Point1(1, 2);
point1.draw();

// in angular you don't use related paths in modules, you use library name as module name like @angular/core

// summary: in typescript, you divide the program into multiple files where each file you export one or more types
// these types can be classes, functions, simple variables, or objects and you need to import them wherever you need to use these types
// when having an import or export statement on top of a file, it is considered a module from typescripts pov
// in angular we also have concept of modules, but angular modules are different
// they aren't about organization of code in different files, but the organization of your application into smaller functional areas
