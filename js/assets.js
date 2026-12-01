import { GLTFLoader } from '../vendor/GLTFLoader.js?v=20261124j';

/* ---------- Blender 资产装载 ----------
   /assets 下的 GLB 由 blender-src/*.py 生成：
     cat_worker.glb  猫工（橘白·渔夫帽·红背包），节点 hips/torso/head/armL/armR/legL/legR/tail
     patrick.glb     派大星（坐姿值班工程师），节点 torso/head/armL/armR
     gym_kit.glb     13 件健身器械，每件一个根空物体（名字见 GYM_KIT）
   任何一件失败都只返回 null，room.js 会回退到程序化几何，保证页面不会黑屏。 */

export const GYM_KIT = [
  'squatrack', 'bench', 'dumbbellrack', 'platetree', 'cable', 'smith',
  'legpress', 'pecdeck', 'latpulldown', 'treadmill', 'rower', 'spinbike',
  'kettlebellrack'
];

const loader = new GLTFLoader();

function loadOne(file) {
  const url = new URL('../assets/' + file, import.meta.url).href;
  return loader.loadAsync(url).then(g => g.scene);
}

/* 单件 10s 超时，避免网络异常时整页停在加载态 */
function withTimeout(p, ms = 10000) {
  return Promise.race([
    p,
    new Promise((_, rej) => setTimeout(() => rej(new Error('asset timeout')), ms))
  ]);
}

export async function loadAssets() {
  const names = {
    cat: 'cat_worker.glb',
    patrick: 'patrick.glb',
    gym: 'gym_kit.glb'
  };
  const out = { cat: null, patrick: null, gym: null };
  await Promise.all(Object.keys(names).map(async k => {
    try {
      out[k] = await withTimeout(loadOne(names[k]));
    } catch (e) {
      console.warn('[assets] 加载失败，回退程序化模型：', names[k], e);
    }
  }));
  return out;
}

/* GLB 里的关节是空物体，转成 { name: Object3D } 便于动画代码直接取用 */
export function joints(root, names) {
  const map = {};
  if (!root) return map;
  names.forEach(n => {
    const o = root.getObjectByName(n);
    if (o) map[n] = o;
  });
  return map;
}
