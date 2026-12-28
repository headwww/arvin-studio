# 发布与 CI/CD 指南

本文档说明如何用 Changesets 管理 `@arvin-studio` 公开包的版本，以及如何通过 GitHub Actions 完成 CI 和全自动 npm 发布。

项目使用 Changesets 3.2.0 与 pnpm 10.33.4，Changesets 配置位于 [.changeset/config.json](../.changeset/config.json)，CI/CD 配置位于 [.github/workflows](../.github/workflows)。

## 当前状态（2026-12-28）

- GitHub Actions 的 **CI** 已配置好，推送 PR 或 `main` 后会构建并检查打包产物。
- **Release** 工作流也已配置好，仓库变量 `RELEASE_AUTOMATION_ENABLED` 已设为 `true`。从 2026-12-24 起，流程全自动消费 changeset、提交版本并发布，**不再创建或等待 Version Packages PR，也不需要在 GitHub 上审批或合并版本 PR**。
- npm 上 7 个发布包的最新版本为 `1.0.4`（registry 传播可能短暂延迟，以 `npm view` 为准）。2026-12-24 起已通过无 Version PR 的全自动流程完成 `1.0.3`、`1.0.4` 发布。
- 自动发布当前使用仓库 Actions secret **`NPM_TOKEN`**：`publish` job 将 secret 注入为 `NODE_AUTH_TOKEN`，并由 `actions/setup-node` 的 `registry-url` 写入 npm 认证配置。Trusted Publisher 不再是当前流程的前置条件。

## 发布范围

以下 7 个包独立管理版本，不配置 `fixed` / `linked`；只为实际需要发版的包添加 changeset，不会把 7 个包一起强制升版本：

| 包名                      | 目录                        |
| ------------------------- | --------------------------- |
| `@arvin-studio/core`      | `packages/core`             |
| `@arvin-studio/kit`       | `packages/kit`              |
| `@arvin-studio/cssinjs`   | `packages/ui-next/cssinjs`  |
| `@arvin-studio/headless`  | `packages/ui-next/headless` |
| `@arvin-studio/ui`        | `packages/ui-next/ui`       |
| `@arvin-studio/icons`     | `packages/icons/icons`      |
| `@arvin-studio/icons-svg` | `packages/icons/icons-svg`  |

根包、`playground` 和 `infra/**` 都是私有包，不参与版本升级，也不会发布到 npm。

### 版本联动规则

- 只改 `@arvin-studio/ui` 时，只为 `@arvin-studio/ui` 添加 changeset，**只有它会升版本**。
- 7 个公开包之间的内部依赖目前使用 `workspace:*`。Changesets 会把该范围按依赖包的当前版本处理；被依赖包升级后，依赖它的包会自动至少升一个 patch。当前自动联动如下：

| 添加 changeset 的包 | 会自动连带升版本的依赖方 |
| --- | --- |
| `@arvin-studio/ui` | 无 |
| `@arvin-studio/core` | `@arvin-studio/ui` |
| `@arvin-studio/cssinjs` | `@arvin-studio/ui` |
| `@arvin-studio/icons` | `@arvin-studio/ui` |
| `@arvin-studio/headless` | `@arvin-studio/cssinjs`、`@arvin-studio/icons`、`@arvin-studio/ui` |
| `@arvin-studio/icons-svg` | `@arvin-studio/icons`、`@arvin-studio/ui` |
| `@arvin-studio/kit` | `@arvin-studio/core`、`@arvin-studio/cssinjs`、`@arvin-studio/headless`、`@arvin-studio/icons`、`@arvin-studio/ui` |

如果希望依赖范围兼容的升级不再连带升包，可以把内部依赖从 `workspace:*` 改为 `workspace:^`；当前没有改动，以免影响现有发布语义。

## 常用命令

| 命令 | 作用 |
| --- | --- |
| `pnpm changeset` | 为本次改动添加一条 changeset，选择要发布的包和版本级别 |
| `pnpm version:packages` | 消费 changeset，更新包版本、CHANGELOG 和 `pnpm-lock.yaml` |
| `pnpm verify` | 重新构建全部公开包，并校验 `@arvin-studio/ui` 的打包产物 |
| `pnpm publish:packages` | 将尚未发布的版本发布到 npm，并创建 git tag |
| `pnpm exec changeset status --since origin/main` | 查看相对 `main` 的待发布变更 |

`pnpm verify` 目前覆盖构建和打包校验，还不包含 typecheck 和测试。仓库的 typecheck 目前仍有存量错误，因此没有接入 CI；发版前应按改动范围自行执行相应检查。

## CI 与自动发布流程

### CI（`.github/workflows/ci.yml`）

在 PR、推送到 `main`、以及手动触发时运行：

1. 检出完整历史；
2. 安装 pnpm 10.33.4 和 Node.js 24；
3. `pnpm install --frozen-lockfile`；
4. `pnpm verify`（生成图标、构建全部公开包、检查 UI 打包结果）；
5. 在 PR 上额外运行 `changeset status` 的变化提醒。该步骤设置为 **non-blocking**：没有 changeset 时只是提示，不会让 PR 失败；确实不需要发版时可以运行 `pnpm exec changeset --empty` 创建空 changeset。

### Release（`.github/workflows/release.yml`）

仅在推送 `main` 或手动触发，并且 `RELEASE_AUTOMATION_ENABLED == 'true'` 时执行：

- **有未消费的 changeset**：第一个 run 只负责运行 `pnpm version:packages`，更新 Release Plan 中包的版本、`CHANGELOG.md`、必要时的内部依赖范围和 `pnpm-lock.yaml`；`pnpm verify` 通过后以 `github-actions[bot]` 身份提交并推送 `Version Packages` 到 `main`。它不会在这个 run 里发布。
- **发布版本**：`GITHUB_TOKEN` 推送的提交不会自动触发新 workflow，因此第一个 run 通过 `workflow_dispatch` 再启动一个 `Release`。新 run 的 `github.sha` 就是刚推送的版本提交：`changesets/action/select-mode@v2` 选出 publish 模式，`changesets/action/pack@v2` 构建并打包，`changesets/action/publish@v2` 用 `NPM_TOKEN` 发布到 npm，并创建指向版本提交的 git tag 和 GitHub Release。
- **没有 changeset、也没有待发布版本**：构建校验后 `Select release mode` 返回 none，流程正常退出。

`GITHUB_TOKEN` 推送版本提交后必须另起一个 run，否则 tag 会指向版本提交之前的旧 `github.sha`。因此一次版本发布通常会看到两个 `Release` run：第一个提交 `Version Packages` 并排队第二个，第二个完成 npm 发布和 tag。所需权限：job 的 `contents: write`（推送版本提交、tag、Release）和 `actions: write`（触发 workflow_dispatch）；`NODE_AUTH_TOKEN` 来自 secret `NPM_TOKEN`，`actions/setup-node` 的 `registry-url` 配置 npm 认证。`main` 当前没有分支保护，workflow 可以直接推送 bot commit。

## 一次性启用自动发布

以下操作只需要做一次：

- [x] 发布 7 个包的 `1.0.0`。手动补发的首版不会自动创建 git tag；这不影响后续 Changesets 自动发布。
- [x] 7 个发布包的 `package.json` 已配置完整的 `repository`（URL 和 directory），这是 npm 对公开包元数据的要求。
- [x] 旧 Version Packages PR 流程已废弃；全自动流程不需要开启 **Allow GitHub Actions to create and approve pull requests**。
- [x] Release 工作流已经加入仓库，并将 `RELEASE_AUTOMATION_ENABLED` 设为 `true`。
- [x] 已在仓库 **Settings → Secrets and variables → Actions → Secrets** 中添加 `NPM_TOKEN`。
- [x] 已通过 `1.0.2` 自动发布验证 `NPM_TOKEN` 可用，并在 `1.0.3`、`1.0.4` 的全自动发布流程中再次验证；请按 Token 有效期及时轮换。

### npm 认证：NPM_TOKEN

`.github/workflows/release.yml` 的 `publish` job 现在：

1. 在 `actions/setup-node` 中设置 `registry-url: https://registry.npmjs.org`；
2. 在 job 环境变量里将 `${{ secrets.NPM_TOKEN }}` 注入为 `NODE_AUTH_TOKEN`；
3. 由 `changesets/action/publish@v2` 调用 pnpm 发布 Release Plan 中的包。

`publish` job 不再需要 `id-token: write`，也不再依赖 Trusted Publisher。`NPM_TOKEN` 必须能代表有权限的 npm 账号发布 `@arvin-studio` scope 下的这 7 个包。如果该 npm 账号启用了发布时的 2FA，Token 还需要具备对应的免 2FA 发布权限；请按 npm 当前政策创建和轮换 Token。

**不要把 Token 写进代码、`.npmrc`、提交记录或 Issue**。如果 Token 已暴露，立即到 npm 的 **Access Tokens** 页面撤销并重新生成，然后到 GitHub 更新 `NPM_TOKEN` secret，不需要修改工作流。

### 启用 Release 工作流

仓库变量 `RELEASE_AUTOMATION_ENABLED` 为 `true`（当前已设置）时，推送到 `main` 会自动运行 Release；也可以在 **Actions → Release → Run workflow** 手动触发。

## 日常自动发版流程

以下流程适用于已经完成上面一次性配置之后。

### 第一步：记录本次需要发版

在最新 `main` 上完成代码修改后：

```bash
pnpm changeset
```

按提示选择本次实际需要发布的包和版本级别（`patch` / `minor` / `major`）并填写变更说明。只改 `@arvin-studio/ui` 时就只选择它，其他不受影响且没有依赖它的包不会发版。改动的是被其他包依赖的底层包时，Changesets 会按上面的“版本联动规则”自动连带升级依赖方。

如果本次不涉及发布，可以运行 `pnpm exec changeset --empty`，或者跳过这一步。

### 第二步：提交并推送到 main

```bash
git add .
git commit -m "feat: ..."
git push origin main
```

推送到 `main` 后，Release 自动完成：

1. 消费 `.changeset/*.md`，只升级 Release Plan 中需要发布的包，并更新对应 `CHANGELOG.md`、必要时的内部依赖范围和 `pnpm-lock.yaml`；
2. `pnpm verify`，提交并推送 `Version Packages` 到 `main`；
3. 自动发起新的 Release run，构建并打包，用 `NPM_TOKEN` 发布到 npm，然后创建 tag 和 GitHub Release。

整个过程不需要在 GitHub 上审批、合并或点击按钮。CI 也会在 push 上运行验证；`changeset status` 的 PR 提醒只是可选的开发提示。如果偏好功能分支，也可以合并自己的功能 PR 到 `main` 后再交给自动流程。

发布完成后可以检查：

```bash
VERSION=1.0.0   # 换成刚发布的版本号
for p in core kit cssinjs headless icons icons-svg ui; do
  npm view "@arvin-studio/$p@$VERSION" version
done

git ls-remote --tags origin | grep "$VERSION"
```

应只有 Release Plan 中的包输出对应版本号；其他包仍保持原版本（独立版本后不再要求 7 个包版本一致）。实际发布的包都应有对应 git tag 和 GitHub Release。如果发布偏晚，等到第二个 Release run 完成后再查。如果工作流失败，修好原因（例如更新 `NPM_TOKEN` secret）后，到 **Actions → Release → Run workflow** 手动发起一个新的 run；不要在旧 run 上点 Re-run，因为旧 run 的 `github.sha` 可能不是版本提交，会导致 tag 指错 commit。

## 本地 npm 认证

自动发布配置完成后不需要再做这一节。它只在补发 `ui`/`icons` 的首次版本，或者本地手动发版、排查发布问题时需要。

npm 当前要求：发布公开包必须启用 2FA，或者使用启用了 **Bypass 2FA** 的 Granular Access Token。账号还必须对 `@arvin-studio` 范围有发布权限。

### 方式 A：使用认证器动态验证码

如果 npm 账号已经启用 2FA，并绑定了认证器 App：

```bash
npm login --auth-type=web --scope=@arvin-studio
```

发布时使用认证器当前显示的 6 位动态验证码：

```bash
pnpm exec changeset publish --otp=123456
```

把 `123456` 换成当前验证码。验证码约 30 秒轮换；过期后重新执行同一条命令即可。

### 方式 B：使用带 Bypass 2FA 的 Granular Access Token

适合本地不想每次输入验证码的场景：

1. 打开 npm 账号设置 → **Access Tokens** → **Generate New Token** → **Granular Access Token**。
2. 授予 `@arvin-studio` 发布包的读写权限。
3. 勾选 **Bypass two-factor authentication (2FA)**。
4. 有效期尽量设短，生成后只复制一次 Token。

在终端里用 `read -rs` 输入 Token，不要用 `echo`，更不要写进仓库的 `.npmrc`：

```bash
read -rs NODE_AUTH_TOKEN
export NODE_AUTH_TOKEN

umask 077
cat > "$HOME/.npmrc.arvin-studio" <<'EOF'
registry=https://registry.npmjs.org/
//registry.npmjs.org/:_authToken=${NODE_AUTH_TOKEN}
EOF
chmod 600 "$HOME/.npmrc.arvin-studio"
export NPM_CONFIG_USERCONFIG="$HOME/.npmrc.arvin-studio"
```

检查登录身份：

```bash
npm whoami
```

应输出有发布权限的 npm 用户名。

> **不要提交 Token，也不要把 Token 发到聊天或 Issue。** 如果 Token 已经泄露，立即到 npm 的 Access Tokens 页面撤销并重新生成。npm 已提示 Bypass 2FA Token 的直接发布权限将从 2027 年 1 月起受限；它只适合现阶段的本地发布，长期请使用 GitHub Actions + Trusted Publishing。

如果 npm 报缓存权限错误，可以在当前终端临时设置：

```bash
export NPM_CONFIG_CACHE=/tmp/arvin-npm-cache
```

## 本地手动发版（备用）

排查问题或自动化暂时不可用时，可以手动走完整流程。**先把仓库变量 `RELEASE_AUTOMATION_ENABLED` 设为 `false`**，避免和 Actions 同时运行；否则 push 版本提交会再次触发自动流程。

```bash
pnpm install --frozen-lockfile
pnpm changeset                 # 如果本次已经有 changeset，跳过这一步
pnpm version:packages          # 更新版本、CHANGELOG、锁文件
pnpm verify

# 认证器方式（使用 Bypass Token 时去掉 --otp）
pnpm exec changeset publish --otp=123456

git push origin --tags
```

`pnpm version:packages` 已经包含 `pnpm install --lockfile-only --no-frozen-lockfile`，不需要再手工修锁文件。发布后按上面的命令核对 npm 版本和 git tag。确认无误后再决定是否重新把 `RELEASE_AUTOMATION_ENABLED` 打开。

## 可选：发布前预打包检查

在已经确认版本号之后，可以先查看发布计划并生成 tarball，检查无误后再正式发布：

```bash
pnpm exec changeset publish-plan --output /tmp/arvin-publish-plan.json
pnpm exec changeset pack \
  --from-publish-plan /tmp/arvin-publish-plan.json \
  --out-dir /tmp/arvin-pack

pnpm exec changeset publish --from-pack-dir /tmp/arvin-pack
```

`--out-dir` 下会生成 `packages/*.tgz` 和 `publish-plan.json`。预打包与正式发布应使用同一份产物。

## 常见问题

| 现象 | 原因与处理 |
| --- | --- |
| 推送到 `main` 后 Release 所有 job 都 skipped | `RELEASE_AUTOMATION_ENABLED` 还不是 `true`，或触发的不是 `main`。这是首次配置完成前的预期行为。 |
| 发现旧的 `Version Packages` PR 或 `changeset-release/main` 分支 | 这是旧流程遗留，新流程不再使用。确认新流程已发布成功后，关闭该 PR 并删除远程分支即可。 |
| 推送到 `main` 后只看到第一个 Release run，还没有新版本 | 有新 changeset 时第一个 run 只提交版本并 `workflow_dispatch` 第二个 run，等第二个 run 完成。若没有第二个 run，检查 job 是否有 `actions: write` 以及 `Queue publish run for the version commit` 步骤日志。 |
| 第一个 run 推送了版本提交，但发布 run 失败 | 修复后在 **Actions → Release → Run workflow** 手动发起新 run（或推送任意新提交）。不要对旧 push run 直接 Re-run。 |
| npm 报 `E403 ... Two-factor authentication or granular access token with bypass 2fa enabled is required` | 本地手动发布时未启用 2FA，或 Token 没有 Bypass 2FA 权限。按“本地 npm 认证”处理。CI 使用仓库 secret `NPM_TOKEN`，其权限要求相同。 |
| npm 报 `E401` / `E403` / `ENEEDAUTH`（CI） | 检查仓库 secret `NPM_TOKEN` 是否存在、是否过期、对应 npm 账号是否有 `@arvin-studio` 发布权限，以及开启 2FA 时 Token 是否有免 2FA 发布权限。更新 secret 后重新运行 Release；不要把 Token 输出到日志。 |
| `EOTP: This operation requires a one-time password` | 本地发布缺少动态验证码。用 `pnpm exec changeset publish --otp=<当前验证码>`，或改用 Bypass 2FA Token。 |
| `pnpm install --frozen-lockfile` 在版本更新后失败 | 不要在升级版本后手工改 `package.json` 而不更新锁文件。使用 `pnpm version:packages`（已包含锁文件更新），然后重新提交。 |
| `403 ... You cannot publish over the previously published versions` | 该版本已经发布过。先用 `npm view` 确认；不要通过手工改版本号绕过，重新走 changeset。 |
| 发布成功但没看到 tag | 自动发布时检查 release job 是否有 `contents: write`，并确认完成发布的是第二个 Release run。手动发布时检查 `git tag --list`，必要时执行 `pnpm exec changeset git-tag` 再推送 tag。 |

发布结束后可以清理本机的临时认证文件和环境变量：

```bash
unset NODE_AUTH_TOKEN
unset NPM_CONFIG_USERCONFIG
rm -f "$HOME/.npmrc.arvin-studio" /tmp/arvin-npmrc-token
```

同时请到 npm 的 **Access Tokens** 页面撤销不再使用的 Token。

## 官方资料

- [Changesets 自动发布](https://changesets.dev/guide/automating)
- [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers)
- [npm 2FA 与发布要求](https://docs.npmjs.com/requiring-2fa-for-package-publishing-and-settings-modification)
- [npm Access Tokens](https://docs.npmjs.com/about-access-tokens)
