## الخطوات المطلوبة لتشغيل أداة Supabase MCP:

### 1. اختيار طريقة الربط
هناك طريقتان للربط، والأفضل هي **الطريقة الأولى (HTTP)** لأنها أسرع ولا تحتاج لتثبيت Node.js محلياً لكل عملية.

### 2. تعديل ملف الإعدادات (MCP Settings)
يجب استبدال الـ JSON القديم بواحد من الخيارين التاليين:

#### الخيار الأول: الربط عن بُعد (Remote HTTP - الموصى به)
هذا الخيار يستخدم الـ Token اللي في ملف `apis`:
```json
{
  "mcpServers": {
    "supabase": {
      "type": "http",
      "url": "https://mcp.supabase.com/mcp?project_ref=odfbgmdszqeopwheakoz",
      "headers": {
        "Authorization": "Bearer sbp_cf20dabdb19b0077b5f21dd88bca1eb91cb71dee"
      }
    }
  }
}
```

#### الخيار الثاني: الربط المحلي (Local stdio - إذا لم تدعم الطريقة الأولى)
```json
{
  "mcpServers": {
    "supabase": {
      "command": "cmd",
      "args": [
        "/c",
        "npx",
        "-y",
        "@supabase/mcp-server-supabase@latest",
        "--project-ref=odfbgmdszqeopwheakoz"
      ],
      "env": {
        "SUPABASE_ACCESS_TOKEN": "sbp_cf20dabdb19b0077b5f21dd88bca1eb91cb71dee"
      }
    }
  }
}
```

### 3. التحقق والتفعيل
1. افتح إعدادات **Trae** -> **MCP**.
2. امسح الـ JSON القديم وحط واحد من اللي فوق.
3. اعمل **Restart** للـ IDE أو اضغط على زر **Refresh** في لوحة الـ MCP.
4. بمجرد ما تظهر كلمة **Connected**، هقدر أستخدم أدوات زي `list_tables` و `execute_sql` مباشرة.

**هل تريد مني المساعدة في أي شيء آخر بخصوص الكود الحالي قبل ما تبدأ تعديل الإعدادات؟**