<script setup lang="ts">
import { useData } from 'vitepress';
import { computed } from 'vue';

import { spirits } from '#/spirits';

const { page } = useData();

const spirit = computed(() => {
    const path = `/${page.value.relativePath.replace(/\.md$/, '')}`;
    return spirits.find((s) => !!s.link && s.link === path);
});
</script>

<template>
    <div v-if="spirit" class="SpiritProfile">
        <div class="avatar" :class="{ faded: spirit.faded }">
            <img v-if="spirit.avatar" :src="spirit.avatar" :alt="spirit.name" draggable="false" />
        </div>
        <div class="info">
            <div class="name" v-html="spirit.name" />
            <div class="tags">
                <span v-for="(tag, i) in spirit.tags" :key="i" v-html="tag" />
            </div>
        </div>
    </div>
</template>

<style scoped>
.SpiritProfile {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 32px;
}

.avatar {
    width: 100%;
    aspect-ratio: 1;
    border: 3px solid transparent;
    border-radius: 50%;
    background:
        linear-gradient(var(--vp-c-bg-soft), var(--vp-c-bg-soft)) padding-box,
        var(--vp-home-hero-name-background) border-box;
}

.avatar img {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    object-fit: cover;
    user-select: none;
}

.avatar.faded img {
    filter: grayscale(100%);
}

.info {
    border-left: 1px solid var(--vp-c-divider);
    padding-left: 16px;
    padding-top: 8px;
    padding-bottom: 8px;
}

.name {
    color: var(--vp-c-text-1);
    font-size: 14px;
    font-weight: 600;
    line-height: 32px;
    margin-bottom: 8px;
}

.tags {
    display: flex;
    flex-direction: column;
    gap: 2px;
    color: var(--vp-c-text-2);
    font-size: 14px;
    line-height: 20px;
}
</style>
