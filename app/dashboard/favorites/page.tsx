"use client";

import { Plus } from "lucide-react";
import { ResourcesView } from "@/components/dashboard/resources-view";
import { useResourceUI } from "@/components/resources/resource-ui-provider";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";

export default function FavoritesPage() {
  const { openAddResource } = useResourceUI();

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="Favorites"
        description="The resources you reach for most."
      />
      <ResourcesView
        favoriteOnly
        emptyState={{
          icon: <Plus />,
          title: "No favorites yet",
          description:
            "Star the resources that matter most and they'll be waiting for you here.",
          action: (
            <Button variant="secondary" onClick={openAddResource}>
              <Plus />
              Add a resource
            </Button>
          ),
        }}
      />
    </div>
  );
}
