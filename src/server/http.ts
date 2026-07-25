import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ZodError } from "zod";
import { ApiError } from "@/server/errors";

type RouteContext<P extends Record<string, string> = Record<string, string>> = {
  params: Promise<P>;
};

type Handler<P extends Record<string, string> = Record<string, string>> = (
  req: NextRequest,
  ctx: RouteContext<P>,
) => Promise<NextResponse>;

export function withApiHandler<P extends Record<string, string> = Record<string, string>>(handler: Handler<P>): Handler<P> {
  return async (req, ctx) => {
    try {
      return await handler(req, ctx);
    } catch (err) {
      if (err instanceof ZodError) {
        return NextResponse.json(
          { error: { code: "VALIDATION_ERROR", message: "Validation failed", details: err.flatten() } },
          { status: 422 },
        );
      }
      if (err instanceof ApiError) {
        return NextResponse.json({ error: { code: err.code, message: err.message, details: err.details } }, { status: err.status });
      }
      console.error("[api] unhandled error", err);
      return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Something went wrong" } }, { status: 500 });
    }
  };
}

export function jsonOk<T>(data: T, meta?: Record<string, unknown>, status = 200) {
  return NextResponse.json(meta ? { data, meta } : { data }, { status });
}

export function jsonCreated<T>(data: T, meta?: Record<string, unknown>) {
  return jsonOk(data, meta, 201);
}

export function jsonNoContent() {
  return new NextResponse(null, { status: 204 });
}

export type PaginationParams = { page: number; pageSize: number };

export function parsePagination(searchParams: URLSearchParams, defaultPageSize = 12, maxPageSize = 50): PaginationParams {
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const pageSize = Math.min(maxPageSize, Math.max(1, Number(searchParams.get("pageSize")) || defaultPageSize));
  return { page, pageSize };
}

export function paginationMeta(page: number, pageSize: number, total: number) {
  return { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}
