export const swaggerSpec = {
    openapi: "3.0.0",
    info: {
      title: "Task Manager API",
      version: "1.0.0",
      description: "Auth and task endpoints. Task routes need a JWT.",
    },
    servers: [{ url: "http://localhost:5000" }],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      },
    },
    paths: {
      "/api/auth/signup": {
        post: {
          tags: ["Auth"],
          summary: "Create an account",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["fullName", "email", "password"],
                  properties: {
                    fullName: { type: "string", example: "Test User" },
                    email: { type: "string", example: "test@example.com" },
                    password: { type: "string", example: "Hello123!" },
                  },
                },
              },
            },
          },
          responses: {
            "201": { description: "Account created" },
            "400": { description: "Validation error" },
            "409": { description: "Email already registered" },
          },
        },
      },
      "/api/auth/signin": {
        post: {
          tags: ["Auth"],
          summary: "Sign in and receive a JWT",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["email", "password"],
                  properties: {
                    email: { type: "string", example: "test@example.com" },
                    password: { type: "string", example: "Hello123!" },
                  },
                },
              },
            },
          },
          responses: {
            "200": { description: "Returns token and user" },
            "401": { description: "Invalid email or password" },
          },
        },
      },
      "/api/tasks": {
        get: {
          tags: ["Tasks"],
          summary: "List my tasks",
          security: [{ bearerAuth: [] }],
          responses: {
            "200": { description: "Array of tasks" },
            "401": { description: "Missing or invalid token" },
          },
        },
        post: {
          tags: ["Tasks"],
          summary: "Create a task",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["title"],
                  properties: {
                    title: { type: "string", example: "Buy milk" },
                    description: { type: "string", example: "2 liters" },
                  },
                },
              },
            },
          },
          responses: {
            "201": { description: "Task created" },
            "400": { description: "Title is required" },
            "401": { description: "Missing or invalid token" },
          },
        },
      },
      "/api/tasks/{id}": {
        put: {
          tags: ["Tasks"],
          summary: "Update a task (title, description, completed)",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "integer" } },
          ],
          requestBody: {
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    description: { type: "string" },
                    completed: { type: "boolean" },
                  },
                },
              },
            },
          },
          responses: {
            "200": { description: "Updated task" },
            "404": { description: "Task not found" },
          },
        },
        delete: {
          tags: ["Tasks"],
          summary: "Delete a task",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "integer" } },
          ],
          responses: {
            "200": { description: "Task deleted" },
            "404": { description: "Task not found" },
          },
        },
      },
    },
  };