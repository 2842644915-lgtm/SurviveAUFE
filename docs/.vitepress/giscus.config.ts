export interface GiscusConfig {
  /** 是否启用 Giscus 评论区；填入完整参数并设为 true 即可开启 */
  enabled: boolean
  /** GitHub 仓库路径，格式为 owner/repo */
  repo: string
  /** 从 https://giscus.app/zh-CN 获取的 Repository ID */
  repoId: string
  /** GitHub Discussions 分类名称 */
  category: string
  /** 从 https://giscus.app/zh-CN 获取的 Category ID */
  categoryId: string
  /** 讨论与页面的映射方式 */
  mapping: 'pathname' | 'url' | 'title' | 'og:title' | 'specific' | 'number'
  /** 界面语言 */
  lang: string
  /** 是否启用评论反应 */
  reactionsEnabled?: '0' | '1'
  /** 评论框位置 */
  inputPosition?: 'top' | 'bottom'
}

/**
 * SurviveAUFE 默认评论配置（默认关闭，确保仓库开箱即用不报错）。
 *
 * 开启步骤：
 * 1. 在 GitHub 仓库开启 Discussions 并安装 Giscus App；
 * 2. 前往 https://giscus.app/zh-CN 生成 repoId 与 categoryId；
 * 3. 将下方对应字段填好，并把 enabled 改为 true 即可启用。
 */
export const giscusConfig: GiscusConfig = {
  enabled: false,
  repo: 'SurviveAUFE/SurviveAUFE.github.io',
  repoId: '',
  category: 'Announcements',
  categoryId: '',
  mapping: 'pathname',
  lang: 'zh-CN',
  reactionsEnabled: '1',
  inputPosition: 'top',
}

export default giscusConfig
