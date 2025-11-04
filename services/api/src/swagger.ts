import swaggerJSDoc from 'swagger-jsdoc';

export const specs = swaggerJSDoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Home Solution API',
      version: '0.1.0'
    },
    servers: [{ url: '/api' }]
  },
  apis: ['./src/routes/*.ts']
});
