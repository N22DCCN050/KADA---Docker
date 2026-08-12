import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const openApiSpec = {
    openapi: '3.0.3',
    info: {
      title: 'KADA Next.js Docker API',
      version: '1.0.0',
      description: 'API documentation for KADA Next.js + PostgreSQL + Redis + MinIO S3 Docker system.',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Local Docker Server',
      },
    ],
    tags: [
      { name: 'Health', description: 'System health check' },
      { name: 'Users', description: 'User management endpoints' },
      { name: 'Documents', description: 'Document upload and MinIO S3 storage' },
    ],
    paths: {
      '/api/health': {
        get: {
          tags: ['Health'],
          summary: 'Get health status of PostgreSQL and Redis',
          responses: {
            '200': {
              description: 'Services are healthy',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'ok' },
                      services: {
                        type: 'object',
                        properties: {
                          postgres: { type: 'string', example: 'up' },
                          redis: { type: 'string', example: 'up' },
                        },
                      },
                      timestamp: { type: 'string', example: '2026-08-12T14:00:00.000Z' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/users': {
        get: {
          tags: ['Users'],
          summary: 'Get list of users (Cached with Redis)',
          responses: {
            '200': {
              description: 'List of users',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      source: { type: 'string', example: 'redis-cache' },
                      data: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            id: { type: 'string', example: 'f7c69cfd-0776-416b-97fb-7108c6474da4' },
                            name: { type: 'string', example: 'John Doe' },
                            email: { type: 'string', example: 'john@example.com' },
                            role: { type: 'string', example: 'user' },
                            createdAt: { type: 'string', example: '2026-08-12T14:00:00.000Z' },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ['Users'],
          summary: 'Create a new user',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'email'],
                  properties: {
                    name: { type: 'string', example: 'Jane Doe' },
                    email: { type: 'string', example: 'jane@example.com' },
                    role: { type: 'string', example: 'admin' },
                  },
                },
              },
            },
          },
          responses: {
            '201': {
              description: 'User created successfully',
            },
            '400': { description: 'Bad request - missing required fields' },
            '409': { description: 'Conflict - email already exists' },
          },
        },
      },
      '/api/documents': {
        get: {
          tags: ['Documents'],
          summary: 'Get list of documents',
          parameters: [
            {
              name: 'userId',
              in: 'query',
              required: false,
              schema: { type: 'string' },
              description: 'Filter documents by User ID',
            },
          ],
          responses: {
            '200': {
              description: 'List of document metadata',
            },
          },
        },
        post: {
          tags: ['Documents'],
          summary: 'Upload file to MinIO S3 & save metadata',
          requestBody: {
            required: true,
            content: {
              'multipart/form-data': {
                schema: {
                  type: 'object',
                  required: ['userId', 'file'],
                  properties: {
                    userId: { type: 'string', description: 'User ID owner of document' },
                    file: { type: 'string', format: 'binary', description: 'File to upload' },
                  },
                },
              },
            },
          },
          responses: {
            '201': { description: 'Document uploaded successfully' },
            '400': { description: 'Bad request' },
          },
        },
      },
      '/api/documents/{id}': {
        get: {
          tags: ['Documents'],
          summary: 'Get document metadata by ID',
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
          ],
          responses: {
            '200': { description: 'Document metadata' },
            '404': { description: 'Document not found' },
          },
        },
        delete: {
          tags: ['Documents'],
          summary: 'Delete document from MinIO S3 & PostgreSQL DB',
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
          ],
          responses: {
            '200': { description: 'Document deleted successfully' },
            '404': { description: 'Document not found' },
          },
        },
      },
      '/api/documents/{id}/download': {
        get: {
          tags: ['Documents'],
          summary: 'Download document file stream from MinIO S3',
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
          ],
          responses: {
            '200': {
              description: 'File stream download',
              content: {
                'application/octet-stream': {
                  schema: { type: 'string', format: 'binary' },
                },
              },
            },
            '404': { description: 'Document not found' },
          },
        },
      },
    },
  };

  return NextResponse.json(openApiSpec);
}
