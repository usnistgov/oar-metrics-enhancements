# oar-metrics-enhancements Project Plan

- Intern Name: Hagan Yeoh
- Mentor Name: Deoyani Nandrekar-Heinis
- Start Date: May 19 2025
- End Date: July 2025

**Project Goal:**
Enhance the current Public Data Repository (PDR) metrics reporting by creating additional summary page. This page will highlight the data download per collection, total unique users per month, monthly total download etc. Another important feature we would like to add is to have a citation metrics displayed on the metrics pages.

Expections from intern:
To learn fundamental technologies (Python, Angular, REST API), get familiar to use systems like Docker, understand the current (Public data repository)PDR system usage, explore REST Web API interfaces and contribute to the existing web application. If the basic requirements are accomplished well in time, we would like to explore some GPU usgae and allowed AI tools and techniques to improve the system.

**Key Technologies:** Python, Docker, REST APIs, Angular.

## Weekly Breakdown:

### Week 1:  Introduction and Python, Angular Fundamentals 

**Goals:**
 * Introduction to the team, project, and internship expectations.
 * Set up development environment (Python, IDE).
 * Learn basic Python syntax, data types, operators, control flow.
 * Understand basic file I/O in Python.
 * Introduction to version control (Git and GitHub).

**Activities:**
 * Onboarding meetings and introductions.
 * Install all the required software Python, Angular, Java, Docker, Git
 * Install a suitable IDE (e.g., VS Code, PyCharm).
 * Work through introductory Python tutorials and exercises.
 * Learn basic Git commands (clone, add, commit, push, pull).
 * Create a GitHub account and repository.
   
**Deliverables:**
  * Development environment set up.
  * Completion of basic Python tutorials.
  * Familiarity with Git and GitHub basics.


### Week 2: Angular, Python basics, Git and Introduction to Docker (Focus: Expanding Python Skills & Angular Basics)

**Goals:**
* Learn about Python functions, modules, and packages.
* Learn basics of angular
* Use basic Git commands which you learned in the last week
* Learn how to use REST API
* Understand object-oriented programming (OOP) concepts in Python.
* Introduction to Docker concepts: containers, images, Dockerfile.
* Learn basic Docker commands (run, ps, images, build).
  
  
**Activities:**

* Work through intermediate Python tutorials and exercises.
* Work through the angular application, how to run, update etc
* Read introductory Docker documentation.
* Install Docker Desktop and run a simple container.
* Build a basic Docker image using a Dockerfile.

**Deliverables:**

* Basic understanding of Angular applications
* Basic Understanding of Python functions, modules, and OOP.
* Basic proficiency in using Docker commands.
* A simple custom Docker image.

  
### Week 3: Introduction to Angular and Current Frontend Codebase (Focus: Frontend Familiarization)

**Goals:**
* Understand the basics of Angular framework (components, modules, services, routing).
* Set up the Angular development environment.
* Explore the structure and organization of the current Angular codebase.
* Identify the relevant components and services for the new page.

**Activities:**
* Work through introductory Angular tutorials and documentation.
* Install Node.js and Angular CLI.
* Clone and run the current Angular project locally.
* Explore the project file structure and key components.
* Understand the existing routing configuration.

**Deliverables:**
* Angular development environment set up.
* Basic understanding of Angular concepts.
* Familiarity with the structure of the current Angular codebase.

### Week 4: Python, Angular  for API Interaction (Focus: Data Acquisition with Python)

**Goals:**

* Learn how to make HTTP requests using Angular
* Learn how to make HTTP requests using Python (e.g., with the requests library).
* Understand how to handle API responses (JSON parsing).
* Write Angular App or Python scripts to interact with the identified REST APIs.
* Implement basic error handling.

**Activities:** 

* Learn the requests library in Python.
* Practice making GET requests to public APIs.
* Write Angular/Python scripts to fetch data from the target REST APIs.
* Learn how to parse JSON responses using Python.
* Implement basic error handling (e.g., handling connection errors, invalid responses).

**Deliverables:**

* Simple angular application to retrieve data from the REST Api
* Python scripts that can successfully retrieve data from the target REST APIs.
* Code demonstrating JSON parsing and basic error handling.

### Week 5: Data Processing and Preparation with Python (Focus: Data Manipulation)

**Goals:**
* Learn how to process and manipulate the data retrieved from the APIs .
* Understand data structures like lists and dictionaries for data organization.
* Explore different Angular libraries to display data in various formats
* Explore data manipulation libraries like Pandas (introduction).
* Prepare the data in a format suitable for display on the new web page.

**Activities:**
* Practice data manipulation techniques in Python.
* Introduction to the Pandas library for data analysis and manipulation.
* Write Python scripts to transform and clean the API data.
* Design the data structure required for the new Angular page.

**Deliverables:**
* Python scripts that process and prepare the API data.
* Understanding of how to structure the data for the frontend.

### Week 6:Understanding the Current PDR System Architecture (Focus: System Familiarization)

**Goals:**

* Gain a high-level understanding of the current system's architecture.
* Identify key components, data flows, and technologies used.
* Understand how data is currently processed and stored.
* Identify the relevant REST APIs for the project.

**Activities:**

* Meetings with team members to discuss system architecture.
* Review system documentation and diagrams (if available).
* Explore the existing codebase (if access is granted).
* Identify and understand the relevant REST API endpoints and their data structures.

**Deliverables:**
* A diagram or written summary of the current system architecture (at a high level).
* List of relevant REST API endpoints and their basic functionality.

  
### Week 7: Developing the New Angular Page - Structure and Basic UI (Focus: Frontend Development - Part 1)

**Goals:**
* Create a new Angular component for displaying the results.
* User existing angular project and understand the structure
* Define the basic structure and layout of the new page using HTML and CSS.
* Implement basic UI elements to present the data.

**Activities:**
* Use Angular CLI to generate the new component.
* Write the HTML template for the new page.
* Apply basic CSS styling to the page elements.
* Explore Angular's template syntax for data binding.

**Deliverables:**
* A new Angular component with a basic HTML structure and CSS styling in existing project.

### Week 8: Integrating the REST API Data into the Angular Page (Focus: Frontend Development - Part 2)

**Goals:**
* Create an Angular service to fetch data from the backend REST API.
* Use Angular's HttpClient module to make API calls.
* Display the fetched data on the new page using data binding.
* Handle loading states and potential errors in the UI.

**Activities:**
* Create an Angular service using Angular CLI.
* Implement the logic to make HTTP requests to the API endpoint (initially potentially using mock data or a simplified backend).
* Bind the API response data to the HTML template.
* Implement basic UI feedback for loading and error scenarios.
  
**Deliverables:**
* An Angular service that can fetch data (even if initially mocked).
* The new Angular page displaying data fetched from an API (potentially mocked).


### Week 9: Connecting Python Scripts to the Backend (Focus: Backend Integration)

**Goals:**
* Understand how the Python scripts will be deployed and accessed (potentially via a simple backend framework like Flask or FastAPI, or as standalone scripts).
* (If applicable) Learn the basics of a lightweight Python web framework (Flask/FastAPI).
* Ensure the Python scripts can provide the processed data via a REST API endpoint.

**Activities:**
* Discuss the backend architecture and deployment strategy with the mentor.
* (If applicable) Learn the basics of Flask or FastAPI.
* Modify the Python scripts to serve the processed data through a REST API endpoint.
* Test the API endpoint to ensure it returns the expected data.

**Deliverables:**
* A functional REST API endpoint (built with Python) that serves the processed data.

### Week 10: Integrating Frontend and Backend (Focus: End-to-End Integration & Testing)

**Goals:**

* Update the Angular service to consume the actual REST API endpoint provided by the Python scripts.
* Test the complete data flow from the backend to the frontend.
* Implement any necessary data transformations or adjustments on the frontend.
* Address any integration issues and bugs.

**Activities:**
* Update the Angular service URL to point to the Python backend API.
* Test the data flow by accessing the new Angular page.
* Debug any issues related to data fetching, display, or formatting.
* Implement any necessary UI/UX improvements.

**Deliverables:**
* A fully functional new Angular page displaying data fetched from the Python backend API.
* Basic testing of the integration.

### Week 11: Documentation, Refinement, and Presentation (Focus: Finalization and Communication)

**Goals:**
* Write clear and concise documentation for the developed scripts and the new Angular page.
* Refine the code and UI based on feedback and testing.
* Prepare a presentation to showcase the project成果.

**Activities:**

* Document the Python scripts, API endpoints, and the Angular component.
* Review and refactor the code for clarity and efficiency.
* Conduct final testing and bug fixes.
* Prepare slides and a demo for the final presentation.
* Deliverables:
* Project documentation (code comments, README files).
* Final version of the Python scripts and Angular code.
* Project presentation.


**Throughout the Internship:**

* Regular meetings with the mentor for progress updates, guidance, and feedback.
* Active participation in team discussions and meetings.
* Self-directed learning using online resources, documentation, and tutorials.
* Proactive problem-solving and seeking help when needed.
* Adherence to coding standards and best practices.

**Assessment:**

The intern's performance will be assessed based on:

* Technical skills acquired (Python, Docker, Angular, REST APIs).
* Understanding of the current system.
* Quality of the developed scripts and web page.
* Problem-solving abilities.
* Communication and teamwork.
* Documentation and presentation skills.
* Meeting deadlines and taking initiative.
This plan provides a structured framework for the 11-week internship. The specific tasks and timelines may be adjusted based on the intern's progress, project requirements, and mentor guidance. Good luck!

========================================================


**Python Fundamentals Courses:**

To help you get started, here are some resources to learn Python. Feel free to pick the course that you like the most:

Python for Everybody (Coursera)

Python for Everybody
This course will provide you with a solid foundation in Python.
Python Tutorial for Beginners (YouTube)

Python Tutorial for Beginners
A comprehensive YouTube tutorial to get you up to speed quickly.
Interactive Python Tutorial (LearnPython.org)

Interactive Python Tutorial
An interactive platform where you can learn Python by doing exercises directly in your browser.
These courses will provide you with a solid foundation in Python.

