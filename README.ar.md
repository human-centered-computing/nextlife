# NextLife

[English](README.md) · [Deutsch](README.de.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md)

**[Deployment guide](docs/DEPLOYMENT.ar.md)** - NextCode central source / NextConfig institution configuration.

> يبقى التنفيذ ومشروع Compose المحلي حاليًا في إطار العمل؛ ويُعد نقل المصدر والتحقق منه عملاً منفصلاً. لا يدّعي هذا المستودع وجود نشر عامل.
>
> [المواصفات المصدرية](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextLife/README.ar.md)

- **مستودع المنتج المستقل:** [NextLife](https://github.com/human-centered-computing/nextlife)

يبقى التنفيذ ومشروع Compose المحلي حاليًا في إطار العمل؛ ويُعد نقل المصدر والتحقق منه عملاً منفصلاً. لا يدّعي هذا المستودع وجود نشر عامل.

تُنشر هذه الوحدة بشكل مستقل وتستخدم تسجيل الدخول المشترك عبر NextID. تُقرأ إعدادات حران وموارد الهوية حصراً من harran.edu.tr في مستودع NextConfig الخاص. تم إجراء اختبارات الدخول والخدمات محلياً في 30 نوفمبر 2026. لم يتم نقل المستخدمين الحقيقيين أو بيانات الإنتاج، ولم يتم تحويل النظام الحي. راجع README الإنجليزية وmigration-provenance.json للتفاصيل ومصدر الشفرة.

## ما هو NextLife؟

**معاً من أجل الإنسان في عصر الذكاء الاصطناعي.**

NextLife منظومة لتعاون الإنسان والذكاء الاصطناعي بما يعود بالنفع على الناس. يضم هذا المستودع غلاف التطبيق المشترك، وتحتفظ الوحدات بدورات عملها المستقلة.

تطوّر Next Agora الأفكار، ويمكن استكشاف الأفكار المناسبة في Human-Centered Universe كتجارب فكرية. وتحدد Next Roadmap الفائدة المتوقعة وطريقة التنفيذ والوحدات وعلاقتها بـ NextLife وإمكانات إعادة استخدام المصادر المفتوحة. ينظّم Next Project العمل المعتمد، وينفّذه Next Developer. ويقيّم NextResult الأثر بالقياسات وملاحظات NextVoice ثم يعيد النتائج إلى Agora. هذا إطار عمل مقترح، لا وصف لتكامل تشغيلي كامل.

## Module Portfolios

تنظم الأقسام السبعة مراجع 45 وحدة ومساحة عمل معتمدة. يحتوي كل قسم على ملف Markdown لكل وحدة مع المستودع المرجعي ومسؤوليتها. لم تُنسخ أي شيفرة تنفيذية.

| Portfolio | Modules / Workspaces | Scope |
|---|---:|---|
| [Identity & Organization](Identity-and-Organization/README.ar.md) | 5 | الوصول المخصص والهوية والتفويض والعلاقات المؤسسية. |
| [Data & Knowledge](Data-and-Knowledge/README.ar.md) | 9 | جمع المعلومات ودمجها وحوكمتها وتخزينها واكتشافها وتنظيمها. |
| [Workflow & Communication](Workflow-and-Communication/README.ar.md) | 7 | تنسيق العمل والخدمات والاتصالات المصرح بها. |
| [Human-Centered Transformation](Human-Centered-Transformation/README.ar.md) | 6 | المشاركة البشرية والتحول والبحث والمساهمات وأدلة المنفعة الفعلية. |
| [Artificial Intelligence & Analytics](Artificial-Intelligence-and-Analytics/README.ar.md) | 4 | الذكاء الاصطناعي المسؤول والتقييم المتمحور حول الإنسان ولوحات المعلومات والتقارير. |
| [Security & Governance](Security-and-Governance/README.ar.md) | 6 | التحقق المستقل والحوكمة والأدلة التشغيلية وقابلية المراقبة. |
| [Software Factory](Software-Factory/README.ar.md) | 8 | تسليم البرمجيات بتعاون الإنسان والذكاء الاصطناعي والتخطيط والتصميم التقني وإدارة الإصدارات والجاهزية التشغيلية والإعداد. |
| **Total** | **45** | |

[تحليل المسؤوليات المعتمد](https://github.com/human-centered-computing/nextroadmap/blob/main/NextLife-Framework/MODULE-RESPONSIBILITIES.md) · [PR #37](https://github.com/human-centered-computing/nextroadmap/pull/37)

للتنقل وملخصات المسؤوليات فقط. تبقى الشفرة والإصدارات والتنفيذ في مستودعات المنتجات المستقلة. تحليل NLF-A02 المعتمد هو السجل المرجعي للمسؤوليات والحدود؛ لا يجيز هذا الدليل التطوير أو النشر.

## Module URL standard

تستخدم الوحدات عنوان NextLife مع معرّف الوحدة بحروف صغيرة: `/nextrole`, `/nextlog`, `/nextsupport`, `/nextvoice`, `/nextorg`. تبقى الوحدات غير المكتملة قيد الإعداد. تحتوي `links` على مداخل الوحدات و`serviceLinks` على عناوين الخدمات. تبقى الخدمات مستقلة.

### Center message recipients (2026-12-01)

The responsible selector prefers the current assignment, then the original submitted unit/program. Center may change it to an active NextOrg target. Direct response/resolution uses the user-visible message; forwarding uses a separate UNIT-addressed message. Owner history exposes routing status and target but redacts the unit-only body. Existing historical messages remain submitter-visible through migration V5. Unit messages are stored with the case/recipient snapshot; this does not send email or grant unit staff access.

### NextVoiceResponse / unit representatives

`/nextvoiceresponse` is a representative workspace of the NextVoice domain. Center manages registered NextID users under the exact `nextvoice.center.representatives` permission, plus Center view/institution scope. Active unit membership is a scoped resource authorization: it grants only that unit's currently assigned cases and support notes to Center, never institution-wide Center or identity-administrator access. Deactivation and reassignment are checked on each request. Support notes are CENTER-addressed and omitted from owner APIs. Other units' internal notes are not shown. Center retains user replies, assignment and final closure. V6 preserves membership state/version/audit and earlier case history. No email delivery is implied.

Run the existing NextVoice API/UI and NextLife portal Docker services; this workspace does not require a separate database or identity service. Reproducible local acceptance is provided by NextConfig `scripts/check-nextvoice-response.py`.

## تكامل إدارة NextAI

تدير صفحة `/nextai` أقسام Providers وModels وConnections عبر واجهة NextAI المستقلة. تتطلب القراءة `nextai.view` والتعديلات والاختبارات `nextai.manage` مع نطاق المؤسسة. تستخدم اللغات الإنجليزية والتركية والألمانية والعربية محدد اللغة المشترك واتجاه RTL للعربية. حُفظت مساعدة الرد الحالية. توجد تعليمات التشغيل وعقد البوابة في وثيقة معمارية NextAI.
