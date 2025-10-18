# Dockerfile for ChainWeave AI Backend - Cloud Run
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --omit=dev

# Copy the built application
COPY dist/ ./dist/

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S chainweave -u 1001

# Change ownership
RUN chown -R chainweave:nodejs /app
USER chainweave

# Expose port (Cloud Run uses PORT env var)
EXPOSE 5000

# Start the application
CMD ["npm", "start"]
