# Changesets

本项目使用 [Changesets](https://changesets.dev/) 管理公开包的版本和 changelog。

## 规则

- 固定版本组：`core`、`kit`、`cssinjs`、`headless`、`ui`、`icons`、`icons-svg`。其中任一包升级，整组 7 个包统一到相同版本。
- 根包、`playground` 和 `infra/**` 不参与版本号和发布；`privatePackages` 默认不版本化、不打 tag。
- 内网包依赖继续写 `workspace:*`，由 Changesets 在 `version` 阶段改写为实际版本范围。
- 新增可发布包时，先确认 `publishConfig.access`，再把它加入上面的 `fixed` 组（如适用）。

## 日常流程

1. 完成功能或修复后执行 `pnpm changeset`，按影响范围选择包并填写变更说明。
2. 把生成的 `.changeset/*.md` 与代码改动一起提交并推送到 `main`。
3. GitHub Actions 的 Release 工作流会自动消费 changeset、更新包版本、CHANGELOG 和 `pnpm-lock.yaml`，提交并推送 `Version Packages`，随后自动构建、发布 npm 并创建 tag 和 GitHub Release。不需要手动审核或合并 Version Packages PR。

`pnpm version:packages`、`pnpm verify` 和 `pnpm publish:packages` 仍可用于本地排查或应急；日常发版请直接推送 `main`，不要同时在本地发布。完整配置、自动发版、验证和手动应急流程见 [发布与 CI/CD 指南](../docs/releasing.md)。
