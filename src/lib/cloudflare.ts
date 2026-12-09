// Cloudflare 绑定访问层：
// 在 Cloudflare Workers 上（OpenNext 运行时）通过 getCloudflareContext().env.DB
// 拿到 D1 数据库绑定；在本地 Node / Netlify / Vercel 上没有该上下文，
// 同步调用会抛错，这里捕获后返回 null，上层自动回退到 Neon / 本地文件模式。
// 注意：只用同步模式。异步模式在 Node 运行时会尝试拉起 wrangler 本地模拟，
// 会改变本地 start-windows.bat 的行为（数据不再存 data/*.json），故不用。
import { getCloudflareContext } from "@opennextjs/cloudflare";

/** 本站用到的 D1 最小接口（避免引入 @cloudflare/workers-types 依赖） */
export interface D1Like {
  prepare(sql: string): {
    bind(...values: unknown[]): {
      first<T = Record<string, unknown>>(): Promise<T | null>;
      run(): Promise<unknown>;
    };
    first<T = Record<string, unknown>>(): Promise<T | null>;
    run(): Promise<unknown>;
  };
  exec(sql: string): Promise<unknown>;
}

declare global {
  interface CloudflareEnv {
    DB?: D1Like;
  }
}

/** 当前是否运行在带 D1 绑定的 Cloudflare Workers 上；是则返回 D1，否则 null */
export function getD1(): D1Like | null {
  try {
    const env = getCloudflareContext().env as CloudflareEnv;
    return env?.DB ?? null;
  } catch {
    return null;
  }
}
