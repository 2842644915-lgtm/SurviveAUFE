<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useData, useRoute } from 'vitepress'
import giscusConfig from '../../giscus.config'

const { isDark } = useData()
const route = useRoute()
const containerRef = ref<HTMLElement | null>(null)

const isEnabled = computed(() =>
  Boolean(
    giscusConfig.enabled &&
      giscusConfig.repo.trim() &&
      giscusConfig.repoId.trim() &&
      giscusConfig.categoryId.trim()
  )
)

const giscusTheme = computed(() => (isDark.value ? 'dark' : 'light'))

function mountGiscus() {
  if (!isEnabled.value || !containerRef.value) return

  const container = containerRef.value
  container.innerHTML = ''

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
  () => route.path,
  () => {
    if (isEnabled.value) {
      mountGiscus()
    }
  }
)

watch(giscusTheme, (theme) => {
  updateGiscusTheme(theme)
})
</script>

<template>
  <section v-if="isEnabled" class="giscus-comment-wrapper" aria-label="评论区">
    <div ref="containerRef" class="giscus-container" />
  </section>
</template>

<style scoped>
.giscus-comment-wrapper {
  margin-top: 2.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--vp-c-divider);
}
</style>
