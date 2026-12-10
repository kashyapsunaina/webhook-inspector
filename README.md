# Webhook Inspector

## Project Overview
Webhook Inspector is a developer debugging tool that generates unique webhook URLs and captures incoming HTTP requests in real time.

It allows developers to inspect request methods, headers, query parameters and request bodies through a simple web dashboard.

## Technologies Used
- Node.js
- Express.js
- HTML
- CSS
- JavaScript
- Server-Sent Events (SSE)

## Features
1. Generates unique webhook URLs.
2. Supports incoming GET, POST, PUT and other HTTP methods.
3. Captures request headers and query parameters.
4. Stores raw request bodies.
5. Parses JSON and URL-encoded form data.
6. Displays incoming requests in real time.
7. Provides request history.
8. Maintains a maximum of 20 requests per session.
9. Automatically expires inactive sessions after 15 minutes.

## Project Structure

Webhook inspector/
- server.js
- package.json
- node_modules/
- public/
  - index.html

## How to Run

1. Install Node.js.
2. Open the project folder in VS Code.
3. Install dependencies using:

   npm install express

4. Start the server:

   node server.js

5. Open the browser and visit:

   http://localhost:3000

6. Click Generate URL.
7. Send HTTP requests to the generated webhook URL.
8. View incoming requests on the live dashboard.

## Working
The backend generates a unique session ID using Node.js crypto. Express receives incoming HTTP requests and stores their details in memory.

Server-Sent Events (SSE) sends new request information to the frontend dashboard without requiring a page refresh.

## Conclusion
Webhook Inspector provides a simple environment for receiving, monitoring and inspecting HTTP requests in real time. It helps developers understand and debug webhook integrations.
