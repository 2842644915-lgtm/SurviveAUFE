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
 * SurviveAUFE Giscus 评论配置（已接入 b1ue13e/SurviveAUFE Discussions，
 * 且已完成 Giscus GitHub App 授权，全站评论区已启用）。
 *
 * 注：若将站点部署至新仓库或 Fork 仓库，请前往
 * https://github.com/apps/giscus 为目标仓库授权安装并同步更新下方参数。
 */
export const giscusConfig: GiscusConfig = {
  enabled: true,
  repo: 'b1ue13e/SurviveAUFE',
  repoId: 'R_kgDOWJvuIA',
  category: 'Announcements',
  categoryId: 'DIC_kwDOWJvuIM4DM3dO',
  mapping: 'pathname',
  lang: 'zh-CN',
  reactionsEnabled: '1',
  inputPosition: 'top',
}

export default giscusConfig
