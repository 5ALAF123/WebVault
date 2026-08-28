"use client";

import * as React from "react";
import Link from "next/link";
import { FileUp, Plus } from "lucide-react";
import { ResourcesView } from "@/components/dashboard/resources-view";
import { useResourceUI } from "@/components/resources/resource-ui-provider";
import { ImportDialog } from "@/components/resources/import-dialog";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";

export default function ResourcesPage() {
  const { openAddResource } = useResourceUI();
  const [importOpen, setImportOpen] = React.useState(false);

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="All Resources"
        description="Everything you've saved, in one place."
        action={
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => setImportOpen(true)}>
              <FileUp />
              Import
            </Button>
            <Button variant="primary" onClick={openAddResource}>
              <Plus />
              Add Resource
            </Button>
          </div>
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
      <ImportDialog open={importOpen} onOpenChange={setImportOpen} />
      <p className="sr-only">
        Tip: press the keyboard shortcut to search instantly from anywhere.
      </p>
      <Link href="/dashboard/favorites" className="sr-only">
        Go to favorites
      </Link>
    </div>
  );
}
