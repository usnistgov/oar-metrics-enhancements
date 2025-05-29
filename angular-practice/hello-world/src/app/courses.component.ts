// angular tutorial


// if title of file has multiple words use - to separate so courses-form.component.ts

// creating a plane typescript class
// pascal naming convention (all words have uppercased first letters)
// in order to make it a component, you need to add some metadata to it using decorator

// import decorator, @angular/core is core library of angular
import { Component } from "@angular/core"; // decorator called component that you can attach to class to make it a component

// export so angular can see it
// decorator function, takes an argument
@Component({ // pass in an object
    // properties to tell angular how component works

    // these are HTML elements like <courses>, and angular can render it later
    selector: "courses", // often use selector, set to CSS selector
    /**  basic CSS: 
        * in CSS, to refernce an element like <courses> you use "courses", 
        * if it's <div class="courses"> use ".courses", 
        * if it's <div id="courses"> use "#courses"
    */
   // can put template in separate file because it can get long
   template: "<h2>Courses</h2>" // h2 is second-level heading
})
export class CoursesComponent { // by convention, use suffix component in name of class

}