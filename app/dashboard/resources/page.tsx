"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { ResourcesView } from "@/components/dashboard/resources-view";
import { useResourceUI } from "@/components/resources/resource-ui-provider";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";

export default function ResourcesPage() {
  const { openAddResource } = useResourceUI();

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="All Resources"
        description="Everything you've saved, in one place."
        action={
          <Button variant="primary" onClick={openAddResource}>
            <Plus />
            Add Resource
          </Button>
        }
      />
      <ResourcesView
        emptyState={{
          icon: <Plus />,
          title: "Your vault is empty",
          description:
            "Save your first useful link and start building your personal internet library.",
          action: (
            <Button variant="primary" onClick={openAddResource}>
              <Plus />
              Add your first resource
            </Button>
          ),
        }}
      />
      <p className="sr-only">
        Tip: press the keyboard shortcut to search instantly from anywhere.
      </p>
      <Link href="/dashboard/favorites" className="sr-only">
        Go to favorites
      </Link>
    </div>
  );
}
