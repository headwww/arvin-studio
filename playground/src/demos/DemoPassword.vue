<script setup lang="ts">
import type { InputPasswordRef } from '@arvin-studio/ui';

import { ref } from 'vue';

import { LockOutlined, UnlockOutlined } from '@arvin-studio/icons';
import { Button, InputPassword } from '@arvin-studio/ui';

/** 基础用法绑定的值 */
const basicValue = ref('');

/** allowClear 绑定的值及 clear 回调记录 */
const clearValue = ref('可清除的密码');
const clearLog = ref('暂无');

function handleClear() {
  clearLog.value = '已触发 clear';
}

/** 受控显示状态（visibilityToggle 对象写法） */
const controlledVisible = ref(false);
const visibleChangeLog = ref('暂无');

function handleControlledVisibleChange(visible: boolean) {
  controlledVisible.value = visible;
  visibleChangeLog.value = `onVisibleChange(${visible})`;
}

/** 事件与实例方法 */
const passwordRef = ref<InputPasswordRef>();
const eventLog = ref('暂无事件');

function appendEvent(name: string) {
  eventLog.value = name;
}
</script>

<template>
  <section id="demo-password" class="demo-section">
    <h3>Password 密码输入框</h3>

    <h4>基础用法（v-model:value，点击右侧图标切换明文）</h4>
    <div class="row">
      <div id="password-basic" class="case">
        <InputPassword
          v-model:value="basicValue"
          placeholder="请输入密码"
          style="width: 260px"
        />
      </div>
      <span>值：{{ basicValue || '（空）' }}</span>
    </div>

    <h4>禁用切换 / 自定义切换图标 / 自定义后缀</h4>
    <div class="row">
      <div id="password-no-toggle" class="case">
        <InputPassword
          :visibility-toggle="false"
          default-value="123456"
          style="width: 220px"
        />
      </div>
      <div id="password-custom-icon" class="case">
        <InputPassword default-value="abc123" style="width: 220px">
          <template #iconRender="{ visible }">
            <UnlockOutlined v-if="visible" />
            <LockOutlined v-else />
          </template>
        </InputPassword>
      </div>
      <div id="password-suffix" class="case">
        <InputPassword default-value="abc123" style="width: 240px">
          <template #suffix>
            <span class="suffix">@qq.com</span>
          </template>
        </InputPassword>
      </div>
    </div>

    <h4>受控显示（visibilityToggle 对象写法 + onVisibleChange）</h4>
    <div class="row">
      <div id="password-controlled" class="case">
        <InputPassword
          default-value="controlled"
          style="width: 220px"
          :visibility-toggle="{
            visible: controlledVisible,
            onVisibleChange: handleControlledVisibleChange,
          }"
        />
      </div>
      <Button
        id="controlled-toggle"
        size="small"
        @click="controlledVisible = !controlledVisible"
      >
        {{ controlledVisible ? '外部隐藏密码' : '外部显示密码' }}
      </Button>
      <span>visible：{{ controlledVisible }}</span>
      <span>回调：{{ visibleChangeLog }}</span>
    </div>

    <h4>action="hover"（悬停图标切换明文）</h4>
    <div class="row">
      <div id="password-hover" class="case">
        <InputPassword
          action="hover"
          default-value="hover-password"
          style="width: 220px"
        />
      </div>
      <span class="hint">鼠标移入右侧图标查看效果</span>
    </div>

    <h4>size / disabled / readonly / status</h4>
    <div class="row">
      <div id="password-small" class="case">
        <InputPassword
          size="small"
          default-value="small"
          style="width: 140px"
        />
      </div>
      <div id="password-medium" class="case">
        <InputPassword default-value="medium" style="width: 140px" />
      </div>
      <div id="password-large" class="case">
        <InputPassword
          size="large"
          default-value="large"
          style="width: 140px"
        />
      </div>
      <div id="password-disabled" class="case">
        <InputPassword disabled default-value="disabled" style="width: 140px" />
      </div>
      <div id="password-readonly" class="case">
        <InputPassword readonly default-value="readonly" style="width: 140px" />
      </div>
      <div id="password-error" class="case">
        <InputPassword
          status="error"
          default-value="error"
          style="width: 140px"
        />
      </div>
      <div id="password-warning" class="case">
        <InputPassword
          status="warning"
          default-value="warning"
          style="width: 140px"
        />
      </div>
    </div>

    <h4>variant 变体</h4>
    <div class="row">
      <div id="password-outlined" class="case">
        <InputPassword
          variant="outlined"
          default-value="outlined"
          style="width: 160px"
        />
      </div>
      <div id="password-filled" class="case">
        <InputPassword
          variant="filled"
          default-value="filled"
          style="width: 160px"
        />
      </div>
      <div id="password-borderless" class="case">
        <InputPassword
          variant="borderless"
          default-value="borderless"
          style="width: 160px"
        />
      </div>
      <div id="password-underlined" class="case">
        <InputPassword
          variant="underlined"
          default-value="underlined"
          style="width: 160px"
        />
      </div>
    </div>

    <h4>allowClear + clear 事件</h4>
    <div class="row">
      <div id="password-clear" class="case">
        <InputPassword
          v-model:value="clearValue"
          allow-clear
          style="width: 240px"
          @clear="handleClear"
        />
      </div>
      <span>值：{{ clearValue || '（空）' }}</span>
      <span>clear：{{ clearLog }}</span>
    </div>

    <h4>事件与实例方法（focus / blur / pressEnter）</h4>
    <div class="row">
      <div id="password-events" class="case">
        <InputPassword
          ref="passwordRef"
          default-value="event-test"
          style="width: 220px"
          @focus="appendEvent('focus')"
          @blur="appendEvent('blur')"
          @pressEnter="appendEvent('pressEnter')"
          @change="appendEvent('change')"
          @clear="appendEvent('clear')"
        />
      </div>
      <Button id="password-focus" size="small" @click="passwordRef?.focus()">
        focus()
      </Button>
      <Button id="password-blur" size="small" @click="passwordRef?.blur()">
        blur()
      </Button>
      <span>最近事件：{{ eventLog }}</span>
    </div>
  </section>
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  padding: 8px 0;
}

.case {
  display: inline-flex;
  align-items: center;
}

.hint {
  color: #999;
  font-size: 12px;
}

.suffix {
  color: rgb(0 0 0 / 45%);
}

h3 {
  margin: 20px 0 4px;
}

h4 {
  margin: 16px 0 4px;
}
</style>
