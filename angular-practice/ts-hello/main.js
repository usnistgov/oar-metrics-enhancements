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
var a;
var b;
var c;
var d; // any type
var e = [1, 2, 3];
var f = [1, true, 'a', false];
// constants
var ColorRed = 0;
var ColorGreen = 1;
var ColorBlue = 2;
// enums (container)
// default values are 0-n, good practice to set vlaues
var Color;
(function (Color) {
    Color[Color["Red"] = 0] = "Red";
    Color[Color["Green"] = 1] = "Green";
    Color[Color["Blue"] = 2] = "Blue";
    Color[Color["Purple"] = 3] = "Purple";
})(Color || (Color = {}));
;
var backgroundColor = Color.Red;
// type assertions
var word;
word = 'abc'; // since word is of type any, endsWith works with type string
// doesn't change type of variable at runtime, doesn't restructure object in memory
// only tells typescript compiler about type of variable to access intllisense
// These type assertions tells compiler that it's certain type, doesn't actually convert leading to runtime error
// let endsWithC = (<string>word).endsWith('c'); - one way of type assertion
// let alternativeWay = (word as string).endsWith('c'); - another way
// This converts and prevents runtime error message
var test = word.toString().endsWith('c');
// concept of arrow functions
var log2 = function (message) {
    console.log(message);
};
// if one line of code, can condense (ts is called arrow function, aka lambda expression)
var doLog1 = function (message) { return console.log(message); };
// could do doLog1 = message => but readability is worse
// no parameters
var doLog2 = function () { return console.log(); };
var drawPoint1 = function (point) {
    // ...
};
// if function signature has multiple parameters (a, b, c, d, e)
// encapsulate them into one parameter
var drawPoint = function (point) {
    // ...
};
// inline works fine with simple cases
// bit verbose, don't want to repeat object literal in multiple places (like if another function uses point object)
// call drawPoint, give object with two properties
drawPoint({
    x: 1,
    y: 2
    // name: 'Mosh' gives compile time error, drawPoint is expecting (x, y) properties
});
var getDistance = function (pointA, pointB) {
    // ...
};
// concept of cohesion: things that are related should stay in one unit/go together
// classes
var Point = /** @class */ (function () {
    // instances and access modifiers
    // don't need if you add the modifier in constructor
    // private x: number;
    // private y: number;
    // constructor (typescript can't have multiple constructors)
    // constructor(x?: number, y?: number) gives compile error if private
    function Point(x, y) {
        this.x = x;
        this.y = y;
        // when declaring private instance fields, they must be declared so x? don't work since also gives undefined
        // don't need these assignments because typescript compiler generates field and initializes
        // this.x = x;
        // this.y = y;
    }
    // methods
    Point.prototype.draw2 = function () {
        console.log('X: ' + this.x + ', Y: ' + this.y);
    };
    Point.prototype.getDistance = function (another) {
        // ...
    };
    return Point;
}());
// creating object Point
var point = new Point(1, 2);
point.draw2();
