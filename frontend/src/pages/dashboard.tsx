import { SectionCards } from "@/components/section-cards";
import { useDashboard } from "@/features/dashboard/hooks/use-dashboard";

export default function Dashboard() {
    const dashboard = useDashboard();

    return (
        <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2">
                <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                    <SectionCards data={dashboard.data} />
                </div>
            </div>
        </div>
    )
}