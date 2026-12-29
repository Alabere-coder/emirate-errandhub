"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Star,
  House,
  BriefcaseBusiness,
  MapPinned,
} from "lucide-react";

import { AddressForm } from "./address-form";
import { deleteAddress, setDefaultAddress } from "./actions";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

export type CustomerAddress = {
  id: string;
  label: string;
  recipient_name: string | null;
  phone: string | null;
  address_line: string;
  city: string;
  state: string;
  country: string;
  postal_code: string | null;
  latitude: number | null;
  longitude: number | null;
  is_default: boolean;
  created_at: string;
};

type AddressListProps = {
  addresses: CustomerAddress[];
};

export function AddressList({ addresses }: AddressListProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<CustomerAddress | null>(
    null,
  );

  const router = useRouter();

  function openCreateDrawer() {
    setEditingAddress(null);
    setIsDrawerOpen(true);
  }

  function openEditDrawer(address: CustomerAddress) {
    setEditingAddress(address);
    setIsDrawerOpen(true);
  }

  function closeDrawer() {
    setIsDrawerOpen(false);
    setEditingAddress(null);
  }

  function getAddressIcon(label: string) {
    const normalized = label.toLowerCase();

    if (normalized.includes("home")) return House;

    if (normalized.includes("work") || normalized.includes("office")) {
      return BriefcaseBusiness;
    }

    return MapPinned;
  }

  return (
    <section className="mt-4 space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Your locations
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {addresses.length} of 20 saved addresses
          </p>
        </div>

        <Button onClick={openCreateDrawer} disabled={addresses.length >= 20}>
          <Plus className="mr-2 size-4" />
          Add address
        </Button>
      </div>

      <Drawer
        open={isDrawerOpen}
        onOpenChange={(open) => {
          setIsDrawerOpen(open);

          if (!open) {
            setEditingAddress(null);
          }
        }}
      >
        <DrawerContent className="max-h-[90dvh]">
          <div className="mx-auto flex w-full max-w-2xl flex-col overflow-hidden">
            <DrawerHeader className="text-left">
              <DrawerTitle className="text-lg font-semibold">
                {editingAddress ? "Edit address" : "Add a new address"}
              </DrawerTitle>
              <DrawerDescription>
                {editingAddress
                  ? "Update the details of your saved location."
                  : "Save a home, workplace, or another location for your service requests."}
              </DrawerDescription>
            </DrawerHeader>

            <div className="overflow-y-auto px-4 pb-4">
              <AddressForm
                key={editingAddress?.id ?? "new-address"}
                address={editingAddress ?? undefined}
                onCancel={closeDrawer}
              />
            </div>
          </div>
        </DrawerContent>
      </Drawer>

      {addresses.length === 0 ? (
        <Card className="rounded-2xl border-dashed shadow-sm">
          <CardContent className="flex flex-col items-center px-6 py-14 text-center">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <MapPin className="size-8" />
            </div>

            <h3 className="mt-5 text-lg font-semibold">
              No saved addresses yet
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Add your home, workplace, or another location so you can use it
              when requesting a service.
            </p>

            <Button className="mt-5" onClick={openCreateDrawer}>
              <Plus className="mr-2 size-4" />
              Add your first address
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {addresses.map((address) => {
            const AddressIcon = getAddressIcon(address.label);

            return (
              <Card
                key={address.id}
                className={`overflow-hidden rounded-2xl shadow-sm transition-shadow hover:shadow-md ${
                  address.is_default ? "border-primary/40" : "border-border/70"
                }`}
              >
                <CardContent className="p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <AddressIcon className="size-5" />
                      </div>

                      <div className="min-w-0">
                        <h3 className="wrap-break-word font-semibold">
                          {address.label}
                        </h3>

                        {address.recipient_name && (
                          <p className="mt-1 text-sm text-muted-foreground">
                            {address.recipient_name}
                          </p>
                        )}
                      </div>
                    </div>

                    {address.is_default && (
                      <Badge className="shrink-0 rounded-full">
                        <Star className="mr-1 size-3" />
                        Default
                      </Badge>
                    )}
                  </div>

                  <div className="mt-5 space-y-2 text-sm leading-6">
                    <p>{address.address_line}</p>

                    <p className="text-muted-foreground">
                      {[address.city, address.state, address.postal_code]
                        .filter(Boolean)
                        .join(", ")}
                    </p>

                    <p className="text-muted-foreground">{address.country}</p>

                    {address.phone && (
                      <p className="text-muted-foreground">
                        Phone: {address.phone}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2 border-t pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditDrawer(address)}
                    >
                      <Pencil className="mr-2 size-4" />
                      Edit
                    </Button>

                    {!address.is_default && (
                      <form
                        action={async (formData) => {
                          await setDefaultAddress(formData);
                          router.refresh();
                        }}
                      >
                        <input
                          type="hidden"
                          name="address_id"
                          value={address.id}
                        />

                        <Button type="submit" variant="outline" size="sm">
                          <Star className="mr-2 size-4" />
                          Set default
                        </Button>
                      </form>
                    )}

                    <form
                      action={async (formData) => {
                        if (
                          !window.confirm(
                            `Delete the "${address.label}" address?`,
                          )
                        ) {
                          return;
                        }

                        await deleteAddress(formData);
                        router.refresh();
                      }}
                    >
                      <input
                        type="hidden"
                        name="address_id"
                        value={address.id}
                      />

                      <Button
                        type="submit"
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="mr-2 size-4" />
                        Delete
                      </Button>
                    </form>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
