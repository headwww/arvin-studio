<script setup lang="ts">
import { defineComponent, h, ref } from 'vue';
import {
  AppstoreOutlined,
  CodeOutlined,
  FileTextOutlined,
  FolderOutlined,
  SettingOutlined,
} from '@arvin-studio/icons';
import {
  Button,
  ConfigProvider,
  useWorkbench,
  Workbench,
} from '@arvin-studio/ui';
import zhCN from '@arvin-studio/ui/locale/zh_CN';

const lastAction = ref('点击面板标题或右上角「更多」试试');

const workbench = useWorkbench({
  initialState: {
    leftWidth: 240,
    rightWidth: 260,
    bottomHeight: 180,
    leftSplitRatio: 0.6,
    bottomSplitRatio: 0.72,
    activeIds: {
      leftTopArea: 'explorer',
      leftBottomArea: 'outline',
      centerArea: 'welcome',
      bottomLeftArea: 'terminal',
      bottomRightArea: 'problems',
    },
  },
});

const ExplorerContent = defineComponent({
  name: 'WorkbenchDemoExplorer',
  setup() {
    return () =>
      h('div', { class: 'wb-demo-tree' }, [
        h('div', { class: 'wb-demo-tree__group' }, '工作区 / arvin-studio'),
        h('div', { class: 'wb-demo-tree__item wb-demo-tree__item--active' }, 'packages'),
        h('div', { class: 'wb-demo-tree__item wb-demo-tree__item--indent' }, 'ui-next'),
        h('div', { class: 'wb-demo-tree__item wb-demo-tree__item--indent' }, 'icons'),
        h('div', { class: 'wb-demo-tree__item' }, 'playground'),
        h('div', { class: 'wb-demo-tree__item' }, 'README.md'),
      ]);
  },
});

const OutlineContent = defineComponent({
  name: 'WorkbenchDemoOutline',
  setup() {
    return () =>
      h('div', { class: 'wb-demo-outline' }, [
        h('div', { class: 'wb-demo-outline__item' }, 'useWorkbench 控制器'),
        h('div', { class: 'wb-demo-outline__item' }, '折叠与浮动视图'),
        h('div', { class: 'wb-demo-outline__item' }, '拖拽调整区域尺寸'),
      ]);
  },
});

const WelcomeContent = defineComponent({
  name: 'WorkbenchDemoWelcome',
  setup() {
    return () =>
      h('div', { class: 'wb-demo-welcome' }, [
        h('div', { class: 'wb-demo-welcome__mark' }, h(AppstoreOutlined)),
        h('h3', 'Workbench 工作台'),
        h(
          'p',
          '由 ui-next 的组件、主题令牌与语言包驱动的窗口式布局，保留 Layplux 的面板生命周期和状态模型。',
        ),
        h('div', { class: 'wb-demo-welcome__actions' }, [
          h(
            Button,
            {
              size: 'small',
              type: 'primary',
              onClick: () => {
                workbench.centerArea.container.activate('demo-editor');
              },
            },
            () => '打开示例文档',
          ),
          h(
            Button,
            {
              size: 'small',
              onClick: () => {
                workbench.centerArea.container.activate('demo-settings');
              },
            },
            () => '打开设置页',
          ),
        ]),
        h('div', { class: 'wb-demo-welcome__shortcut' }, [
          h('span', '初始状态可通过'),
          h('code', 'initialState'),
          h('span', '恢复；布局尺寸变化会触发'),
          h('code', 'skeleton:state-changed'),
        ]),
      ]);
  },
});

const EditorContent = defineComponent({
  name: 'WorkbenchDemoEditor',
  setup() {
    return () =>
      h('div', { class: 'wb-demo-editor' }, [
        h('div', { class: 'wb-demo-editor__tabs' }, [
          h('span', { class: 'wb-demo-editor__tab wb-demo-editor__tab--active' }, 'workbench.ts'),
          h('span', { class: 'wb-demo-editor__tab' }, 'README.md'),
        ]),
        h('pre', { class: 'wb-demo-editor__code' }, [
          h('code', [
            "import { useWorkbench } from '@arvin-studio/ui';\n",
            '\n',
            'const workbench = useWorkbench();\n',
            'workbench.add({\n',
            "  name: 'explorer',\n",
            "  area: 'leftTopArea',\n",
            '  type: "panel",\n',
            '  props: { title: "资源管理器", icon: FolderOutlined },\n',
            '  content: ExplorerContent,\n',
            '});\n',
            '\n',
            '// 中心区域按名称激活，未被激活的内容保持挂载\n',
            "workbench.centerArea.container.activate('welcome');",
          ]),
        ]),
      ]);
  },
});

const SettingsContent = defineComponent({
  name: 'WorkbenchDemoSettings',
  setup() {
    return () =>
      h('div', { class: 'wb-demo-settings' }, [
        h('h4', '编辑器设置'),
        h('div', { class: 'wb-demo-settings__row' }, [
          h('span', '字号'),
          h('code', '13 px'),
        ]),
        h('div', { class: 'wb-demo-settings__row' }, [
          h('span', '自动保存'),
          h('code', '开启'),
        ]),
        h('div', { class: 'wb-demo-settings__row' }, [
          h('span', '换行方式'),
          h('code', '按窗口宽度'),
        ]),
      ]);
  },
});

const TerminalContent = defineComponent({
  name: 'WorkbenchDemoTerminal',
  setup() {
    return () =>
      h('pre', { class: 'wb-demo-terminal' }, [
        h('span', { class: 'wb-demo-terminal__prompt' }, '$ '),
        'pnpm --filter playground dev\n',
        h('span', { class: 'wb-demo-terminal__ok' }, 'VITE v7  ready in 312 ms\n'),
        h('span', { class: 'wb-demo-terminal__prompt' }, '$ '),
        'pnpm --filter @arvin-studio/ui typecheck\n',
        h('span', { class: 'wb-demo-terminal__ok' }, '✓ Workbench files look good\n'),
      ]);
  },
});

const ProblemsContent = defineComponent({
  name: 'WorkbenchDemoProblems',
  setup() {
    return () =>
      h('div', { class: 'wb-demo-problems' }, [
        h('div', { class: 'wb-demo-problems__empty' }, [
          h(SettingOutlined),
          h('span', '当前没有待处理的问题'),
        ]),
        h('p', '这里演示底部左右分栏及各自独立的激活状态。'),
      ]);
  },
});

const StatusBadge = defineComponent({
  name: 'WorkbenchDemoStatus',
  setup() {
    return () =>
      h('span', { class: 'wb-demo-status', title: lastAction.value }, [
        h('span', { class: 'wb-demo-status__dot' }),
        lastAction.value,
      ]);
  },
});

const recordAction = (message: string) => {
  lastAction.value = message;
};

workbench.add({
  name: 'brand',
  type: 'interaction',
  area: 'topArea',
  index: 0,
  props: { align: 'left' },
  content: defineComponent({
    name: 'WorkbenchDemoBrand',
    setup: () => () =>
      h('div', { class: 'wb-demo-brand' }, [
        h(AppstoreOutlined),
        h('strong', 'Workbench'),
        h('span', '组件演示工作台'),
      ]),
  }),
});

workbench.add({
  name: 'actions',
  type: 'interaction',
  area: 'topArea',
  index: 1,
  props: { align: 'center' },
  content: defineComponent({
    name: 'WorkbenchDemoTopActions',
    setup: () => () =>
      h('div', { class: 'wb-demo-toolbar' }, [
        h(
          Button,
          {
            size: 'small',
            type: 'text',
            onClick: () => {
              workbench.centerArea.container.activate('welcome');
            },
          },
          () => '欢迎页',
        ),
        h(
          Button,
          {
            size: 'small',
            type: 'text',
            onClick: () => {
              workbench.centerArea.container.activate('demo-editor');
            },
          },
          () => '示例文档',
        ),
        h(
          Button,
          {
            size: 'small',
            type: 'text',
            onClick: () => {
              workbench.centerArea.container.activate('demo-settings');
            },
          },
          () => '设置',
        ),
      ]),
  }),
});

workbench.add({
  name: 'status',
  type: 'interaction',
  area: 'topArea',
  index: 2,
  props: { align: 'right' },
  content: StatusBadge,
});

workbench.add({
  name: 'explorer',
  type: 'panel',
  area: 'leftTopArea',
  index: 0,
  props: {
    title: '资源管理器',
    icon: FolderOutlined,
    panelMenuItems: [
      {
        key: 'new-file',
        label: '新建文件',
        onClick: () => {
          recordAction('已触发自定义菜单项：新建文件');
        },
      },
    ],
  },
  content: ExplorerContent,
});

workbench.add({
  name: 'outline',
  type: 'panel',
  area: 'leftBottomArea',
  index: 1,
  props: {
    title: '大纲',
    icon: FileTextOutlined,
    showHelp: false,
  },
  content: OutlineContent,
});

workbench.add({
  name: 'welcome',
  type: 'panel',
  area: 'centerArea',
  index: 0,
  props: { title: '欢迎', icon: AppstoreOutlined },
  content: WelcomeContent,
});

workbench.add({
  name: 'demo-editor',
  type: 'panel',
  area: 'centerArea',
  index: 1,
  props: { title: '示例文档', icon: CodeOutlined },
  content: EditorContent,
});

workbench.add({
  name: 'demo-settings',
  type: 'panel',
  area: 'centerArea',
  index: 2,
  props: { title: '设置', icon: SettingOutlined },
  content: SettingsContent,
});

workbench.add({
  name: 'terminal',
  type: 'panel',
  area: 'bottomLeftArea',
  index: 0,
  props: { title: '终端', icon: CodeOutlined },
  content: TerminalContent,
});

workbench.add({
  name: 'problems',
  type: 'panel',
  area: 'bottomRightArea',
  index: 1,
  props: { title: '问题', icon: SettingOutlined },
  content: ProblemsContent,
});
</script>

<template>
  <section id="demo-workbench" class="demo-section">
    <h3>Workbench</h3>
    <p class="wb-demo-hint">
      布局尺寸、视图模式与焦点管理全部来自独立的 controller；面板标题栏的更多菜单使用
      <code>Dropdown</code>，切换「浮动」可把面板移出停靠区，点击其他区域后自动收起。
    </p>
    <div class="wb-demo-stage">
      <ConfigProvider :locale="zhCN">
        <Workbench :controller="workbench" />
      </ConfigProvider>
    </div>
  </section>
</template>

<style>
.wb-demo-hint {
  margin: 0 0 12px;
  color: #6b7280;
  font-size: 13px;
}

.wb-demo-stage {
  height: 680px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  box-shadow:
    0 18px 44px rgb(15 23 42 / 8%),
    0 2px 8px rgb(15 23 42 / 4%);
}

.wb-demo-stage .as-workbench {
  height: 100%;
}

.wb-demo-stage .as-workbench-skeleton {
  background: #f5f6f8;
}

.wb-demo-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #1f2937;
}

.wb-demo-brand > span {
  padding-left: 8px;
  color: #9ca3af;
  font-size: 12px;
  border-left: 1px solid #e5e7eb;
}

.wb-demo-toolbar {
  display: flex;
  align-items: center;
  gap: 2px;
}

.wb-demo-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 260px;
  overflow: hidden;
  font-size: 12px;
  color: #6b7280;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.wb-demo-status__dot {
  flex: none;
  width: 6px;
  height: 6px;
  background: #22c55e;
  border-radius: 50%;
}

.wb-demo-tree,
.wb-demo-outline {
  height: 100%;
  padding: 10px 8px;
  overflow: auto;
  font-size: 13px;
  color: #4b5563;
}

.wb-demo-tree__group {
  margin-bottom: 6px;
  font-size: 11px;
  color: #9ca3af;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.wb-demo-tree__item {
  padding: 5px 10px;
  border-radius: 6px;
  cursor: default;
}

.wb-demo-tree__item--indent {
  padding-left: 26px;
}

.wb-demo-tree__item--active,
.wb-demo-tree__item:hover {
  color: #1d4ed8;
  background: #eff6ff;
}

.wb-demo-outline__item {
  padding: 5px 8px;
  cursor: default;
  border-radius: 6px;
}

.wb-demo-outline__item:hover {
  background: #f3f4f6;
}

.wb-demo-welcome {
  display: flex;
  height: 100%;
  padding: 24px 32px;
  overflow: auto;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  background:
    radial-gradient(circle at 92% 8%, rgb(219 234 254 / 75%), transparent 34%),
    #ffffff;
}

.wb-demo-welcome__mark {
  display: grid;
  width: 42px;
  height: 42px;
  place-items: center;
  font-size: 22px;
  color: #2563eb;
  background: #eff6ff;
  border-radius: 12px;
}

.wb-demo-welcome h3 {
  margin: 16px 0 8px;
  font-size: 24px;
  font-weight: 650;
  color: #111827;
  letter-spacing: -0.02em;
}

.wb-demo-welcome p {
  max-width: 490px;
  margin: 0 0 18px;
  font-size: 14px;
  line-height: 1.8;
  color: #6b7280;
}

.wb-demo-welcome__actions {
  display: flex;
  gap: 8px;
}

.wb-demo-welcome__shortcut {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  align-items: center;
  margin-top: 24px;
  font-size: 12px;
  color: #9ca3af;
}

.wb-demo-welcome__shortcut code,
.wb-demo-settings code {
  padding: 2px 6px;
  color: #4b5563;
  background: #f3f4f6;
  border-radius: 4px;
}

.wb-demo-editor {
  display: flex;
  height: 100%;
  flex-direction: column;
  background: #ffffff;
}

.wb-demo-editor__tabs {
  display: flex;
  gap: 18px;
  padding: 0 18px;
  font-size: 12px;
  color: #9ca3af;
  border-bottom: 1px solid #f0f1f3;
}

.wb-demo-editor__tab {
  padding: 10px 0 8px;
  border-bottom: 2px solid transparent;
}

.wb-demo-editor__tab--active {
  color: #1f2937;
  border-bottom-color: #3b82f6;
}

.wb-demo-editor__code {
  flex: 1;
  margin: 0;
  padding: 18px 22px;
  overflow: auto;
  font-family: 'SFMono-Regular', Consolas, monospace;
  font-size: 12.5px;
  line-height: 1.75;
  color: #334155;
  background: #fbfcfe;
}

.wb-demo-settings {
  height: 100%;
  padding: 26px 32px;
  overflow: auto;
  background: #ffffff;
}

.wb-demo-settings h4 {
  margin: 0 0 16px;
  color: #111827;
  font-size: 16px;
}

.wb-demo-settings__row {
  display: flex;
  max-width: 420px;
  justify-content: space-between;
  padding: 10px 0;
  font-size: 13px;
  color: #4b5563;
  border-bottom: 1px solid #f0f1f3;
}

.wb-demo-stage .wb-demo-terminal {
  height: 100%;
  margin: 0;
  padding: 12px 14px;
  overflow: auto;
  font-family: 'SFMono-Regular', Consolas, monospace;
  font-size: 12px;
  line-height: 1.7;
  color: #d1d5db;
  background: #111827;
}

.wb-demo-terminal__prompt {
  color: #60a5fa;
}

.wb-demo-terminal__ok {
  color: #86efac;
}

.wb-demo-problems {
  height: 100%;
  padding: 18px 20px;
  overflow: auto;
  font-size: 12px;
  color: #6b7280;
  background: #ffffff;
}

.wb-demo-problems__empty {
  display: flex;
  gap: 8px;
  align-items: center;
  color: #4b5563;
  font-size: 13px;
}

.wb-demo-problems p {
  margin: 8px 0 0;
}
</style>
