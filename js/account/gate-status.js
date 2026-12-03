// Öğrenci kapısının tanıtım sayfası (/almanca-alistirmalari/ ve dil sürümleri): daha önce giriş yapılmışsa (baAccount) ya da
// tarayıcıda bir Firebase oturumu kayıtlıysa js/gate-page.js bu modülü yükler ve hesabın durumunu okur. Ziyaretçide hiç yüklenmez.
// Oturum bulunursa ipucu (baAccount) yazılır: kapı bir sonraki açılışta Firebase'e sorar. Oturum yoksa ipucu silinir.
// Sonuç: 'open' (onaylı öğrenci ya da öğretmen), 'pending', 'parent' (veli onayı), 'inactive', 'none' (kayıt eksik),
// 'visitor' (oturum kapanmış) ya da null (Firebase yok / hata).
import { auth, configured } from './firebase.js';
import { accountState, clearHint, loadProfile, roleOf, setHint } from './common.js';

export async function accountStatus(){
  if(!configured) return null;
  const user = await new Promise((resolve) => {
    const stop = auth.onAuthStateChanged((u) => { stop(); resolve(u); });
  });
  if(!user){ clearHint(); return 'visitor'; }
  const role = roleOf(user);
  setHint(role);
  if(role === 'teacher') return 'open';
  const profile = await loadProfile(user.uid).catch((error) => { console.warn(error); return undefined; });
  if(profile === undefined) return null;
  const state = accountState(profile);
  return state === 'active' ? 'open' : state;
}
