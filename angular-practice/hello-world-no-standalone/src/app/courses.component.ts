// angular tutorial, to have app.module.ts create new project with --no-standalone


// if title of file has multiple words use - to separate so courses-form.component.ts

// creating a plain typescript class
// pascal naming convention (all words have uppercased first letters)
// in order to make it a component, you need to add some metadata to it using decorator

// import decorator, @angular/core is core library of angular
import { Component } from "@angular/core"; // decorator called component that you can attach to class to make it a component
import { CoursesService } from "./courses.service";

// export so angular can see it
// decorator function, takes an argument
@Component({ // pass in an object
    // properties to tell angular how component works

    // these are HTML elements like <courses>, and angular can render it later
    selector: "courses", // often use selector, set to CSS selector

    /** this selector (courses) means, anywhere we have an element like courses, angular is going to render the 
    * template for this component inside that element
    */

    // can put template in separate file because it can get long
    // `` allows for multiple lines and h2 is second-level heading
    /** 
     * <ul> defines an unordered list,
     * <li> is type attribute to specify type of list item
     * angular building blocks called directive to manipulate Dom
     * can add or remove existing Dom element or change class or style, etc
     * ngFor is special directive, use like attribute in HTML
     * asterisk (*) prefix is special syntax when using directive
     * if you're modifying structure of Dom, you should prefix that directive with asterisk
     * summary: when using direcrtive that modifies structure of Dom by adding or removing element, prefix asterisk
    */
    template: `
        <h2>{{ 'Title: ' + title + ' or ' + getTitle() }}</h2>
        <ul>
            <li *ngFor="let course of courses">
                {{ course }}
            </li>
        </ul>
    `, 
    // title syntax is called string interpolation
    // title is evaluated at runtime, and value of title field will be Dom (auto updates Dom)
    // can write any simple javaScript expressions
    /**  basic CSS: 
        * in CSS, to refernce an element like <courses> you use "courses", 
        * if it's <div class="courses"> use ".courses", 
        * if it's <div id="courses"> use "#courses"
    */
   standalone: false
})
export class CoursesComponent { // by convention, use suffix component in name of class
    title = "List of courses"; // field that holds title
    // courses = ["course1", "course2", "course3", "course4"];
    courses;

    constructor(service: CoursesService) {
        this.courses = service.getCourses();
    }

    getTitle() {
        return this.title;
    }

    // instead of hard coding courses, we need to get from server by calling HTTP endpoint
    // logic for calling an HTTP service
    /** 
     * problem is that logic is going to tightly couple component to HTTP endpoint
     * when want to write unit tests for class, don't want to be dependent upon live HTTP endpoint
     * want to create fake implementation of HTTP endpoint
     * issue of writing logic in this class: 
     *      1. tightly couple component to HTTP endpoint
     *      2. somewhere else in application, we're going to have another page where we display list of courses
     * then we have to repeat this logic for consuming that HTTP service in multiple places
     *      3. a component shouldn't include logic other than presentation logic (logic behind this view so
     * what should happen we click, select an item from drop down, etc) the details of how courses are retrieved
     * should be delegated somewhere else in your application
     * 
     * to implement the logic, we use services by defining a separate class which we call a service (there add logic)
     */
}

