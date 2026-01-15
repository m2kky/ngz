import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdAccount, Platform } from '@/hooks/useAdPlatforms';

interface AccountsTableProps {
  accounts: AdAccount[];
  onDelete: (id: string) => void;
}

const platformIcons: Record<Platform, string> = {
  meta: '📘',
  google: '🔍',
  snapchat: '👻',
  tiktok: '🎵',
};

export function AccountsTable({ accounts, onDelete }: AccountsTableProps) {
  if (accounts.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-lg mb-2">لا توجد حسابات إعلانية</p>
        <p className="text-sm">أضف حساب إعلاني لبدء متابعة الأداء</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border/50">
            <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">الحساب</th>
            <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">المنصة</th>
            <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">معرف الحساب</th>
            <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">العملة</th>
            <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">الحالة</th>
            <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">إجراءات</th>
          </tr>
        </thead>
        <tbody>
          {accounts.map((account, i) => (
            <motion.tr
              key={account.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className="border-b border-border/30 hover:bg-muted/30 transition-colors"
            >
              <td className="py-3 px-4">
                <p className="text-sm font-medium text-foreground">{account.account_name}</p>
              </td>
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <span>{platformIcons[(account.platform as any)?.platform as Platform] || '📊'}</span>
                  <span className="text-sm text-muted-foreground capitalize">
                    {(account.platform as any)?.platform || 'غير معروف'}
                  </span>
                </div>
              </td>
              <td className="py-3 px-4">
                <code className="text-xs bg-muted px-2 py-1 rounded">{account.account_id}</code>
              </td>
              <td className="py-3 px-4 text-sm text-muted-foreground">{account.currency}</td>
              <td className="py-3 px-4">
                <Badge 
                  variant="secondary"
                  className={account.is_active ? "bg-success/20 text-success" : "bg-muted text-muted-foreground"}
                >
                  {account.is_active ? 'نشط' : 'متوقف'}
                </Badge>
              </td>
              <td className="py-3 px-4">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  onClick={() => onDelete(account.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
