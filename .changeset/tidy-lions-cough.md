---
"@arvin-studio/ui": patch
---

修复发布产物中 table / gantt 模块经由 UI 入口桶文件互相引用导致的 ESM 循环依赖，避免打包后初始化阶段出现 `Cannot destructure property 'renderer' of 'ArvinStudio' as it is undefined` 报错。
