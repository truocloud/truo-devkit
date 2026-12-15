# Remote TruoCloud MCP server. Build from the repository root:
#   docker build -f packages/mcp-remote/Dockerfile -t truo-mcp-remote .
# Bun is pinned like in CI (see .github/workflows/ci.yml).
FROM oven/bun:1.3.9-slim
WORKDIR /app
COPY package.json bun.lock ./
COPY packages/sdk packages/sdk
COPY packages/openapi packages/openapi
COPY packages/cli packages/cli
COPY packages/codegen packages/codegen
COPY packages/mcp-remote packages/mcp-remote
ENV NODE_ENV=production PORT=8080
USER bun
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=3s CMD bun -e "fetch('http://127.0.0.1:8080/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["bun", "packages/mcp-remote/src/index.ts"]
