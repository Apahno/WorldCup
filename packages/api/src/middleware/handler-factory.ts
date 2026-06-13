import { prisma } from '@worldcup/db';
import type { ApiResponse, ApiError } from '@worldcup/core';
import { ZodError, type ZodSchema } from 'zod';

/**
 * Framework-agnostic HTTP context.
 * In Next.js: created from NextRequest
 * In Hono/Express: created from their context objects
 */
export interface HttpContext {
  method: string;
  url: string;
  params: Record<string, string>;
  query: Record<string, string>;
  body?: unknown;
  headers: Headers;
}

export interface HandlerConfig<TQuery, TBody, TResult> {
  querySchema?: ZodSchema<TQuery>;
  bodySchema?: ZodSchema<TBody>;
  handler: (ctx: {
    query: TQuery;
    body: TBody;
    params: Record<string, string>;
    db: typeof prisma;
  }) => Promise<ApiResponse<TResult>>;
  cache?: { ttl: number };
}

/**
 * Creates a handler function that accepts an HttpContext and returns a Response.
 * The handler is framework-agnostic — it uses standard Request/Response.
 */
export function createHandler<TQuery = Record<string, never>, TBody = never, TResult = unknown>(
  config: HandlerConfig<TQuery, TBody, TResult>,
) {
  return {
    async run(ctx: HttpContext): Promise<Response> {
      try {
        // Parse query
        let query = {} as TQuery;
        if (config.querySchema) {
          query = config.querySchema.parse(ctx.query) as TQuery;
        }

        // Parse body
        let body = undefined as TBody;
        if (config.bodySchema && ctx.body) {
          body = config.bodySchema.parse(ctx.body) as TBody;
        }

        // Execute handler
        const result = await config.handler({
          query,
          body: body!,
          params: ctx.params,
          db: prisma,
        });

        return new Response(JSON.stringify(result), {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            ...(config.cache ? { 'Cache-Control': `public, max-age=${config.cache.ttl}` } : {}),
          },
        });
      } catch (err) {
        if (err instanceof ZodError) {
          const error: ApiError = {
            error: {
              code: 'VALIDATION_ERROR',
              message: err.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', '),
            },
          };
          return new Response(JSON.stringify(error), {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        const error: ApiError = {
          error: {
            code: 'INTERNAL_ERROR',
            message: err instanceof Error ? err.message : 'Unknown error',
          },
        };
        return new Response(JSON.stringify(error), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    },
  };
}
