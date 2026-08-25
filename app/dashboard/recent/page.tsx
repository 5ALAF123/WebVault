"use client";

import { Clock } from "lucide-react";
import { ResourcesView } from "@/components/dashboard/resources-view";
import { PageHeader } from "@/components/dashboard/page-header";

export default function RecentPage() {
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="Recent"
        description="Freshly added to your vault."
      />
      <ResourcesView
        sortOverride="newest"
        showTypeFilter={false}
        emptyState={{
          icon: <Clock />,
          title: "Nothing recent yet",
          description: "Resources you save will show up here, newest first.",
        }}
      />
    </div>
  );
}
