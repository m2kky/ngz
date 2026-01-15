# قواعد الشغل للمشروع (Workflow + Standards)

## 1) مصدر الحقيقة

- أي Feature/Flow يتوثّق الأول في docs-new قبل الكود.
- الدوكس الأساسية: Vision/IA/Page Specs/Record Model/Properties/Automations/RBAC.

## 2) أسلوب التنفيذ (Loop ثابت)

1) تحديث الدوكس: الهدف + الفلو + الصلاحيات + حالات الـ status + الـ edge cases.
2) تعريف Contract: البيانات المطلوبة + الـ events + الـ API/queries.
3) Database أولًا للـ core: جداول + علاقات + RLS + indexes + audit events.
4) API/Backend: endpoints/edge functions للعمليات اللي مش ينفع تتعمل مباشرة.
5) Frontend: صفحات + sheets/modals + ربط بالـ API + states.
6) Quality: تشغيل lint/typecheck/build + مراجعة الأمن (RLS/permissions).

## 3) مبادئ الداتا (Database)

- كل كيان أساسي UUID + created_at/updated_at.
- Soft delete لو هنحتاج أرشفة (archived_at) بدل delete عند الإمكان.
- RLS إلزامي لكل الجداول اللي فيها workspace data.
- Role + Scope:
  - Workspace-wide
  - Client-scoped (allowed_client_ids)
- Events/Audit:
  - نسجل status transitions + client portal actions + invite lifecycle.

## 4) مبادئ الصلاحيات (RBAC)

- الصلاحيات = Role + Scope، وممنوع أي endpoint/Query يكسر النطاق.
- Client Portal:
  - وصول محدود للـ tasks في status “Client Review” فقط.
  - Accept/Comment يسجل event ويشغل automation.

## 5) معايير الـ UI

- نفس Record pattern في كل الكيانات: Header + Properties + Body + Comments/Activity.
- Desktop: sheet يمين (افتراضي) + Open as page.
- Mobile: full page + quick edit bottom sheet.
- Workspace appearance:
  - theme (dark/light/system) + background (color/gradient/image) + overlay.

## 6) معايير الأتمتة (Automations)

- أي تغيير status “Business-critical” لازم يكون قابل للتخصيص:
  - تحديد Client Review status
  - تحديد next status عند accept
  - تحديد prev status عند comment
- كل run له سجل (success/fail + actor + السبب).

## 7) الجودة والأمان

- ممنوع أي أسرار داخل الكود/الدوكس.
- قبل الدمج لأي ميزة:
  - تشغيل lint
  - تشغيل typecheck (لو موجود)
  - تشغيل build
  - تشغيل e2e (Playwright) على flows الأساسية
- أي feature جديدة لازم يكون لها:
  - docs update
  - RLS review
  - test/seed بسيط لو لزم