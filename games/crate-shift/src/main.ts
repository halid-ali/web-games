import { createWebPlatform } from '@web-games/core';
import { pickStrings } from './i18n.ts';
import { App } from './ui/app.ts';
import './style.css';

const { lang, t } = pickStrings(navigator.language || 'en');
document.documentElement.lang = lang;

const root = document.getElementById('app');
if (root) void new App(root, createWebPlatform('crate-shift:'), t).start();
