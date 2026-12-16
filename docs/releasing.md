# 发布与 CI/CD 指南

本文档说明如何用 Changesets 管理 `@arvin-studio` 公开包的版本，以及如何通过 GitHub Actions 完成 CI、Version PR 和 npm 发布。

项目使用 Changesets 3.2.0 与 pnpm 10.33.4，Changesets 配置位于 [.changeset/config.json](../.changeset/config.json)，CI/CD 配置位于 [.github/workflows](../.github/workflows)。

## 当前状态（2026-12-16）

- GitHub Actions 的 **CI** 已配置好，推送 PR 或 `main` 后会构建并检查打包产物。
- **Release** 工作流也已配置好，但目前被仓库变量 `RELEASE_AUTOMATION_ENABLED=false` 关闭，避免在 npm 尚未完全配置时误发布。
- npm 上已有 5 个包的 `1.0.0`：`@arvin-studio/core`、`kit`、`cssinjs`、`headless`、`icons-svg`。
- `@arvin-studio/ui` 和 `@arvin-studio/icons` 的 `1.0.0` **还没有发布**。

要彻底启用自动发布，还差下面三件一次性操作：

1. [手动补发尚未上架的 `ui` 和 `icons`](#1-补发尚未上架的-2-个包)`1.0.0`；
2. [为 7 个包分别配置 npm Trusted Publisher](#2-配置-npm-trusted-publisher)；
3. [把仓库变量 `RELEASE_AUTOMATION_ENABLED` 设为 `true`](#3-启用-release-工作流)。

在这三项完成之前，CI 可以正常工作，Release 工作流会直接跳过发布。

## 发布范围

以下 7 个包属于同一个固定版本组，**任意一个包需要发版时，整组会统一到同一个版本**：

| 包名 | 目录 |
| --- | --- |
| `@arvin-studio/core` | `packages/core` |
| `@arvin-studio/kit` | `packages/kit` |
| `@arvin-studio/cssinjs` | `packages/ui-next/cssinjs` |
| `@arvin-studio/headless` | `packages/ui-next/headless` |
| `@arvin-studio/ui` | `packages/ui-next/ui` |
| `@arvin-studio/icons` | `packages/icons/icons` |
| `@arvin-studio/icons-svg` | `packages/icons/icons-svg` |

根包、`playground` 和 `infra/**` 都是私有包，不参与版本升级，也不会发布到 npm。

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

- **有未消费的 changeset**：`changesets/action/version@v2` 执行 `pnpm version:packages`，打开或更新 **Version Packages** PR（通常来自 `changeset-release/main` 分支）。合并该 PR 前请检查版本、CHANGELOG 和锁文件。
- **没有 changeset，但版本还未发布到 npm**：先执行 `pnpm build` 打包，再由 `changesets/action/publish@v2` 使用 npm OIDC 发布。发布 job 是唯一拥有 `id-token: write` 权限的 job，不需要 `NPM_TOKEN` secret。
- 发布成功后，Changesets action 的默认行为会推送 git tag 并创建 GitHub Release。

打开 Version Packages PR 需要 GitHub 仓库允许 Actions 创建和批准 PR。本仓库的 **Allow GitHub Actions to create and approve pull requests** 已经开启。由 `GITHUB_TOKEN` 创建的 PR 通常不会自动触发 `pull_request` CI；如有需要，可以在 Actions 中手动运行 CI。

## 一次性启用自动发布

以下操作只需要做一次。已经完成的勾选项无需重复。

- [x] 7 个发布包的 `package.json` 已配置完整的 `repository`（URL 和 directory）；npm Trusted Publishing 会校验这个字段。
- [x] 仓库已允许 GitHub Actions 创建和批准 PR。
- [x] Release 工作流已经加入仓库。
- [ ] 补发 `@arvin-studio/ui@1.0.0` 和 `@arvin-studio/icons@1.0.0`。
- [ ] 为 7 个包配置 Trusted Publisher。
- [ ] 将 `RELEASE_AUTOMATION_ENABLED` 改为 `true`。

### 1. 补发尚未上架的 2 个包

npm 上已经有 5 个包的 `1.0.0`，请不要重发它们。先按[本地 npm 认证](#本地-npm-认证)配置身份，再在干净的 `main` 上执行：

```bash
git switch main
git pull --ff-only

pnpm install --frozen-lockfile
pnpm verify

# 使用认证器时，把 123456 换成当前动态验证码
pnpm --filter @arvin-studio/ui publish --access public --otp=123456
pnpm --filter @arvin-studio/icons publish --access public --otp=123456
```

如果使用带 Bypass 2FA 的 Token，可以去掉 `--otp=123456`。`icons` 的发布生命周期会自行触发构建；上面的 `pnpm verify` 已经完整构建过一轮。

检查是否成功：

```bash
npm view @arvin-studio/ui@1.0.0 version
npm view @arvin-studio/icons@1.0.0 version
```

两条命令都应输出 `1.0.0`。手动补发的首版不会自动创建 git tag；这不影响后续 Changesets 自动发布。

### 2. 配置 npm Trusted Publisher

**必须在两家包都上架之后**再配置，因为 Trusted Publisher 只能添加给已存在的 npm 包。对下面 7 个包分别操作一次：

`@arvin-studio/core`、`@arvin-studio/kit`、`@arvin-studio/cssinjs`、`@arvin-studio/headless`、`@arvin-studio/ui`、`@arvin-studio/icons`、`@arvin-studio/icons-svg`

打开每个包的 npm 页面 → **Settings** → **Trusted Publisher**，添加 GitHub Actions：

| 字段 | 填写内容 |
| --- | --- |
| Publishing provider | GitHub Actions |
| Organization or user | `headwww` |
| Repository | `arvin-studio` |
| Workflow filename | `release.yml` |
| Environment | 留空 |
| 发布权限（如果页面有此选项） | 只允许 `npm publish` |

注意：

- 工作流文件名只能写文件名 `release.yml`，不是完整路径。
- 工作流没有设置 GitHub Environment，因此 Environment 必须留空；以后如果给 publish job 加了 `environment: production`，要同时到 7 个包的 npm 设置里改成 `production`。
- 仓库 URL 必须精确匹配。若 npm 返回 E422 或权限错误，先检查该包 `package.json` 的 `repository.url` 是否是 `git+https://github.com/headwww/arvin-studio.git`。
- 2026 年新发布的 npm CLI 还提供了 `npm trust` 命令，但上面的网页操作最通用。CI 的 publish job 会先执行 `npm install --global npm@latest`，以满足 Trusted Publishing 对 npm CLI ≥ 11.5.1、Node.js ≥ 22.14 的要求。

### 3. 启用 Release 工作流

在 GitHub 仓库页面进入：

**Settings → Secrets and variables → Actions → Variables → `RELEASE_AUTOMATION_ENABLED` → 改为 `true`**

如果本机装了 GitHub CLI，也可以执行：

```bash
gh variable set RELEASE_AUTOMATION_ENABLED --repo headwww/arvin-studio --body true
```

启用后可以到 **Actions → Release → Run workflow** 手动跑一次，或推一个提交到 `main`。**不要**在仓库里添加 `NPM_TOKEN` 或任何 npm secret：发布使用 OIDC Trusted Publishing，工作流只需要 `id-token: write` 权限。

## 日常自动发版流程

以下流程适用于已经完成上面一次性配置之后。

### 第一步：在功能 PR 里加入 changeset

从最新的 `main` 切分支，完成代码修改后：

```bash
pnpm changeset
```

按提示选择本次受影响的包和版本级别（`patch` / `minor` / `major`）并填写变更说明。项目使用 fixed 组，**只选一个包即可，发版时会带动全部 7 个包统一到同一个版本**。

把 `.changeset/*.md` 与代码改动一起提交并开 PR。CI 会执行 `pnpm verify`；changeset 状态检查只提醒、不阻塞合并。

### 第二步：合并 PR，等待或审查 Version PR

PR 合并到 `main` 后，Release 工作流自动判断为 `version` 模式，`changesets/action/version@v2` 会：

- 运行 `pnpm version:packages`，更新 7 个包的 `version` 和 `CHANGELOG.md`；
- 更新包之间的内部依赖范围和 `pnpm-lock.yaml`；
- 删除已经消费的 `.changeset/*.md`；
- 创建或更新 **Version Packages** PR。

审查该 PR 的版本、依赖范围和 CHANGELOG。不要手动再在 `main` 上运行发版命令。

### 第三步：合并 Version PR，自动发布

Version PR 合并后，`main` 上不再有待消费的 changeset，但新版本尚未发布到 npm。Release 工作流会：

1. 选择 `publish` 模式；
2. 重新构建 7 个包并打包成 tarball；
3. 由 publish job 通过 OIDC 发布到 npm；
4. 推送版本 tag，并创建 GitHub Release。

发布完成后可以检查：

```bash
VERSION=1.0.0   # 换成刚发布的版本号
for p in core kit cssinjs headless icons icons-svg ui; do
  npm view "@arvin-studio/$p@$VERSION" version
done

git ls-remote --tags origin | grep "$VERSION"
```

7 个包都应输出同一个版本号，git tag 和 GitHub Release 也应存在。如果工作流因 npm 配置不正确而失败，修复相应包的 Trusted Publisher 后，在 **Actions → Release** 中重新运行失败的 workflow 即可。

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

排查问题或自动化暂时不可用时，可以手动走完整流程。**先到仓库 Settings 把 `RELEASE_AUTOMATION_ENABLED` 设为 `false`**，避免和 Actions 同时运行。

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
| Version job 无法创建 PR | 仓库没有开启 **Allow GitHub Actions to create and approve pull requests**。该设置在本仓库已经开启。 |
| npm 报 `E403 ... Two-factor authentication or granular access token with bypass 2fa enabled is required` | 本地手动发布时未启用 2FA，或 Token 没有 Bypass 2FA 权限。按“本地 npm 认证”处理。CI 使用 Trusted Publishing，不需要此类 Token。 |
| npm 报 `E401` / `E403` / `E422`（Trusted Publishing） | 检查该包的 Trusted Publisher 是否已经配置，workflow 文件名必须是 `release.yml`，组织/仓库为 `headwww`/`arvin-studio`，Environment 留空，包 `package.json` 的 `repository.url` 完全匹配。 |
| `EOTP: This operation requires a one-time password` | 本地发布缺少动态验证码。用 `pnpm exec changeset publish --otp=<当前验证码>`，或改用 Bypass 2FA Token。 |
| `pnpm install --frozen-lockfile` 在版本更新后失败 | 不要在升级版本后手工改 `package.json` 而不更新锁文件。使用 `pnpm version:packages`（已包含锁文件更新），然后重新提交。 |
| `403 ... You cannot publish over the previously published versions` | 该版本已经发布过。先用 `npm view` 确认；不要通过手工改版本号绕过，重新走 changeset。 |
| 发布成功但没看到 tag | 自动发布时检查 publish job 是否有 `contents: write`。手动发布时检查 `git tag --list`，必要时执行 `pnpm exec changeset git-tag` 再推送 tag。 |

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
