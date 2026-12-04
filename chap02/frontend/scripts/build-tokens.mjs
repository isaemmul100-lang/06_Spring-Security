// design/montage.tokens.json → src/tokens.css
// 실행: npm run tokens
//
// - 색: semantic 의 light 값은 :root, dark 값은 [data-theme="dark"] 에 넣는다.
// - atomic(원시 팔레트), opacity, shadow, radius, spacing, 글꼴, 타이포 변수는 테마와 무관하므로 :root 에 넣는다.
// - 글꼴은 토큰의 appliesTo 선택자(body, textarea, input 등)에 font-family 로 적용한다.
//   (shadow 는 light/dark 값이 다를 때만 [data-theme="dark"] 에도 넣는다.)
// - 타입 스타일은 클래스로 만든다. .title1 은 기본 굵기(regular), .title1-medium / .title1-bold 는 굵기만 다르다.
// - 변수 이름은 토큰 파일의 cssVar 를 그대로 쓴다. radius 는 cssVar 가 없어서 --radius-<이름> 으로 만든다.
// - 값은 토큰 파일에 있는 그대로 옮긴다. 계산하거나 새로 만들지 않는다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'design/montage.tokens.json');
const OUT = path.join(ROOT, 'src/tokens.css');

const t = JSON.parse(fs.readFileSync(SRC, 'utf8'));

// ---------- 검사 도구 ----------
const errors = [];
const HEX = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const DIM = /^-?\d+(\.\d+)?(px|rem|em|%)$/;
const seenVars = new Map(); // 같은 블록 안에서 변수 이름이 겹치는지 확인
const declare = (block, name, value, where) => {
  if (!/^--[A-Za-z0-9_-]+$/.test(name)) errors.push(`${where}: 변수 이름이 올바르지 않음 (${name})`);
  if (value === undefined || value === null || value === '') errors.push(`${where}: 값이 없음`);
  const key = `${block}|${name}`;
  if (seenVars.has(key)) errors.push(`${where}: 변수 이름 겹침 (${name}, 앞선 것: ${seenVars.get(key)})`);
  seenVars.set(key, where);
  return `  ${name}: ${value};`;
};
const need = (cond, msg) => { if (!cond) errors.push(msg); };

// ---------- :root ----------
const root = [];
const dark = [];

// atomic
root.push('  /* atomic: 원시 팔레트. 화면에서는 직접 쓰지 말고 semantic 토큰을 쓴다. */');
for (const [name, v] of Object.entries(t.atomic)) {
  need(HEX.test(v.value), `atomic.${name}: 색 값 형식이 아님 (${v.value})`);
  root.push(declare('root', v.cssVar, v.value, `atomic.${name}`));
}

// opacity
root.push('', '  /* opacity */');
for (const [name, v] of Object.entries(t.opacity)) {
  need(typeof v.value === 'number', `opacity.${name}: 숫자가 아님`);
  root.push(declare('root', v.cssVar, v.value, `opacity.${name}`));
}

// semantic: color(light/dark), shadow
const semantic = Object.entries(t.semantic);
root.push('', '  /* semantic color (light) */');
dark.push('  /* semantic color (dark) */');
for (const [name, v] of semantic.filter(([, v]) => v.type === 'color')) {
  need(HEX.test(v.light?.value), `semantic.${name}: light 색 값 형식이 아님 (${v.light?.value})`);
  need(HEX.test(v.dark?.value), `semantic.${name}: dark 색 값 형식이 아님 (${v.dark?.value})`);
  root.push(declare('root', v.cssVar, v.light.value, `semantic.${name} (light)`));
  dark.push(declare('dark', v.cssVar, v.dark.value, `semantic.${name} (dark)`));
}

root.push('', '  /* semantic shadow */');
const darkShadows = [];
for (const [name, v] of semantic.filter(([, v]) => v.type === 'shadow')) {
  root.push(declare('root', v.cssVar, v.light.value, `semantic.${name} (light)`));
  if (v.dark.value !== v.light.value) darkShadows.push(declare('dark', v.cssVar, v.dark.value, `semantic.${name} (dark)`));
}
if (darkShadows.length) dark.push('', '  /* semantic shadow (dark) */', ...darkShadows);

const otherTypes = semantic.filter(([, v]) => v.type !== 'color' && v.type !== 'shadow');
need(otherTypes.length === 0, `semantic: 처리하지 않는 type 이 있음 (${otherTypes.map(([n, v]) => `${n}:${v.type}`).join(', ')})`);

// radius
root.push('', '  /* radius: 컴포넌트 style.ts 에서 실제로 쓰인 값 */');
for (const [name, v] of Object.entries(t.radius)) {
  const ok = String(v.value).split(' ').every((p) => DIM.test(p));
  need(ok, `radius.${name}: 값 형식이 아님 (${v.value})`);
  root.push(declare('root', `--radius-${name}`, v.value, `radius.${name}`));
}

// spacing
root.push('', '  /* spacing */');
for (const [name, v] of Object.entries(t.spacing).sort(([a], [b]) => Number(a) - Number(b))) {
  need(DIM.test(v.value), `spacing.${name}: 값 형식이 아님 (${v.value})`);
  root.push(declare('root', v.cssVar, v.value, `spacing.${name}`));
}

// font family 변수
root.push('', '  /* font family */');
for (const [name, v] of Object.entries(t.fontFamily)) {
  need(Array.isArray(v.families) && v.families.length > 0, `fontFamily.${name}: families 가 없음`);
  need(v.value === v.families.join(', '), `fontFamily.${name}: value 와 families 가 다름`);
  need(typeof v.appliesTo === 'string' && v.appliesTo.length > 0, `fontFamily.${name}: appliesTo 가 없음`);
  root.push(declare('root', v.cssVar, v.value, `fontFamily.${name}`));
}

// typography 변수
root.push('', '  /* typography */');
for (const [name, v] of Object.entries(t.typography)) {
  for (const prop of ['fontSize', 'lineHeight', 'letterSpacing']) {
    need(DIM.test(v[prop]), `typography.${name}.${prop}: 값 형식이 아님 (${v[prop]})`);
    root.push(declare('root', v.cssVar[prop], v[prop], `typography.${name}.${prop}`));
  }
}

// ---------- 타입 클래스 ----------
const WEIGHTS = ['regular', 'medium', 'bold'];
const classes = [];
const seenClasses = new Set();
for (const [name, v] of Object.entries(t.typography)) {
  for (const w of WEIGHTS) {
    need(Number.isInteger(v.fontWeight?.[w]), `typography.${name}.fontWeight.${w}: 값이 없음`);
    const cls = w === 'regular' ? name : `${name}-${w}`;
    need(/^[A-Za-z][A-Za-z0-9-]*$/.test(cls), `클래스 이름이 올바르지 않음 (${cls})`);
    need(!seenClasses.has(cls), `클래스 이름 겹침 (${cls})`);
    seenClasses.add(cls);
    classes.push(
      `.${cls} {`,
      `  font-size: var(${v.cssVar.fontSize});`,
      `  line-height: var(${v.cssVar.lineHeight});`,
      `  letter-spacing: var(${v.cssVar.letterSpacing});`,
      `  font-weight: ${v.fontWeight[w]};`,
      '}',
      '',
    );
  }
}

if (errors.length) {
  console.error(`tokens.css 를 만들지 않았습니다. 문제 ${errors.length}개:`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

// ---------- 출력 ----------
const css = [
  '/*',
  ' * 자동 생성 파일입니다. 직접 수정하지 마세요.',
  ' * 원본: design/montage.tokens.json',
  ' * 다시 만들기: npm run tokens',
  ' */',
  '',
  ':root {',
  ...root,
  '}',
  '',
  '[data-theme="dark"] {',
  ...dark,
  '}',
  '',
  '/* 글꼴 적용: 토큰의 appliesTo 선택자 그대로 (원본 @montage-ui/core reset.css 와 같은 위치) */',
  ...Object.values(t.fontFamily).flatMap((v) => [
    `${v.appliesTo} {`,
    `  font-family: var(${v.cssVar});`,
    '}',
    '',
  ]),
  '/* 타입 스타일: .이름 = regular, .이름-medium, .이름-bold */',
  ...classes,
].join('\n');

fs.writeFileSync(OUT, css, 'utf8');

const count = (type) => semantic.filter(([, v]) => v.type === type).length;
console.log(`src/tokens.css 를 만들었습니다.`);
console.log(`  atomic ${Object.keys(t.atomic).length}, opacity ${Object.keys(t.opacity).length}, ` +
  `semantic color ${count('color')} (light/dark), shadow ${count('shadow')}, ` +
  `radius ${Object.keys(t.radius).length}, spacing ${Object.keys(t.spacing).length}, ` +
  `fontFamily ${Object.keys(t.fontFamily).length}, typography ${Object.keys(t.typography).length} (클래스 ${seenClasses.size})`);
