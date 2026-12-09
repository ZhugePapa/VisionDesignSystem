const prop = (visionApi: string, description: string, type: string, defaultValue = '-') => ({ visionApi, description, type, defaultValue, elementApi: '' })
export const conditionGroupApi = [
  prop('modelValue', '条件表达式，支持 v-model。编辑产生新对象，不修改传入树。', 'VisConditionGroupValue', '必填'),
  prop('fields', '字段定义：key、label、type、options、operators、validate。key 用于业务数据与 API，label 仅作显示。', 'VisConditionField[]', '必填'),
  prop('disabled', '禁止字段、关系和值编辑及新增删除操作。', 'boolean', 'false'),
  prop('maxDepth', '条件组层数；根组为第 1 层。默认允许根组下再嵌套一层。', 'number', '2'),
  prop('maxConditions', '所有组内叶子条件的数量上限。', 'number', '50'),
  prop('errors', '按条件/组 id 展示的校验消息，由业务层校验后传入。', 'VisConditionError[]', '[]'),
  prop('ariaLabel', '编辑器的无障碍名称。', 'string', '条件组编辑器'),
]
export const filterApi = [
  prop('modelValue', '已应用的筛选模型，支持 v-model。未传入时使用内部状态。包含 keyword、scope、expression。', 'VisFilterModel'),
  prop('fields', '共享字段定义；quick 为 true 的字段作为普通筛选快捷入口。', 'VisFilterField[]', '必填'),
  prop('mode', 'basic 显示快捷字段与更多筛选；advanced 仅显示高级筛选入口。', "'basic' | 'advanced'", 'basic'),
  prop('scopes', '范围分段选项。为空时不显示；默认范围为第一项。范围语义由业务层处理。', 'VisSegmentedOption[]', '[]'),
  prop('showScopeSettings', '范围旁显示设置按钮，点击触发 scope-settings。', 'boolean', 'true'),
  prop('search', '显示关键字搜索框。', 'boolean', 'true'),
  prop('searchPlaceholder', '搜索框占位文字。', 'string', '请输入标题/编号/描述关键字'),
  prop('debounce', '关键字输入提交防抖毫秒数，设 0 即时提交。', 'number', '300'),
  prop('expanded', '高级筛选是否展开，支持 v-model:expanded。', 'boolean', 'false（内部状态）'),
  prop('saveView', '高级面板显示保存视图按钮；组件只发事件，不负责命名或存储。', 'boolean', 'true'),
  prop('disabled', '禁用全部筛选交互。', 'boolean', 'false'),
  prop('maxDepth', '高级条件组层数。', 'number', '2'),
  prop('maxConditions', '普通/高级筛选条件数量上限。', 'number', '50'),
  prop('ariaLabel', '筛选器的无障碍名称。', 'string', '筛选器'),
  prop('VisFilterCell.field', '快捷入口对应的字段定义。', 'VisFilterField', '必填'),
  prop('VisFilterCell.rule', '当前已应用的字段条件；支持文本摘要和头像组摘要。', 'VisConditionRule'),
  prop('VisFilterCell.open', '显示弹出层已展开状态。', 'boolean', 'false'),
  prop('VisFilterCell.disabled', '禁用快捷入口。', 'boolean', 'false'),
]
export const conditionGroupEvents = [
  { api: 'update:modelValue', description: '编辑字段、运算符、值、关系或增删条件时更新表达式。', type: '(expression: VisConditionGroupValue) => void' },
  { api: 'change', description: '表达式编辑事件，不意味着业务数据已提交。', type: '(expression: VisConditionGroupValue) => void' },
]
export const filterEvents = [
  { api: 'update:modelValue', description: '关键字/范围变化、确认普通筛选、应用高级筛选或清除全部时触发。', type: '(model: VisFilterModel) => void' },
  { api: 'change', description: '筛选模型已提交；在此更新列表或发起 API 请求。', type: '(model: VisFilterModel) => void' },
  { api: 'update:expanded', description: '高级面板展开状态变化。', type: '(expanded: boolean) => void' },
  { api: 'save-view', description: '携带已校验的高级草稿，请业务层命名及保存；不自动应用。', type: '(model: VisFilterModel) => void' },
  { api: 'scope-settings', description: '点击范围设置按钮。', type: '() => void' },
  { api: 'validation-error', description: '确认、应用或保存前校验失败。', type: '(errors: VisConditionError[]) => void' },
  { api: 'VisFilterCell.click', description: '快捷入口点击，供自定义工具栏使用。', type: '(event: MouseEvent) => void' },
]
export const conditionValueSlots = [
  { api: 'value', description: 'custom 字段的自定义值编辑器；暴露 field、rule、value、operator、disabled、updateValue。', type: 'slot' },
]
export const conditionGroupExposes = [
  { api: 'validate', description: '校验当前表达式并返回错误数组；不自动修改 errors 属性。', type: '() => VisConditionError[]' },
]
export const filterExposes = [
  { api: 'reset', description: '清空关键字和条件，回到第一个范围。', type: '() => void' },
  { api: 'apply', description: '校验并提交当前高级草稿。', type: '() => void' },
  { api: 'validate', description: '校验高级草稿并返回错误数组。', type: '() => VisConditionError[]' },
]
