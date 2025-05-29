// logic for getting list of courses from an HTTP service

// don't have decorator for services, so it's essentially a plain typescript class
// this helps separates or decouples our components from this logic
export class CoursesService {
    getCourses() {
        return ["course1", "course2", "course3", "course4"];
    }
}