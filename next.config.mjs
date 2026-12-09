// Cloudflare 本地联调（可选）：CLOUDFLARE_DEV=1 npm run dev 时，
// 让 next dev 能访问本地模拟的 D1 等绑定。默认不开启，本地开发仍存
// data/*.json，start-windows.bat 行为不变；线上 Workers 由 OpenNext 注入上下文。
if (process.env.NODE_ENV === "development" && process.env.CLOUDFLARE_DEV === "1") {
  const { initOpenNextCloudflareForDev } = await import("@opennextjs/cloudflare");
  await initOpenNextCloudflareForDev();
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // 后台运行时上传的图片经 API 接口服务（public/ 在生产模式有启动缓存，新文件直达会 404）
  async rewrites() {
    return {
      beforeFiles: [{ source: "/uploads/:file", destination: "/api/uploads/:file" }],
      afterFiles: [],
      fallback: [],
    };
  },
};
export default nextConfig;
