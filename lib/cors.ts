import { NextResponse } from "next/server";

const allowedOrigins = [
  process.env.NEXT_PUBLIC_BASE_URL,
  process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
  "http://localhost:3000",
].filter((origin): origin is string => Boolean(origin));

export function getCorsHeaders(origin?: string): Record<string, string> {
  const isAllowed =
    Boolean(origin) &&
    allowedOrigins.some((allowed) => origin!.startsWith(allowed));
  return {
    "Access-Control-Allow-Origin": isAllowed
      ? origin!
      : allowedOrigins[0] || "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Credentials": "true",
  };
}

type RouteHandler<TReq extends Request, TArgs extends unknown[]> = (
  req: TReq,
  ...args: TArgs
) => Promise<Response> | Response;

export function withCors<
  TReq extends Request = Request,
  TArgs extends unknown[] = [],
>(handler: RouteHandler<TReq, TArgs>): RouteHandler<TReq, TArgs> {
  return async (req: TReq, ...args: TArgs): Promise<Response> => {
    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: getCorsHeaders(req.headers.get("origin") || undefined),
      });
    }

    const response = await handler(req, ...args);
    const headers = getCorsHeaders(req.headers.get("origin") || undefined);

    Object.entries(headers).forEach(([key, value]) => {
      if (!response.headers.has(key)) response.headers.set(key, value);
    });

    return response;
  };
}

export function handleCORS(
  req: Request,
): NextResponse | Record<string, string> {
  const origin = req.headers.get("origin");
  const headers = getCorsHeaders(origin || undefined);

  if (req.method === "OPTIONS") {
    return new NextResponse(null, { status: 204, headers });
  }

  return headers;
}
