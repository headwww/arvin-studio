# Changesets

本项目使用 [Changesets](https://changesets.dev/) 管理公开包的版本和 changelog。

## 规则

- 独立版本：7 个公开包不配置 `fixed` / `linked`。只为实际需要发版的包添加 changeset；例如只改 `@arvin-studio/ui` 时只升 `@arvin-studio/ui`。底层包升级时，依赖它的包会自动连带升版本（详见发布指南中的“版本联动规则”）。
- 根包、`playground` 和 `infra/**` 不参与版本号和发布；`privatePackages` 默认不版本化、不打 tag。
- 内部包依赖继续写 `workspace:*`；Changesets 在 `version` 阶段保留它，发布打包时由 pnpm 解析为对应包的当前版本。
- 新增可发布包时，先确认 `publishConfig.access`，并确认它的发布范围和依赖方；只有确实需要强制同步版本时才加入 `fixed` 组（当前不使用）。

## 日常流程

1. 完成功能或修复后执行 `pnpm changeset`，按影响范围选择包并填写变更说明。
2. 把生成的 `.changeset/*.md` 与代码改动一起提交并推送到 `main`。
3. GitHub Actions 的 Release 工作流会自动消费 changeset、更新包版本、CHANGELOG 和 `pnpm-lock.yaml`，提交并推送 `Version Packages`，随后自动构建、发布 npm 并创建 tag 和 GitHub Release。不需要手动审核或合并 Version Packages PR。

`pnpm version:packages`、`pnpm verify` 和 `pnpm publish:packages` 仍可用于本地排查或应急；日常发版请直接推送 `main`，不要同时在本地发布。完整配置、自动发版、验证和手动应急流程见 [发布与 CI/CD 指南](../docs/releasing.md)。
