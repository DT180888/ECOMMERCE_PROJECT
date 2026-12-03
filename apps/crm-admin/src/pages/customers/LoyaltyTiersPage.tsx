import { useQuery } from "@tanstack/react-query";
import { loyaltyApi } from "@/features/customers";
import { formatCurrency } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";

export function LoyaltyTiersPage() {
  const tiersQuery = useQuery({
    queryKey: ["crm", "loyalty-tiers"],
    queryFn: () => loyaltyApi.getTiersConfig(),
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Loyalty & Cấu hình hạng thành viên"
        description="Chính sách tích điểm, ngưỡng chi tiêu năm và quyền lợi 4 hạng thành viên từ ECommerce_BE."
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {(tiersQuery.data ?? []).map((tier) => (
          <Card key={tier.tierName}>
            <CardHeader>
              <div>
                <CardTitle>{tier.tierName}</CardTitle>
                <CardDescription>
                  Từ {formatCurrency(tier.minAnnualSpendMinor)}/năm
                </CardDescription>
              </div>
              <Badge variant="primary">x{tier.pointMultiplier}</Badge>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <p className="text-foreground-muted">{tier.description}</p>
              <ul className="space-y-1 text-foreground">
                {tier.perks.map((perk) => (
                  <li key={perk}>• {perk}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
