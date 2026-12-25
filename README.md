\# JEE Mock Platform



A web-based mock examination platform designed for JEE (Joint Entrance Examination) aspirants. The platform provides subject-wise mock tests, question management, bulk question uploads, and performance evaluation.



\## Features



\- \*\*User Registration and Login\*\* – User authentication.

\- \*\*Subject Selection\*\* – Physics, Chemistry, and Mathematics.

\- \*\*Mock Tests\*\* – Subject-wise JEE practice tests.

\- \*\*Timed Examinations\*\* – Tests with configurable durations.

\- \*\*Question Management\*\* – Admin can add questions and options.

\- \*\*Bulk Question Upload\*\* – Import questions using CSV files.

\- \*\*Automatic Evaluation\*\* – Evaluate submitted answers.

\- \*\*Test Results and History\*\* – Review scores and previous attempts.



\## Technology Stack



\### Frontend

\- React

\- TypeScript

\- Vite

\- CSS



\### Backend

\- Java 11

\- Spring Boot

\- Spring Data JPA

\- Spring Security

\- MySQL Connector



\### Database

\- MySQL



\## Project Structure



```text

jeeplatform/

├── jee-mock/                  # Spring Boot backend

├── jee-mock-frontend/         # React frontend

├── database/

│   └── mocktest1\_schema.sql   # Database schema

└── README.md

```



\## Prerequisites



Install the following before running the application:



\- Java 11

\- Maven

\- Node.js and npm

\- MySQL

\- Git



\## Database Setup



1\. Open MySQL Workbench.

2\. Create a database named `jee\_mock`.

3\. Import the SQL file from `database/mocktest1\_schema.sql`.



\## Backend Setup



1\. Open the `jee-mock` folder.

2\. Configure your MySQL connection in `src/main/resources/application.properties`.

3\. Set the `DB\_PASSWORD` environment variable to your MySQL password.

4\. Run the Spring Boot application.



Backend URL:



`http://localhost:8081`



\## Frontend Setup



1\. Open a terminal in the `jee-mock-frontend` folder.

2\. Install dependencies:



```bash

npm install

```



3\. Start the development server:



```bash

npm run dev

```



Open the local URL displayed in the terminal.



\## Future Enhancements



\- Chapter-wise practice tests.

\- Advanced performance analytics.

\- More JEE Main and Advanced question banks.

\- Improved admin dashboard.

\- Deployment to a cloud platform.



\## Author

\# JEE Mock Platform



A web-based mock examination platform designed for JEE (Joint Entrance Examination) aspirants. The platform provides subject-wise mock tests, question management, bulk question uploads, and performance evaluation.



\## Features



\- \*\*User Registration and Login\*\* – User authentication.

\- \*\*Subject Selection\*\* – Physics, Chemistry, and Mathematics.

\- \*\*Mock Tests\*\* – Subject-wise JEE practice tests.

\- \*\*Timed Examinations\*\* – Tests with configurable durations.

\- \*\*Question Management\*\* – Admin can add questions and options.

\- \*\*Bulk Question Upload\*\* – Import questions using CSV files.

\- \*\*Automatic Evaluation\*\* – Evaluate submitted answers.

\- \*\*Test Results and History\*\* – Review scores and previous attempts.



\## Technology Stack



\### Frontend

\- React

\- TypeScript

\- Vite

\- CSS



\### Backend

\- Java 11

\- Spring Boot

\- Spring Data JPA

\- Spring Security

\- MySQL Connector



\### Database

\- MySQL



\## Project Structure



```text

jeeplatform/

├── jee-mock/                  # Spring Boot backend

├── jee-mock-frontend/         # React frontend

├── database/

│   └── mocktest1\_schema.sql   # Database schema

└── README.md

```



\## Prerequisites



Install the following before running the application:



\- Java 11

\- Maven

\- Node.js and npm

\- MySQL

\- Git



\## Database Setup



1\. Open MySQL Workbench.

2\. Create a database named `jee\_mock`.

3\. Import the SQL file from `database/mocktest1\_schema.sql`.



\## Backend Setup



1\. Open the `jee-mock` folder.

2\. Configure your MySQL connection in `src/main/resources/application.properties`.

3\. Set the `DB\_PASSWORD` environment variable to your MySQL password.

4\. Run the Spring Boot application.



Backend URL:



`http://localhost:8081`



\## Frontend Setup



1\. Open a terminal in the `jee-mock-frontend` folder.

2\. Install dependencies:



```bash

npm install

```



3\. Start the development server:



```bash

npm run dev

```



Open the local URL displayed in the terminal.



\## Future Enhancements



\- Chapter-wise practice tests.

\- Advanced performance analytics.

\- More JEE Main and Advanced question banks.

\- Improved admin dashboard.

\- Deployment to a cloud platform.



\## Author



Vanita Shinde



Developed as a JEE Mock Examination Platform project.



