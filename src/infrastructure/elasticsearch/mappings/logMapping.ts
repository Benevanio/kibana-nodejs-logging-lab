export const logIndexMapping = {
  properties: {
    application: { type: 'keyword' },
    service: { type: 'keyword' },
    level: { type: 'keyword' },
    message: { type: 'text' },
    userId: { type: 'keyword' },
    createdAt: { type: 'date' },
    metadata: { type: 'object', enabled: true },
  },
} as const;
