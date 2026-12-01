// Öğrenci kapısının tanıtım sayfası (/almanca-alistirmalari/ ve dil sürümleri): daha önce giriş yapılmışsa (baAccount)
// js/gate-page.js bu modülü yükler ve hesabın durumunu okur. Ziyaretçide hiç yüklenmez; hiçbir şey yazılmaz.
// Sonuç: 'open' (onaylı öğrenci ya da öğretmen), 'pending', 'parent' (veli onayı), 'inactive', 'none' (kayıt eksik),
// 'visitor' (oturum kapanmış) ya da null (Firebase yok / hata).
import { auth, configured } from './firebase.js';
import { TEACHER_UID } from './config.js';
import { accountState, clearHint, loadProfile } from './common.js';

export async function accountStatus(){
  if(!configured) return null;
  const user = await new Promise((resolve) => {
    const stop = auth.onAuthStateChanged((u) => { stop(); resolve(u); });
  });
  if(!user){ clearHint(); return 'visitor'; }
  if(user.uid === TEACHER_UID) return 'open';
  const profile = await loadProfile(user.uid).catch((error) => { console.warn(error); return undefined; });
  if(profile === undefined) return null;
  const state = accountState(profile);
  return state === 'active' ? 'open' : state;
}
