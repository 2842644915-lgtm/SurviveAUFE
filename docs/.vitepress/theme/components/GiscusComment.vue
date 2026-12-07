<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useData, useRoute, withBase } from 'vitepress'
import giscusConfig from '../../giscus.config'

const { frontmatter, isDark } = useData()
const route = useRoute()
const containerRef = ref<HTMLElement | null>(null)

const isEnabled = computed(() =>
  Boolean(
    frontmatter.value.comment !== false &&
      frontmatter.value.layout !== 'home' &&
      giscusConfig.enabled &&
      giscusConfig.repo.trim() &&
      giscusConfig.repoId.trim() &&
      giscusConfig.categoryId.trim()
  )
)

const giscusTheme = computed(() => (isDark.value ? 'dark' : 'light'))
const workbenchHref = computed(() => withBase('/前言/投稿工作台'))

function mountGiscus() {
  if (!containerRef.value) return
  const container = containerRef.value
  container.innerHTML = ''
  if (!isEnabled.value) return

  const script = document.createElement('script')
  script.src = 'https://giscus.app/client.js'
  script.async = true
  script.crossOrigin = 'anonymous'
  script.setAttribute('data-repo', giscusConfig.repo)
  script.setAttribute('data-repo-id', giscusConfig.repoId)
  script.setAttribute('data-category', giscusConfig.category)
  script.setAttribute('data-category-id', giscusConfig.categoryId)
  script.setAttribute('data-mapping', giscusConfig.mapping)
  script.setAttribute('data-strict', '0')
  script.setAttribute('data-reactions-enabled', giscusConfig.reactionsEnabled ?? '1')
  script.setAttribute('data-emit-metadata', '0')
  script.setAttribute('data-input-position', giscusConfig.inputPosition ?? 'top')
  script.setAttribute('data-theme', giscusTheme.value)
  script.setAttribute('data-lang', giscusConfig.lang)
  script.setAttribute('data-loading', 'lazy')

  container.appendChild(script)
}

function updateGiscusTheme(theme: string) {
  if (!isEnabled.value || !containerRef.value) return
  const iframe = containerRef.value.querySelector<HTMLIFrameElement>('iframe.giscus-frame')
  if (!iframe?.contentWindow) return
  iframe.contentWindow.postMessage(
    { giscus: { setConfig: { theme } } },
    'https://giscus.app'
  )
}

onMounted(() => {
  if (isEnabled.value) {
    mountGiscus()
  }
})

watch(
  [() => route.path, isEnabled],
  async ([, enabled]) => {
    await nextTick()
    if (enabled) {
      mountGiscus()
    } else if (containerRef.value) {
      containerRef.value.innerHTML = ''
    }
  }
)

watch(giscusTheme, (theme) => {
  updateGiscusTheme(theme)
})
</script>

<template>
  <section v-if="isEnabled" class="giscus-comment-wrapper" aria-label="评论区">
    <div class="giscus-comment-header">
      <h2 class="giscus-comment-title">评论与补充 · Giscus</h2>
      <p class="giscus-comment-hint">
        支持使用 GitHub 账号直接留言；没有 GitHub 账号也没关系，前往
        <a :href="workbenchHref">投稿与纠错工作台</a>
        一样可以免 Git 提交。
      </p>
    </div>
    <div ref="containerRef" class="giscus-container" />
  </section>
</template>

<style scoped>
.giscus-comment-wrapper {
  margin-top: 2.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--vp-c-divider);
}

.giscus-comment-header {
  margin-bottom: 1rem;
}

.giscus-comment-title {
  margin: 0 0 0.35rem;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.giscus-comment-hint {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.giscus-comment-hint a {
  color: var(--vp-c-brand-1);
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
