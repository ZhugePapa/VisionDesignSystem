/**
 * 组件演示文档站专用内部组件集合。
 * 仅供 src/docs 与 src/demos 示例页面内部复用，不纳入设计系统库主入口（src/index.ts）对外导出。
 */
export { default as DocApiTable } from './DocApiTable.vue'
export { default as DocCallout } from './DocCallout.vue'
export { default as DocDemoBox } from './DocDemoBox.vue'
export { default as DocKbd } from './DocKbd.vue'
export {
  default as DocKeyboardInteractions,
  type DocKeyboardInteractionItem,
} from './DocKeyboardInteractions.vue'
export { default as DocMarkdownPage } from './DocMarkdownPage.vue'
export { default as DocPlayground } from './DocPlayground.vue'
export { default as DocPlaygroundControl } from './DocPlaygroundControl.vue'
export { default as DocPlaygroundSwitch } from './DocPlaygroundSwitch.vue'
export { default as DocUsageTabs, type DocUsageTabItem } from './DocUsageTabs.vue'
