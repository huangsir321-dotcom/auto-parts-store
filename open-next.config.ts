// OpenNext Cloudflare 适配器配置
// 不启用 R2 增量缓存（R2 开通可能需要绑卡；本站以动态 API 为主，
// 无缓存层也能正常运行。以后开通 R2 后可按官方文档加 incrementalCache）。
import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig();
