import { readFile } from 'node:fs/promises';

const local = (path) => new URL(path, import.meta.url);
const W = 1080, H = 1350;
const makeData = async (path, mime) => 'data:' + mime + ';base64,' + (await readFile(local(path))).toString('base64');

export async function carrosselHtml() {
 const [html, inter, avatar, cup] = await Promise.all([
  readFile(local('./templates/carrossel.html'), 'utf8'),
  makeData('./assets/InterVariable.woff2', 'font/woff2'),
  makeData('./assets/cafe-profile.png', 'image/png'),
  makeData('../../public/cafe/favicon.svg', 'image/svg+xml'),
 ]);
 return html.replace('%%INTER%%', inter).replace('%%AVATAR%%', avatar).replace('%%CUP%%', cup);
}

const plain = (value) => String(value ?? '').replace(/\s+/gu, ' ').trim();
function excerpt(value, max) {
 const chars = Array.from(value);
 if (chars.length <= max) return value;
 const cut = chars.slice(0, max - 1).join('');
 const space = cut.lastIndexOf(' ');
 return (space > 0 ? cut.slice(0, space) : cut).replace(/[,;:.]+$/u, '') + '…';
}

export function carrosselData(post, { title, text, image = '', hideMedia = false } = {}) {
 const customTitle = plain(title);
 const customText = String(text ?? '').trim();
 const headline = customTitle || excerpt(plain(post.title), 105);
 if (!headline || Array.from(headline).length > 180) throw Error('Título do carrossel: limite de 180 caracteres.');
 if (Array.from(customText).length > 440) throw Error('Texto do carrossel: limite de 440 caracteres.');
 const raw = Array.isArray(post.paragraphs) ? post.paragraphs : [];
 // Guias têm uma marca interna no corpo; para eles, use só o resumo.
 const defaults = raw[0] === '::cafe-guide-v1::'
  ? [post.summary]
  : raw.map(plain).filter(Boolean).slice(0, 2);
 const paragraphs = customText
  ? customText.split(/\r?\n+/u).map(plain).filter(Boolean)
  : (defaults.filter(Boolean).length ? defaults : [post.summary || post.title]).map(value => excerpt(plain(value), 165));
 if (paragraphs.length > 3) throw Error('Use até três parágrafos no carrossel.');
 return {
  title: headline, paragraphs, imageUrl: hideMedia ? '' : image || '', alt: image && !hideMedia ? 'Imagem da lâmina' : '', hideMedia,
  year: new Date(post.published_at).toLocaleDateString('pt-BR', {year:'numeric',timeZone:'America/Sao_Paulo'}),
 };
}

export async function renderCarrossel(page, data, path) {
 await page.setContent(await carrosselHtml(), {waitUntil:'load'});
 const valid = await page.evaluate(async ({data, W, H}) => {
  window.setSlide(data);
  // A fonte está embutida no template, evitando fontes remotas ou substituições.
  const font = await document.fonts.load('650 110px Inter', data.title);
  await document.fonts.ready;
  await Promise.all([...document.images].filter(i=>!i.hidden).map(i=>i.decode()));
  const get = (s) => document.querySelector(s);
  const box = (s) => get(s).getBoundingClientRect();
  const heading = get('h1');
  const headingLimit = (data.hideMedia ? box('.slide').top + W * .364 : box('.media').top) - 22;
  for (let px=81; px>=32; px-=2) {
   heading.style.fontSize = px+'px';
   if (box('h1').bottom<=headingLimit && heading.scrollWidth<=heading.clientWidth+1) break;
  }
  const copy=get('.copy');
  for (let px=32; box('.copy').bottom>=box('.footer').top-16 && px>=25; px--) copy.style.fontSize=px+'px';
  const style = getComputedStyle(get('.media'));
  return box('.slide').width===W && box('.slide').height===H && font.some(f=>f.status==='loaded')
   && box('h1').bottom<=headingLimit && heading.scrollWidth<=heading.clientWidth+1
   && box('.copy').bottom<box('.footer').top-16
   && (data.hideMedia
    ? style.display==='none' && box('.media').height===0 && !get('#illustration').hasAttribute('src') && Math.abs(box('.copy').top-box('h1').bottom-W*.047)<1
    : data.imageUrl ? get('#illustration').naturalWidth>0 : get('#illustration').hidden && style.backgroundColor==='rgb(233, 233, 237)');
 }, { data, W, H });
 if (!valid) throw Error('Carrossel fora do layout. Encurte o título ou o texto e tente novamente.');
 return page.locator('.slide').screenshot({type:'jpeg',quality:92,path,animations:'disabled'});
}
