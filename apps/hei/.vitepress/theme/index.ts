import type { Theme } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import { h } from 'vue';
import '@navifox/styles/fonts';

import '@catppuccin/vitepress/theme/macchiato/peach.css';
import '#/theme/style.css';
import SpiritBanner from '#/theme/components/SpiritBanner.vue';
import SpiritCard from '#/theme/components/SpiritCard.vue';
import SpiritProfile from '#/theme/components/SpiritProfile.vue';

// https://vitepress.dev/guide/custom-theme
export default {
    extends: DefaultTheme,
    Layout: () => {
        return h(DefaultTheme.Layout, null, {
            // https://vitepress.dev/guide/extending-default-theme#layout-slots
            // 妖灵详情页的档案卡片，固定展示在右侧大纲（目录）上方
            'aside-top': () => h(SpiritProfile),
        });
    },
    enhanceApp({ app }) {
        app.component('SpiritCard', SpiritCard);
        app.component('SpiritBanner', SpiritBanner);
    },
} satisfies Theme;
