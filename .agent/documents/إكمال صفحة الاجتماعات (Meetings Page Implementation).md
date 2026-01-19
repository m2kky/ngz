# خطة بناء نظام الاجتماعات المتكامل (Meetings Dojo)

## 1) تطوير قاعدة البيانات (Database Evolution)
1. تحديث جدول `meetings` ليشمل حقول: `meeting_link`, `recording_link`, `body_doc`, `custom_properties`, `attachments`.
2. تحديث جدول `meeting_attendees` ليشمل: `role_in_meeting` (Speaker, Attendee), `speaking_topic`.
3. تفعيل RLS محكم يضمن خصوصية الاجتماعات لكل Workspace.

## 2) مكونات الـ Record Page (Meeting Sheet)
1. **Header**: يشمل العنوان، الحالة، وزرار "Join Meeting" وزرار "Add to Calendar".
2. **Properties Panel**: لإدارة المنظم، الحضور (مع أدوارهم)، العميل المرتبط، والمشروع.
3. **Body Editor**: واجهة Notion-like لكتابة الأجندة والملاحظات والقرارات.
4. **Assets Section**: لرفع ملفات البرزنتيشن والوثائق ومراجعة التسجيلات.
5. **Comments & Activity**: لمتابعة النقاشات حول الاجتماع.

## 3) واجهة التحكم (Meetings Dashboard)
1. نظام **View Switching** كامل:
   - **Calendar View**: لمتابعة المواعيد وسحبها لتعديل الوقت.
   - **Table/List View**: لمراجعة الاجتماعات السابقة والبحث فيها.
2. فلترة متقدمة حسب (العميل، المشروع، المنظم، الحالة).

## 4) ميزات الربط والإنتاجية
1. ميزة "Add to Calendar" (Google, Apple, Outlook).
2. تحويل الـ Action Items لـ Tasks بضغطة واحدة.
3. نظام التنبيهات قبل الاجتماع بـ 15 دقيقة.

هل نبدأ بتنفيذ قاعدة البيانات والـ Schema الأول؟