// The share card (Keith, 2026-11-27): most readers arrive from a link opened on a phone, so the preview is
// the first impression. Paper, the title in Alegreya, the deck in italic, his face, one red square. No labels.
import fs from 'node:fs';
import satori from 'satori';
import sharp from 'sharp';
import { getPosts } from '../../lib/content.js';

const font = (name) => fs.readFileSync(`src/og/${name}`);
const fonts = [
  { name: 'Alegreya', data: font('alegreya-medium.otf'), weight: 500, style: 'normal' },
  { name: 'Alegreya', data: font('alegreya-italic.otf'), weight: 400, style: 'italic' },
];
const face = async () => `data:image/png;base64,${(await sharp('public/avatar.webp').resize(112, 112).png().toBuffer()).toString('base64')}`;
const h = (type, style, children) => ({ type, props: { style, children } });

export function getStaticPaths() {
  return getPosts().filter((p) => !p.banner).map((post) => ({ params: { slug: post.slug }, props: { post } }));
}

export async function GET({ props: { post } }) {
  const size = post.title.length > 40 ? 72 : post.title.length > 22 ? 88 : 104;
  const deck = post.deck.length > 120 ? `${post.deck.slice(0, 117).replace(/\s+\S*$/, '')}…` : post.deck;
  const tree = h('div', { width: 1200, height: 630, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '80px 88px', background: '#fdfcf9', color: '#1b1a17', fontFamily: 'Alegreya' }, [
    h('div', { display: 'flex', flexDirection: 'column' }, [
      h('div', { fontSize: size, fontWeight: 500, lineHeight: 1.02, letterSpacing: '-0.015em', maxWidth: 980, textWrap: 'balance' }, post.title),
      h('div', { marginTop: 28, fontSize: 36, fontStyle: 'italic', lineHeight: 1.35, color: '#5e5a52', maxWidth: 940 }, deck),
    ]),
    h('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between' }, [
      { type: 'img', props: { src: await face(), width: 72, height: 72, style: { borderRadius: 36, border: '1px solid #e2ddd2' } } },
      h('div', { display: 'flex', width: 22, height: 22, background: '#b8321e' }),
    ]),
  ]);
  const svg = await satori(tree, { width: 1200, height: 630, fonts });
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
}
