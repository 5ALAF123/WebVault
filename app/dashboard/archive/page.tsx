"use client";

import { Archive, ArchiveRestore, Plus, Trash2 } from "lucide-react";
import { ResourcesView } from "@/components/dashboard/resources-view";
import { useResourceUI } from "@/components/resources/resource-ui-provider";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";

export default function ArchivePage() {
  const { openAddResource } = useResourceUI();

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="Archive"
        description="Resources you've set aside — restore them anytime, or delete them for good."
      />
      <div className="mb-4 flex items-center gap-2 text-xs text-subtle">
        <ArchiveRestore className="size-3.5" />
        Use the ••• menu on any card to restore or permanently delete.
        <Trash2 className="size-3" />
      </div>
      <ResourcesView
        archived
        showTypeFilter={false}
        emptyState={{
          icon: <Archive />,
          title: "Your archive is empty",
          description:
            "Archived resources stay out of your way but remain searchable and restorable.",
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
