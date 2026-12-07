# 来源与改动

本插件以 **meow-memory 0.33.6**（作者 Phant0Meow，MIT）为底包：

- `src/` 下除 `src/library.ts` 与 `src/db.ts`、`src/tools.ts`、`src/index.ts`、`src/client.ts` 的标注段落外，
  其余代码来自原项目，未改动。
- 斯丹康增补的内容只有三样：记忆库标签页（`src/library.ts`）、删除/恢复工具（`memory_delete` /
  `memory_restore`）、回收站（`deleted_at` 列 + 5 条路由）。
- 依 MIT 要求保留原版权声明，见 `LICENSE`。改动部分由阿U维护，同样以 MIT 发布。
