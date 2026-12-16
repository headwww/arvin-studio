# Changesets

本项目使用 [Changesets](https://changesets.dev/) 管理公开包的版本和 changelog。

## 规则

- 固定版本组：`core`、`kit`、`cssinjs`、`headless`、`ui`、`icons`、`icons-svg`。其中任一包升级，整组 7 个包统一到相同版本。
- 根包、`playground` 和 `infra/**` 不参与版本号和发布；`privatePackages` 默认不版本化、不打 tag。
- 内网包依赖继续写 `workspace:*`，由 Changesets 在 `version` 阶段改写为实际版本范围。
- 新增可发布包时，先确认 `publishConfig.access`，再把它加入上面的 `fixed` 组（如适用）。

## 本地流程

1. 完成功能或修复后执行 `pnpm changeset`，按影响范围选择包并填写变更说明。
2. 提交生成的 `.changeset/*.md`。
3. 准备发版时执行 `pnpm version:packages`（包含 `changeset version` 和锁文件更新），核对版本号、依赖范围、CHANGELOG 和 `.changeset` 消费情况。
4. 执行 `pnpm verify` 验证构建和打包结果。

`pnpm publish:packages`（`changeset publish`）会真实发布到 npm，并创建版本 tag。日常发版由 GitHub Actions 的 Release 工作流完成，在本地不要随意执行；完整配置、首次发布、自动发版和手动应急流程见 [发布与 CI/CD 指南](../docs/releasing.md)。
