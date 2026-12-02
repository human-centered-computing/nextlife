/** The URL carries only a module identifier, never private page/query data. */
export function supportModuleId(url:string,moduleId?:string):string {
 const parts=url.split(/[?#]/,1)[0].split('/').filter(Boolean);
 const candidate=(parts[0]==='home'?parts[1]:parts[0])?.toLowerCase();
 return candidate&&/^next[a-z0-9]+$/.test(candidate)?candidate:moduleId&&/^next[a-z0-9]+$/.test(moduleId)?moduleId:'nextlife';
}
export const SUPPORT_HANDOFF_TEXT = {
 en:{title:'Report a software error',hint:'Report an error in this module',context:'Reporting an error for',steps:'Steps to reproduce',expected:'Expected behavior',actual:'Observed behavior',environment:'Environment / version',invalid:'The requested module is not in the support catalog.',pending:'Your draft was preserved. Clear it before changing the source module.',submit:'Send error report'},
 tr:{title:'Yazılım hatası bildir',hint:'Bu modüldeki bir hatayı bildirin',context:'Hata bildirilen modül',steps:'Hatayı tekrarlama adımları',expected:'Beklenen davranış',actual:'Gözlemlenen davranış',environment:'Ortam / sürüm',invalid:'İstenen modül destek kataloğunda bulunmuyor.',pending:'Taslağınız korundu. Kaynak modülü değiştirmeden önce taslağı temizleyin.',submit:'Hata bildirimini gönder'},
 de:{title:'Softwarefehler melden',hint:'Einen Fehler in diesem Modul melden',context:'Fehlermeldung für',steps:'Schritte zur Reproduktion',expected:'Erwartetes Verhalten',actual:'Beobachtetes Verhalten',environment:'Umgebung / Version',invalid:'Das angeforderte Modul ist nicht im Supportkatalog.',pending:'Ihr Entwurf wurde beibehalten. Leeren Sie ihn, bevor Sie das Quellmodul wechseln.',submit:'Fehlerbericht senden'},
 ar:{title:'الإبلاغ عن خطأ برمجي',hint:'أبلغ عن خطأ في هذه الوحدة',context:'الإبلاغ عن خطأ في',steps:'خطوات إعادة إنتاج الخطأ',expected:'السلوك المتوقع',actual:'السلوك المرصود',environment:'البيئة / الإصدار',invalid:'الوحدة المطلوبة غير موجودة في دليل الدعم.',pending:'تم الاحتفاظ بمسودتك. امسحها قبل تغيير الوحدة المصدر.',submit:'إرسال تقرير الخطأ'}
};
